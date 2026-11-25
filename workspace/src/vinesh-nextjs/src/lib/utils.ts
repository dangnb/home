/**
 * Safely parse translation JSON and extract the value for a given language code and field.
 */
export function getTranslation(jsonString: string | null | undefined, langCode: string, field: string = 'title'): string {
    if (!jsonString) return "";
    try {
        const parsed = JSON.parse(jsonString);
        return parsed[langCode]?.[field] || parsed['vi']?.[field] || "";
    } catch {
        return "";
    }
}

/**
 * Return normalized canonical site URL without trailing slashes.
 */
export function getSiteUrl(): string {
    return (process.env.NEXT_PUBLIC_SITE_URL || "https://home-theta-blue.vercel.app").replace(/\/+$/, "");
}

const HTML_ENTITY_MAP: Record<string, string> = {
    nbsp: " ",
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    "#39": "'",
};

const URL_NAMED_ENTITY_MAP: Record<string, string> = {
    colon: ":",
    tab: "\t",
    newline: "\n",
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    "#39": "'",
};

const ALLOWED_TAGS = new Set([
    "p", "br",
    "h1", "h2", "h3", "h4", "h5", "h6",
    "strong", "b", "em", "i", "u", "s", "strike", "sub", "sup",
    "ul", "ol", "li",
    "blockquote", "pre", "code",
    "a", "img", "span", "div", "hr",
    "table", "thead", "tbody", "tr", "th", "td",
]);

const GLOBAL_ALLOWED_ATTRS = new Set(["class", "dir", "style"]);

const TAG_ALLOWED_ATTRS: Record<string, Set<string>> = {
    a: new Set(["href", "target", "rel", "title"]),
    img: new Set(["src", "alt", "title", "width", "height"]),
};

const ALLOWED_CSS_PROPS = new Set([
    "color",
    "background-color",
    "text-align",
    "width",
    "height",
    "float",
    "margin",
    "margin-left",
    "margin-right",
    "display",
    "font-size",
    "font-family",
]);

const SAFE_DATA_IMAGE_REGEX = /^data:image\/(png|jpeg|jpg|gif|webp|avif);base64,[a-z0-9+/=]+$/i;

/**
 * Strip all HTML tags (removing script/style blocks first), decode common entities, and normalize whitespace.
 */
export function stripHtml(html: string | null | undefined): string {
    if (!html) return "";

    let text = html;
    let prev = "";
    const scriptStyleRegex = /<(script|style)(?:[\s/][^>]*)?>[\s\S]*?<\/\1\s*>/gi;

    while (text !== prev) {
        prev = text;
        text = text.replace(scriptStyleRegex, "");
    }

    prev = "";
    while (text !== prev) {
        prev = text;
        text = text.replace(/<[^>]*>/g, " ");
    }

    return text
        .replace(/&(nbsp|amp|lt|gt|quot|#39);/gi, (match, entity: string) => {
            return HTML_ENTITY_MAP[entity.toLowerCase()] ?? match;
        })
        .replace(/\s+/g, " ")
        .trim();
}

function decodeEntitiesForCheck(value: string): string {
    let decoded = value;
    let prev = "";
    let iterations = 0;

    while (decoded !== prev && iterations < 5) {
        prev = decoded;
        iterations += 1;
        decoded = decoded
            .replace(/&#x([0-9a-f]+);?/gi, (_, hex: string) => {
                const cp = parseInt(hex, 16);
                return Number.isFinite(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : "";
            })
            .replace(/&#([0-9]+);?/g, (_, dec: string) => {
                const cp = parseInt(dec, 10);
                return Number.isFinite(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : "";
            })
            .replace(/&(colon|tab|newline|amp|lt|gt|quot|apos|#39);?/gi, (match, entity: string) => {
                return URL_NAMED_ENTITY_MAP[entity.toLowerCase()] ?? match;
            });
    }

    return decoded;
}

function normalizeUrlForCheck(value: string): string {
    return decodeEntitiesForCheck(value)
        .replace(/[\u0000-\u0020\u007f]+/g, "")
        .toLowerCase();
}

function isSafeHref(value: string): boolean {
    const normalized = normalizeUrlForCheck(value);
    if (!normalized) return false;
    if (
        normalized.startsWith("/") ||
        normalized.startsWith("#") ||
        normalized.startsWith("http://") ||
        normalized.startsWith("https://") ||
        normalized.startsWith("mailto:") ||
        normalized.startsWith("tel:")
    ) {
        return true;
    }
    return !normalized.includes(":");
}

function isSafeSrc(value: string): boolean {
    const normalized = normalizeUrlForCheck(value);
    if (!normalized) return false;
    if (
        normalized.startsWith("/") ||
        normalized.startsWith("http://") ||
        normalized.startsWith("https://")
    ) {
        return true;
    }
    return SAFE_DATA_IMAGE_REGEX.test(normalized);
}

function sanitizeStyleAttribute(styleValue: string): string {
    const safeDeclarations: string[] = [];

    for (const part of styleValue.split(";")) {
        const colonIdx = part.indexOf(":");
        if (colonIdx === -1) continue;

        const prop = part.slice(0, colonIdx).trim().toLowerCase();
        const val = part.slice(colonIdx + 1).trim();

        if (!ALLOWED_CSS_PROPS.has(prop) || !val) continue;
        // Reject CSS escape sequences
        if (val.includes("\\")) continue;

        const checkVal = decodeEntitiesForCheck(val)
            .replace(/\/\*[\s\S]*?\*\//g, "")
            .replace(/[\u0000-\u0020\u007f]+/g, "")
            .toLowerCase();

        if (
            checkVal.includes("url(") ||
            checkVal.includes("expression(") ||
            checkVal.includes("@import") ||
            checkVal.includes("javascript:") ||
            checkVal.includes("vbscript:") ||
            checkVal.includes("behavior:")
        ) {
            continue;
        }

        safeDeclarations.push(`${prop}: ${val}`);
    }

    return safeDeclarations.join("; ");
}

function escapeAttrValue(value: string): string {
    return value
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

function parseAttributes(rawAttrs: string): Array<{ name: string; value: string }> {
    const attrs: Array<{ name: string; value: string }> = [];
    const len = rawAttrs.length;
    let i = 0;

    while (i < len) {
        // Skip whitespace and `/` separators (HTML5 treats `/` as attribute separator)
        while (i < len && (/[\s/]/.test(rawAttrs[i]))) {
            i += 1;
        }
        if (i >= len) break;

        // Read attribute name
        const nameStart = i;
        while (i < len && !/[\s=/>"'`]/.test(rawAttrs[i])) {
            i += 1;
        }
        const name = rawAttrs.slice(nameStart, i).toLowerCase();

        if (!name) {
            i += 1;
            continue;
        }

        // Skip whitespace before optional `=`
        while (i < len && /\s/.test(rawAttrs[i])) {
            i += 1;
        }

        let value = "";
        if (i < len && rawAttrs[i] === "=") {
            i += 1;
            while (i < len && /\s/.test(rawAttrs[i])) {
                i += 1;
            }
            if (i < len && (rawAttrs[i] === '"' || rawAttrs[i] === "'")) {
                const quote = rawAttrs[i];
                i += 1;
                const valStart = i;
                while (i < len && rawAttrs[i] !== quote) {
                    i += 1;
                }
                value = rawAttrs.slice(valStart, i);
                if (i < len && rawAttrs[i] === quote) {
                    i += 1;
                }
            } else {
                const valStart = i;
                while (i < len && !/[\s>]/.test(rawAttrs[i])) {
                    i += 1;
                }
                value = rawAttrs.slice(valStart, i);
            }
        }

        attrs.push({ name, value });
    }

    return attrs;
}

/**
 * Sanitize untrusted HTML using strict allowlist reconstruction (no external dependencies).
 */
export function sanitizeHtml(html: string | null | undefined): string {
    if (!html) return "";

    const dangerousBlockRegex = /<(script|style|iframe|object|embed|svg|math|form|noscript|template)(?:[\s/][^>]*)?>[\s\S]*?<\/\1\s*>/gi;
    const htmlCommentRegex = /<!--[\s\S]*?(?:-->|$)/g;
    const tagRegex = /<(\/?)\s*([a-zA-Z][a-zA-Z0-9:-]*)(?:([\s/][^>]*))?>/g;

    let sanitized = html;
    let previous = "";
    let pass = 0;

    while (sanitized !== previous && pass < 10) {
        previous = sanitized;
        pass += 1;

        // 1. Repeatedly remove dangerous container blocks and HTML comments until stable
        let blockPrev = "";
        while (sanitized !== blockPrev) {
            blockPrev = sanitized;
            sanitized = sanitized
                .replace(dangerousBlockRegex, "")
                .replace(htmlCommentRegex, "");
        }

        // 2. Reconstruct only allowlisted tags and allowlisted attributes
        sanitized = sanitized.replace(tagRegex, (_match, closingSlash: string, rawTagName: string, rawAttrs?: string) => {
            const tag = rawTagName.toLowerCase();
            if (!ALLOWED_TAGS.has(tag)) {
                return "";
            }

            if (closingSlash === "/") {
                return `</${tag}>`;
            }

            if (!rawAttrs) {
                return `<${tag}>`;
            }

            const tagAllowed = TAG_ALLOWED_ATTRS[tag];
            const parsedAttrs = parseAttributes(rawAttrs);
            const reconstructedAttrs: string[] = [];
            const seenAttrs = new Set<string>();

            for (const { name, value } of parsedAttrs) {
                if (seenAttrs.has(name)) continue;
                if (!GLOBAL_ALLOWED_ATTRS.has(name) && !tagAllowed?.has(name)) {
                    continue;
                }

                if (name === "style") {
                    const safeStyle = sanitizeStyleAttribute(value);
                    if (safeStyle) {
                        reconstructedAttrs.push(`style="${escapeAttrValue(safeStyle)}"`);
                        seenAttrs.add(name);
                    }
                    continue;
                }

                if (name === "href") {
                    const safeHref = isSafeHref(value) ? value.trim() : "#";
                    reconstructedAttrs.push(`href="${escapeAttrValue(safeHref)}"`);
                    seenAttrs.add(name);
                    continue;
                }

                if (name === "src") {
                    if (isSafeSrc(value)) {
                        reconstructedAttrs.push(`src="${escapeAttrValue(value.trim())}"`);
                        seenAttrs.add(name);
                    }
                    continue;
                }

                if (name === "target") {
                    const normalizedTarget = value.trim().toLowerCase();
                    if (normalizedTarget === "_blank" || normalizedTarget === "_self") {
                        reconstructedAttrs.push(`target="${normalizedTarget}"`);
                        seenAttrs.add(name);
                    }
                    continue;
                }

                reconstructedAttrs.push(`${name}="${escapeAttrValue(value)}"`);
                seenAttrs.add(name);
            }

            return reconstructedAttrs.length > 0
                ? `<${tag} ${reconstructedAttrs.join(" ")}>`
                : `<${tag}>`;
        });
    }

    return sanitized;
}

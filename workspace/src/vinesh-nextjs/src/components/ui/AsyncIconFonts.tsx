"use client";

import { useEffect } from "react";

const PHOSPHOR_STYLESHEETS = [
    "https://cdn.jsdelivr.net/npm/@phosphor-icons/web@2.1.1/src/regular/style.css",
    "https://cdn.jsdelivr.net/npm/@phosphor-icons/web@2.1.1/src/fill/style.css",
    "https://cdn.jsdelivr.net/npm/@phosphor-icons/web@2.1.1/src/bold/style.css",
];

/**
 * Tải bộ font icon Phosphor bất đồng bộ qua jsDelivr CDN sau khi trang hiển thị khung đầu tiên,
 * loại bỏ hoàn toàn 3 request CSS chặn render (render-blocking) trên Critical Rendering Path.
 */
export default function AsyncIconFonts() {
    useEffect(() => {
        PHOSPHOR_STYLESHEETS.forEach((href) => {
            if (document.querySelector(`link[data-phosphor-href="${href}"]`)) return;
            const link = document.createElement("link");
            link.rel = "stylesheet";
            link.href = href;
            link.crossOrigin = "anonymous";
            link.setAttribute("data-phosphor-href", href);
            document.head.appendChild(link);
        });
    }, []);

    return null;
}

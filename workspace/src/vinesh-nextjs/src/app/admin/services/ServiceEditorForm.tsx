"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Category, Service } from "@prisma/client";
import LanguageTabs from "@/components/ui/LanguageTabs";
import RichTextEditor from "@/components/ui/RichTextEditor";
import { getTranslation, sanitizeHtml, stripHtml } from "@/lib/utils";
import { confirmAction, toastError, toastSuccess } from "@/lib/swalTheme";

export interface EditorLanguage {
    code: string;
    name: string;
    isDefault?: boolean;
}

interface ServiceEditorFormProps {
    mode: "create" | "edit";
    service?: Service | null;
    languages: EditorLanguage[];
    categories: Category[];
    translations?: Record<string, { title?: string; description?: string }>;
    defaultOrder?: number;
    action: (payload: FormData) => Promise<{ success?: boolean; id?: string; error?: string } | void>;
}

const PRESET_IMAGES = [
    { label: "Kiểm định kỹ thuật", url: "/assets/service1.png" },
    { label: "Thiết bị công nghiệp", url: "/assets/service2.png" },
    { label: "Nhà máy & Nồi hơi", url: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=800&auto=format&fit=crop" },
    { label: "Quan trắc môi trường", url: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=800&auto=format&fit=crop" },
];

const ALLOWED_IMAGE_MIME = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/avif",
]);

const MAX_FILE_BYTES = 5 * 1024 * 1024;

function buildStarterTemplate(lang: string): string {
    if (lang === "vi") {
        return [
            "<p><strong>Tóm tắt dịch vụ:</strong> Mô tả ngắn gọn mục tiêu, đối tượng áp dụng và giá trị cốt lõi doanh nghiệp nhận được khi sử dụng dịch vụ này.</p>",
            "<h2>1. Phạm vi &amp; Đối tượng áp dụng</h2>",
            "<ul><li>Thiết bị, dây chuyền hoặc hạng mục thuộc danh mục yêu cầu nghiêm ngặt theo quy chuẩn quốc gia.</li><li>Doanh nghiệp sản xuất, nhà máy khu công nghiệp, công trình xây dựng và cơ sở dịch vụ.</li></ul>",
            "<h2>2. Quy trình thực hiện chuẩn hóa</h2>",
            "<ol><li><strong>Khảo sát &amp; tiếp nhận hồ sơ:</strong> Kiểm tra hiện trạng kỹ thuật và lập phương án triển khai tối ưu.</li><li><strong>Đo kiểm &amp; đánh giá thực tế:</strong> Sử dụng thiết bị hiệu chuẩn định kỳ đo đạc trực tiếp tại hiện trường.</li><li><strong>Lập biên bản &amp; bàn giao chứng nhận:</strong> Hoàn thiện hồ sơ pháp lý đúng tiến độ cam kết.</li></ol>",
            "<h2>3. Căn cứ pháp lý &amp; Tiêu chuẩn áp dụng</h2>",
            "<p>Tuân thủ đầy đủ hệ thống QCVN/TCVN và các thông tư, nghị định hiện hành về an toàn vệ sinh lao động và môi trường.</p>",
            "<blockquote>Cam kết kết quả khách quan, chính xác và đồng hành pháp lý trọn vòng đời vận hành của doanh nghiệp.</blockquote>",
        ].join("");
    }
    return [
        "<p><strong>Executive Summary:</strong> Concise overview of the technical scope, compliance goals, and enterprise value delivered by this service.</p>",
        "<h2>1. Scope &amp; Applicability</h2>",
        "<ul><li>Industrial equipment, facilities, or systems requiring statutory compliance inspection.</li><li>Manufacturing plants, industrial parks, and commercial operations.</li></ul>",
        "<h2>2. Standardized Execution Workflow</h2>",
        "<ol><li><strong>Technical Survey &amp; Planning:</strong> Review site conditions and define an optimized testing schedule.</li><li><strong>On-site Measurement &amp; Testing:</strong> Perform certified inspections with calibrated instruments.</li><li><strong>Evaluation &amp; Official Certification:</strong> Deliver full compliance dossiers and technical reports.</li></ol>",
        "<h2>3. Standards &amp; Regulatory Compliance</h2>",
        "<p>Fully compliant with applicable national technical regulations (QCVN/TCVN) and international best practices.</p>",
    ].join("");
}

function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function countWords(html: string): number {
    const plain = stripHtml(html);
    if (!plain) return 0;
    return plain.split(/\s+/).filter(Boolean).length;
}

interface CategoryOption {
    id: string;
    label: string;
    rawTitle: string;
    isChild: boolean;
}

function buildHierarchicalCategories(categories: Category[]): CategoryOption[] {
    const byId = new Map(categories.map((c) => [c.id, c]));
    const roots = categories.filter((c) => !c.parentId || !byId.has(c.parentId));
    const childrenMap = new Map<string, Category[]>();

    categories.forEach((c) => {
        if (c.parentId && byId.has(c.parentId)) {
            const list = childrenMap.get(c.parentId) ?? [];
            list.push(c);
            childrenMap.set(c.parentId, list);
        }
    });

    const result: CategoryOption[] = [];
    const visit = (cat: Category, depth: number) => {
        const title = getTranslation(cat.translations, "vi", "title") || cat.slug;
        const prefix = depth > 0 ? `${"— ".repeat(depth)}` : "";
        result.push({
            id: cat.id,
            label: `${prefix}${title}`,
            rawTitle: title,
            isChild: depth > 0,
        });
        const kids = childrenMap.get(cat.id) ?? [];
        kids.forEach((k) => visit(k, depth + 1));
    };

    roots.forEach((r) => visit(r, 0));
    return result;
}

export default function ServiceEditorForm({
    mode,
    service,
    languages,
    categories,
    translations = {},
    defaultOrder = 1,
    action,
}: ServiceEditorFormProps) {
    const router = useRouter();
    const defaultLang = languages.find((l) => l.isDefault)?.code || languages[0]?.code || "vi";
    const [activeLang, setActiveLang] = useState(defaultLang);

    // Content state per language
    const [titles, setTitles] = useState<Record<string, string>>(() => {
        const init: Record<string, string> = {};
        languages.forEach((l) => {
            init[l.code] =
                l.code === "vi"
                    ? service?.title || translations.vi?.title || ""
                    : translations[l.code]?.title || "";
        });
        return init;
    });

    const [descriptions, setDescriptions] = useState<Record<string, string>>(() => {
        const init: Record<string, string> = {};
        languages.forEach((l) => {
            init[l.code] =
                l.code === "vi"
                    ? service?.description || translations.vi?.description || ""
                    : translations[l.code]?.description || "";
        });
        return init;
    });

    // Taxonomy & navigation state
    const [categoryId, setCategoryId] = useState(service?.categoryId || "");
    const [order, setOrder] = useState<string>(String(service?.order ?? defaultOrder));
    const initialHasCustomLink = Boolean(
        service?.linkUrl && service.linkUrl.trim() !== "" && service.linkUrl.trim() !== "#"
    );
    const [linkMode, setLinkMode] = useState<"detail" | "custom">(
        initialHasCustomLink ? "custom" : "detail"
    );
    const [customLinkUrl, setCustomLinkUrl] = useState(
        initialHasCustomLink ? service?.linkUrl || "" : ""
    );

    // Featured image state (supports file drag/drop OR URL/preset)
    const [mediaTab, setMediaTab] = useState<"upload" | "url">("upload");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [imageUrlInput, setImageUrlInput] = useState(service?.imageUrl || "");
    const [previewImage, setPreviewImage] = useState<string | null>(service?.imageUrl || null);
    const [isDragging, setIsDragging] = useState(false);

    // UI states
    const [submittingMode, setSubmittingMode] = useState<null | "save" | "saveAndNew">(null);
    const [previewOpen, setPreviewOpen] = useState(false);

    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const objectUrlRef = useRef<string | null>(null);
    const submitIntentRef = useRef<"save" | "saveAndNew">("save");

    const hierarchicalCategories = useMemo(
        () => buildHierarchicalCategories(categories),
        [categories]
    );

    useEffect(() => {
        return () => {
            if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
        };
    }, []);

    useEffect(() => {
        if (!previewOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setPreviewOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [previewOpen]);

    const applySelectedFile = (file: File) => {
        if (!ALLOWED_IMAGE_MIME.has(file.type)) {
            toastError("Định dạng ảnh không hợp lệ. Chỉ hỗ trợ JPEG, PNG, WebP, GIF, AVIF.");
            return;
        }
        if (file.size > MAX_FILE_BYTES) {
            toastError("Kích thước ảnh vượt quá giới hạn 5MB. Vui lòng chọn ảnh nhẹ hơn.");
            return;
        }
        if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
        const blobUrl = URL.createObjectURL(file);
        objectUrlRef.current = blobUrl;
        setSelectedFile(file);
        setPreviewImage(blobUrl);
    };

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) applySelectedFile(file);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) applySelectedFile(file);
    };

    const handleClearImage = () => {
        if (objectUrlRef.current) {
            URL.revokeObjectURL(objectUrlRef.current);
            objectUrlRef.current = null;
        }
        setSelectedFile(null);
        setImageUrlInput("");
        setPreviewImage(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleSelectPresetOrUrl = (url: string) => {
        if (objectUrlRef.current) {
            URL.revokeObjectURL(objectUrlRef.current);
            objectUrlRef.current = null;
        }
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        setImageUrlInput(url);
        const trimmed = url.trim();
        setPreviewImage(
            trimmed.startsWith("/") || /^https?:\/\//i.test(trimmed) ? trimmed : null
        );
    };

    const handleInsertTemplate = async () => {
        const currentHtml = descriptions[activeLang] || "";
        const hasExistingText = stripHtml(currentHtml).length > 0;
        if (hasExistingText) {
            const res = await confirmAction(
                "Chèn khung bài viết chuẩn?",
                "Khung nội dung chuẩn WebCare sẽ được nối thêm vào cuối nội dung hiện tại.",
                "Chèn mẫu"
            );
            if (!res.isConfirmed) return;
        }
        const tpl = buildStarterTemplate(activeLang);
        setDescriptions((prev) => ({
            ...prev,
            [activeLang]: hasExistingText ? `${prev[activeLang]}${tpl}` : tpl,
        }));
        toastSuccess("Đã chèn bố cục bài viết chuẩn WebCare.");
    };

    // Derived metrics for active language & VI
    const activeTitle = titles[activeLang] || "";
    const activeDesc = descriptions[activeLang] || "";
    const activeWordCount = useMemo(() => countWords(activeDesc), [activeDesc]);
    const activeReadMins = Math.max(1, Math.ceil(activeWordCount / 200));
    const activePlainExcerpt = useMemo(() => stripHtml(activeDesc), [activeDesc]);

    const viTitle = (titles.vi || "").trim();
    const viWordCount = useMemo(() => countWords(descriptions.vi || ""), [descriptions]);
    const secondaryLangs = languages.filter((l) => l.code !== "vi");
    const secondaryDone =
        secondaryLangs.length === 0 ||
        secondaryLangs.some((l) => (titles[l.code] || "").trim().length > 0);

    const hasValidImage = Boolean(selectedFile || (previewImage && previewImage.trim().length > 0));

    const checklist = [
        {
            label: "Tiêu đề Tiếng Việt (tối ưu 15–80 ký tự)",
            done: viTitle.length >= 10 && viTitle.length <= 120,
        },
        {
            label: "Đã chọn Chuyên mục phân loại",
            done: Boolean(categoryId),
        },
        {
            label: "Đã có Ảnh đại diện hợp lệ",
            done: hasValidImage,
        },
        {
            label: "Nội dung chi tiết tối thiểu 30 từ",
            done: viWordCount >= 30,
        },
        ...(secondaryLangs.length > 0
            ? [
                  {
                      label: `Đã bổ sung bản dịch (${secondaryLangs.map((l) => l.code.toUpperCase()).join(", ")})`,
                      done: secondaryDone,
                  },
              ]
            : []),
    ];

    const completedChecks = checklist.filter((c) => c.done).length;
    const selectedCategoryLabel =
        hierarchicalCategories.find((c) => c.id === categoryId)?.rawTitle || "Chưa chọn chuyên mục";

    // SEO title length evaluation
    const titleLen = activeTitle.trim().length;
    const seoTitleState =
        titleLen === 0
            ? { label: "Chưa nhập tiêu đề", color: "#94a3b8", pct: 0 }
            : titleLen < 20
            ? { label: "Hơi ngắn (nên từ 25–65 ký tự)", color: "#f59e0b", pct: Math.min(100, (titleLen / 65) * 100) }
            : titleLen <= 68
            ? { label: "Chuẩn hiển thị SEO Google", color: "#059669", pct: Math.min(100, (titleLen / 68) * 100) }
            : { label: "Hơi dài trên Google SERP (>68 ký tự)", color: "#d97706", pct: 100 };

    const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (submittingMode) return;

        if (!viTitle) {
            setActiveLang("vi");
            toastError("Vui lòng nhập Tiêu đề bài viết / dịch vụ (Tiếng Việt).");
            return;
        }
        if (!categoryId) {
            toastError("Vui lòng chọn Chuyên mục cho bài viết.");
            return;
        }
        if (!hasValidImage) {
            toastError("Vui lòng tải lên Ảnh đại diện hoặc chọn ảnh từ kho mẫu / URL.");
            return;
        }
        const finalLinkUrl = linkMode === "custom" ? customLinkUrl.trim() : "#";
        if (
            linkMode === "custom" &&
            (!finalLinkUrl || (!finalLinkUrl.startsWith("/") && !/^https?:\/\//i.test(finalLinkUrl)))
        ) {
            toastError("URL tùy chỉnh phải bắt đầu bằng /, http:// hoặc https://");
            return;
        }

        const intent = submitIntentRef.current;
        setSubmittingMode(intent);

        try {
            const fd = new FormData();
            fd.set("categoryId", categoryId);
            fd.set("order", String(Math.max(0, parseInt(order, 10) || 0)));
            fd.set("linkUrl", finalLinkUrl || "#");
            fd.set("title", viTitle);
            fd.set("description", descriptions.vi || "");

            languages.forEach((l) => {
                if (l.code === "vi") return;
                fd.set(`title_${l.code}`, (titles[l.code] || "").trim());
                fd.set(`desc_${l.code}`, descriptions[l.code] || "");
            });

            if (selectedFile) {
                fd.set("imageFile", selectedFile);
            } else if (imageUrlInput.trim()) {
                fd.set("imageUrl", imageUrlInput.trim());
            } else if (service?.imageUrl) {
                fd.set("existingImageUrl", service.imageUrl);
            }

            const res = await action(fd);
            if (res?.success) {
                if (mode === "create" && intent === "saveAndNew") {
                    toastSuccess("Đã xuất bản bài viết! Sẵn sàng tạo bài tiếp theo.");
                    const emptyTitles: Record<string, string> = {};
                    const emptyDescs: Record<string, string> = {};
                    languages.forEach((l) => {
                        emptyTitles[l.code] = "";
                        emptyDescs[l.code] = "";
                    });
                    setTitles(emptyTitles);
                    setDescriptions(emptyDescs);
                    setOrder(String((parseInt(order, 10) || defaultOrder) + 1));
                    setLinkMode("detail");
                    setCustomLinkUrl("");
                    handleClearImage();
                    setActiveLang(defaultLang);
                    router.refresh();
                } else {
                    toastSuccess(
                        mode === "create"
                            ? "Đã xuất bản bài viết / dịch vụ mới!"
                            : "Đã lưu thay đổi bài viết / dịch vụ."
                    );
                    router.push("/admin/services");
                    router.refresh();
                }
            }
        } catch (err) {
            toastError(err instanceof Error ? err.message : "Lưu bài viết thất bại!");
        } finally {
            setSubmittingMode(null);
            submitIntentRef.current = "save";
        }
    };

    const langLabels = useMemo(
        () => Object.fromEntries(languages.map((l) => [l.code, l.name])),
        [languages]
    );

    return (
        <div className="admin-workbench-container">
            <form onSubmit={handleFormSubmit} noValidate>
                {/* Sticky Top Executive Bar */}
                <div className="admin-workbench-header">
                    <div className="admin-page-header-left">
                        <Link href="/admin/services" className="admin-back-link">
                            <i className="ph ph-arrow-left"></i> Quay lại danh sách bài viết &amp; dịch vụ
                        </Link>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                            <h1 className="admin-page-title">
                                {mode === "create" ? "Tạo mới Bài viết / Dịch vụ" : "Chỉnh sửa Bài viết / Dịch vụ"}
                            </h1>
                            <span
                                className={`admin-badge ${
                                    completedChecks === checklist.length ? "badge-success" : "badge-warning"
                                }`}
                            >
                                <i
                                    className={
                                        completedChecks === checklist.length
                                            ? "ph-fill ph-check-circle"
                                            : "ph-fill ph-sparkle"
                                    }
                                ></i>
                                {completedChecks}/{checklist.length} tiêu chí đạt chuẩn
                            </span>
                        </div>
                    </div>

                    <div className="admin-page-actions">
                        <button
                            type="button"
                            className="admin-btn btn-outline"
                            onClick={() => setPreviewOpen(true)}
                            disabled={Boolean(submittingMode)}
                        >
                            <i className="ph ph-eye"></i> Xem trước
                        </button>

                        {mode === "create" && (
                            <button
                                type="submit"
                                className="admin-btn btn-secondary"
                                disabled={Boolean(submittingMode)}
                                onClick={() => {
                                    submitIntentRef.current = "saveAndNew";
                                }}
                            >
                                {submittingMode === "saveAndNew" ? (
                                    <>
                                        <i className="ph ph-spinner ph-spin"></i> Đang lưu...
                                    </>
                                ) : (
                                    <>
                                        <i className="ph ph-plus-circle"></i> Lưu &amp; Tạo tiếp
                                    </>
                                )}
                            </button>
                        )}

                        <button
                            type="submit"
                            className="admin-btn btn-primary"
                            disabled={Boolean(submittingMode)}
                            onClick={() => {
                                submitIntentRef.current = "save";
                            }}
                        >
                            {submittingMode === "save" ? (
                                <>
                                    <i className="ph ph-spinner ph-spin"></i> Đang xuất bản...
                                </>
                            ) : (
                                <>
                                    <i className="ph ph-paper-plane-tilt"></i>{" "}
                                    {mode === "create" ? "Xuất bản bài viết" : "Lưu thay đổi"}
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* 2-Column Editorial Workbench */}
                <div className="admin-workbench-grid">
                    {/* LEFT MAIN COLUMN: Content Composer + Live Preview */}
                    <div className="admin-workbench-main">
                        <section className="admin-card admin-card-flush">
                            {/* Language Switcher Header */}
                            <div className="admin-editor-langbar">
                                <div className="admin-lang-pill-group" role="tablist" aria-label="Ngôn ngữ bài viết">
                                    {languages.map((lang) => {
                                        const isActive = activeLang === lang.code;
                                        const hasT = (titles[lang.code] || "").trim().length > 0;
                                        const hasD = stripHtml(descriptions[lang.code] || "").length > 0;
                                        const dotClass =
                                            hasT && hasD ? "is-ready" : hasT || hasD ? "is-partial" : "";

                                        return (
                                            <button
                                                key={lang.code}
                                                type="button"
                                                role="tab"
                                                aria-selected={isActive}
                                                onClick={() => setActiveLang(lang.code)}
                                                className={`admin-lang-pill ${isActive ? "is-active" : ""}`}
                                            >
                                                <span className={`admin-lang-dot ${dotClass}`} />
                                                <span>{lang.name}</span>
                                                {lang.isDefault && (
                                                    <span style={{ fontSize: "0.7rem", opacity: 0.78 }}>(Gốc)</span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="admin-editor-stats">
                                    <span>
                                        <i className="ph ph-text-aa"></i> {activeWordCount} từ
                                    </span>
                                    <span>•</span>
                                    <span>
                                        <i className="ph ph-clock"></i> ~{activeReadMins} phút đọc
                                    </span>
                                </div>
                            </div>

                            {/* Active Language Editor Body */}
                            <div className="admin-card-body">
                                {languages.map((lang) => {
                                    const isVi = lang.code === "vi";
                                    const isVisible = activeLang === lang.code;
                                    const curTitle = titles[lang.code] || "";

                                    return (
                                        <div key={lang.code} style={{ display: isVisible ? "block" : "none" }}>
                                            <div className="admin-form-group">
                                                <label className="admin-label">
                                                    Tiêu đề Bài viết / Dịch vụ ({lang.name}){isVi ? " *" : ""}
                                                </label>
                                                <input
                                                    type="text"
                                                    className="admin-headline-input"
                                                    value={curTitle}
                                                    onChange={(e) =>
                                                        setTitles((prev) => ({
                                                            ...prev,
                                                            [lang.code]: e.target.value,
                                                        }))
                                                    }
                                                    maxLength={120}
                                                    placeholder={
                                                        isVi
                                                            ? "VD: Kiểm định An toàn Nồi hơi & Thiết bị Áp lực Công nghiệp"
                                                            : `Enter article / service title in ${lang.name}...`
                                                    }
                                                />
                                                <div className="admin-seo-meter">
                                                    <span style={{ color: seoTitleState.color, fontWeight: 600 }}>
                                                        {seoTitleState.label}
                                                    </span>
                                                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                        <div className="admin-seo-meter-track">
                                                            <div
                                                                className="admin-seo-meter-fill"
                                                                style={{
                                                                    width: `${seoTitleState.pct}%`,
                                                                    backgroundColor: seoTitleState.color,
                                                                }}
                                                            />
                                                        </div>
                                                        <span style={{ color: "#64748b", fontVariantNumeric: "tabular-nums" }}>
                                                            {curTitle.trim().length}/120
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="admin-editor-tools">
                                                <label className="admin-label" style={{ margin: 0 }}>
                                                    Nội dung chi tiết ({lang.name})
                                                </label>
                                                <button
                                                    type="button"
                                                    onClick={handleInsertTemplate}
                                                    className="admin-btn btn-outline btn-sm"
                                                >
                                                    <i className="ph ph-magic-wand"></i> Chèn khung bài chuẩn WebCare
                                                </button>
                                            </div>

                                            <RichTextEditor
                                                value={descriptions[lang.code] || ""}
                                                onChange={(val) =>
                                                    setDescriptions((prev) => ({
                                                        ...prev,
                                                        [lang.code]: val,
                                                    }))
                                                }
                                                placeholder={
                                                    isVi
                                                        ? "Soạn thảo chi tiết phạm vi dịch vụ, quy trình kỹ thuật, tiêu chuẩn QCVN/TCVN và lợi ích khách hàng..."
                                                        : `Write detailed content in ${lang.name}...`
                                                }
                                                minHeight="360px"
                                            />
                                        </div>
                                    );
                                })}

                                {/* Quick synced LanguageTabs hidden helper if >2 languages */}
                                {languages.length > 3 && (
                                    <LanguageTabs
                                        languages={languages.map((l) => l.code)}
                                        activeLang={activeLang}
                                        onTabChange={setActiveLang}
                                        labels={langLabels}
                                        defaultLang={defaultLang}
                                    />
                                )}
                            </div>
                        </section>

                        {/* Live Card & Google SERP Preview */}
                        <section className="admin-card admin-card-flush">
                            <div className="admin-card-header">
                                <h2 className="admin-card-title">
                                    <i className="ph ph-browsers"></i>
                                    <span>Xem trước hiển thị thực tế ({langLabels[activeLang] || activeLang.toUpperCase()})</span>
                                </h2>
                                <span className="admin-badge badge-neutral">Cập nhật tự động</span>
                            </div>
                            <div className="admin-card-body">
                                <div className="admin-form-grid-2" style={{ alignItems: "start" }}>
                                    {/* Miniature WebCare Card */}
                                    <div>
                                        <div className="admin-label" style={{ marginBottom: "8px" }}>
                                            Thẻ Dịch vụ trên Trang chủ
                                        </div>
                                        <div className="admin-live-card">
                                            <div className="admin-live-card-img">
                                                {previewImage ? (
                                                    <Image
                                                        src={previewImage}
                                                        alt={activeTitle || "Preview"}
                                                        fill
                                                        unoptimized
                                                        style={{ objectFit: "cover" }}
                                                    />
                                                ) : (
                                                    <div
                                                        style={{
                                                            height: "100%",
                                                            display: "flex",
                                                            alignItems: "center",
                                                            justifyContent: "center",
                                                            color: "#94a3b8",
                                                            fontSize: "0.82rem",
                                                            gap: "6px",
                                                        }}
                                                    >
                                                        <i className="ph ph-image" style={{ fontSize: "20px" }}></i>
                                                        Chưa chọn ảnh đại diện
                                                    </div>
                                                )}
                                                <span className="admin-live-card-tag">{selectedCategoryLabel}</span>
                                            </div>
                                            <div className="admin-live-card-body">
                                                <h4 className="admin-live-card-title">
                                                    {activeTitle.trim() || "Tiêu đề bài viết / dịch vụ sẽ hiển thị tại đây"}
                                                </h4>
                                                <p className="admin-live-card-desc">
                                                    {activePlainExcerpt
                                                        ? activePlainExcerpt.slice(0, 115)
                                                        : "Đoạn mô tả trích xuất tự động từ nội dung bài viết sẽ xuất hiện gọn gàng tại đây..."}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Google SERP Preview */}
                                    <div>
                                        <div className="admin-label" style={{ marginBottom: "8px" }}>
                                            Kết quả tìm kiếm Google (SEO Snippet)
                                        </div>
                                        <div className="admin-serp-box">
                                            <div className="admin-serp-url">
                                                webcare.vn › {activeLang} › services › {service?.id || "bai-viet-moi"}
                                            </div>
                                            <h4 className="admin-serp-title">
                                                {(activeTitle.trim() || "Tiêu đề bài viết dịch vụ") + " | WebCare"}
                                            </h4>
                                            <p className="admin-serp-desc">
                                                {activePlainExcerpt
                                                    ? activePlainExcerpt.slice(0, 160)
                                                    : "Dịch vụ kỹ thuật chuyên nghiệp, kiểm định an toàn và quan trắc môi trường toàn diện của WebCare."}
                                            </p>
                                        </div>
                                        <div className="admin-helper-text" style={{ marginTop: "8px" }}>
                                            <span>
                                                Mô tả tự động:{" "}
                                                <strong>{Math.min(160, activePlainExcerpt.length)}/160 ký tự</strong>
                                            </span>
                                            <span className={activePlainExcerpt.length >= 120 ? "seo-good" : "seo-warn"}>
                                                {activePlainExcerpt.length >= 120 ? "Tốt cho SEO" : "Nên viết chi tiết hơn"}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* RIGHT STICKY SIDEBAR: Publishing, Featured Image, Readiness */}
                    <aside className="admin-workbench-aside">
                        {/* 1. Taxonomy & Navigation */}
                        <section className="admin-card admin-card-flush">
                            <div className="admin-card-header">
                                <h2 className="admin-card-title">
                                    <i className="ph ph-sliders-horizontal"></i>
                                    <span>Phân loại &amp; Hiển thị</span>
                                </h2>
                            </div>
                            <div className="admin-card-body">
                                <div className="admin-form-group">
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                                        <label htmlFor="svc-category" className="admin-label" style={{ margin: 0 }}>
                                            Chuyên mục *
                                        </label>
                                        <Link
                                            href="/admin/categories"
                                            style={{ fontSize: "0.76rem", color: "#059669", fontWeight: 600 }}
                                        >
                                            Quản lý danh mục
                                        </Link>
                                    </div>
                                    <select
                                        id="svc-category"
                                        className="admin-input"
                                        value={categoryId}
                                        onChange={(e) => setCategoryId(e.target.value)}
                                        required
                                    >
                                        <option value="">-- Chọn chuyên mục --</option>
                                        {hierarchicalCategories.map((cat) => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="admin-form-group">
                                    <label htmlFor="svc-order" className="admin-label">
                                        Thứ tự ưu tiên hiển thị
                                    </label>
                                    <input
                                        id="svc-order"
                                        type="number"
                                        className="admin-input"
                                        min={0}
                                        value={order}
                                        onChange={(e) => setOrder(e.target.value)}
                                    />
                                    <div className="admin-helper-text">
                                        <span>Số nhỏ hơn sẽ đứng trước trong cùng chuyên mục.</span>
                                    </div>
                                </div>

                                <div className="admin-form-group" style={{ marginBottom: 0 }}>
                                    <label className="admin-label">Hành vi khi người dùng nhấn vào thẻ</label>
                                    <div className="admin-media-tabs">
                                        <button
                                            type="button"
                                            className={`admin-media-tab ${linkMode === "detail" ? "is-active" : ""}`}
                                            onClick={() => setLinkMode("detail")}
                                        >
                                            <i className="ph ph-article"></i> Trang chi tiết
                                        </button>
                                        <button
                                            type="button"
                                            className={`admin-media-tab ${linkMode === "custom" ? "is-active" : ""}`}
                                            onClick={() => setLinkMode("custom")}
                                        >
                                            <i className="ph ph-link"></i> URL tùy chỉnh
                                        </button>
                                    </div>

                                    {linkMode === "custom" ? (
                                        <input
                                            type="text"
                                            className="admin-input"
                                            value={customLinkUrl}
                                            onChange={(e) => setCustomLinkUrl(e.target.value)}
                                            placeholder="/vi/khoa-hoc hoặc https://..."
                                        />
                                    ) : (
                                        <div className="admin-helper-text" style={{ marginTop: 0 }}>
                                            <span>Tự động mở trang chi tiết chuẩn SEO của bài viết này.</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </section>

                        {/* 2. Featured Image Dropzone */}
                        <section className="admin-card admin-card-flush">
                            <div className="admin-card-header">
                                <h2 className="admin-card-title">
                                    <i className="ph ph-image"></i>
                                    <span>Ảnh đại diện *</span>
                                </h2>
                            </div>
                            <div className="admin-card-body">
                                <div className="admin-media-tabs">
                                    <button
                                        type="button"
                                        className={`admin-media-tab ${mediaTab === "upload" ? "is-active" : ""}`}
                                        onClick={() => setMediaTab("upload")}
                                    >
                                        <i className="ph ph-upload-simple"></i> Tải từ máy
                                    </button>
                                    <button
                                        type="button"
                                        className={`admin-media-tab ${mediaTab === "url" ? "is-active" : ""}`}
                                        onClick={() => setMediaTab("url")}
                                    >
                                        <i className="ph ph-images-square"></i> URL &amp; Ảnh mẫu
                                    </button>
                                </div>

                                {previewImage && (
                                    <div className="admin-media-preview-box">
                                        <Image
                                            src={previewImage}
                                            alt="Ảnh đại diện bài viết"
                                            fill
                                            unoptimized
                                            style={{ objectFit: "cover" }}
                                        />
                                        <div className="admin-media-preview-actions">
                                            {mediaTab === "upload" && (
                                                <button
                                                    type="button"
                                                    onClick={() => fileInputRef.current?.click()}
                                                    className="admin-btn btn-secondary btn-sm"
                                                    title="Đổi ảnh khác"
                                                >
                                                    <i className="ph ph-arrows-clockwise"></i> Đổi
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={handleClearImage}
                                                className="admin-btn btn-danger admin-icon-btn"
                                                title="Gỡ ảnh hiện tại"
                                                aria-label="Gỡ ảnh hiện tại"
                                            >
                                                <i className="ph ph-trash"></i>
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {selectedFile && (
                                    <div className="admin-media-chip">
                                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                            <i className="ph ph-file-image"></i> {selectedFile.name}
                                        </span>
                                        <strong style={{ flexShrink: 0 }}>{formatFileSize(selectedFile.size)}</strong>
                                    </div>
                                )}

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                                    style={{ display: "none" }}
                                    onChange={handleFileInputChange}
                                />

                                {mediaTab === "upload" ? (
                                    <div
                                        role="button"
                                        tabIndex={0}
                                        className={`admin-dropzone ${isDragging ? "is-dragging" : ""}`}
                                        onClick={() => fileInputRef.current?.click()}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter" || e.key === " ") {
                                                e.preventDefault();
                                                fileInputRef.current?.click();
                                            }
                                        }}
                                        onDragOver={(e) => {
                                            e.preventDefault();
                                            setIsDragging(true);
                                        }}
                                        onDragLeave={() => setIsDragging(false)}
                                        onDrop={handleDrop}
                                    >
                                        <div className="admin-dropzone-icon">
                                            <i className="ph ph-cloud-arrow-up"></i>
                                        </div>
                                        <div style={{ fontWeight: 700, fontSize: "0.85rem", color: "#0f172a" }}>
                                            {previewImage ? "Kéo thả hoặc nhấn để thay ảnh" : "Kéo thả ảnh vào đây hoặc nhấn chọn"}
                                        </div>
                                        <div style={{ fontSize: "0.76rem", color: "#64748b", marginTop: "3px" }}>
                                            JPEG, PNG, WebP, AVIF · Tối đa 5MB · Khuyên dùng 1200×750px
                                        </div>
                                    </div>
                                ) : (
                                    <div>
                                        <input
                                            type="text"
                                            className="admin-input"
                                            value={imageUrlInput}
                                            onChange={(e) => handleSelectPresetOrUrl(e.target.value)}
                                            placeholder="https://... hoặc /assets/service1.png"
                                        />
                                        <div className="admin-helper-text">
                                            <span>Hoặc chọn nhanh ảnh mẫu kỹ thuật có sẵn:</span>
                                        </div>
                                        <div className="admin-preset-grid">
                                            {PRESET_IMAGES.map((preset) => (
                                                <button
                                                    key={preset.url}
                                                    type="button"
                                                    onClick={() => handleSelectPresetOrUrl(preset.url)}
                                                    className={`admin-preset-thumb ${
                                                        previewImage === preset.url ? "is-selected" : ""
                                                    }`}
                                                    title={preset.label}
                                                >
                                                    <Image
                                                        src={preset.url}
                                                        alt={preset.label}
                                                        fill
                                                        unoptimized
                                                        style={{ objectFit: "cover" }}
                                                    />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* 3. Pre-publish Readiness Checklist */}
                        <section className="admin-card admin-card-flush">
                            <div className="admin-card-header">
                                <h2 className="admin-card-title">
                                    <i className="ph ph-checks"></i>
                                    <span>Kiểm tra trước khi đăng</span>
                                </h2>
                                <span className="admin-badge badge-neutral">
                                    {completedChecks}/{checklist.length}
                                </span>
                            </div>
                            <div className="admin-card-body">
                                <div className="admin-checklist">
                                    {checklist.map((item) => (
                                        <div
                                            key={item.label}
                                            className={`admin-checklist-item ${item.done ? "is-done" : "is-pending"}`}
                                        >
                                            <i
                                                className={
                                                    item.done
                                                        ? "ph-fill ph-check-circle"
                                                        : "ph ph-circle-dashed"
                                                }
                                            ></i>
                                            <span>{item.label}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </section>
                    </aside>
                </div>

                {/* Bottom Action Bar */}
                <div className="admin-form-footer" style={{ marginTop: "22px" }}>
                    <Link href="/admin/services" className="admin-btn btn-outline">
                        <i className="ph ph-arrow-left"></i> Hủy bỏ
                    </Link>

                    <div className="admin-page-actions">
                        <button
                            type="button"
                            className="admin-btn btn-outline"
                            onClick={() => setPreviewOpen(true)}
                            disabled={Boolean(submittingMode)}
                        >
                            <i className="ph ph-eye"></i> Xem trước bài viết
                        </button>
                        <button
                            type="submit"
                            className="admin-btn btn-primary"
                            disabled={Boolean(submittingMode)}
                            onClick={() => {
                                submitIntentRef.current = "save";
                            }}
                        >
                            {submittingMode === "save" ? (
                                <>
                                    <i className="ph ph-spinner ph-spin"></i> Đang lưu...
                                </>
                            ) : (
                                <>
                                    <i className="ph ph-floppy-disk"></i>{" "}
                                    {mode === "create" ? "Xuất bản bài viết" : "Cập nhật bài viết"}
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </form>

            {/* Full Article Preview Modal */}
            {previewOpen && (
                <div
                    className="admin-modal-backdrop"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Xem trước bài viết"
                    onClick={() => setPreviewOpen(false)}
                >
                    <div className="admin-modal-dialog" onClick={(e) => e.stopPropagation()}>
                        <div className="admin-modal-header">
                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <span className="admin-badge badge-success">
                                    <i className="ph ph-eye"></i> Bản xem trước
                                </span>
                                <span style={{ fontSize: "0.84rem", color: "#64748b", fontWeight: 600 }}>
                                    Ngôn ngữ: {langLabels[activeLang] || activeLang.toUpperCase()}
                                </span>
                            </div>
                            <button
                                type="button"
                                className="admin-btn btn-outline admin-icon-btn"
                                onClick={() => setPreviewOpen(false)}
                                aria-label="Đóng bản xem trước"
                            >
                                <i className="ph ph-x"></i>
                            </button>
                        </div>

                        <div className="admin-modal-body">
                            <span className="admin-badge badge-navy" style={{ marginBottom: "10px" }}>
                                {selectedCategoryLabel}
                            </span>
                            <h1
                                style={{
                                    margin: "0 0 10px",
                                    fontFamily: "var(--font-display, 'Plus Jakarta Sans', sans-serif)",
                                    fontSize: "1.65rem",
                                    lineHeight: 1.25,
                                    color: "#0f172a",
                                }}
                            >
                                {activeTitle.trim() || "(Chưa nhập tiêu đề bài viết)"}
                            </h1>
                            <div
                                style={{
                                    display: "flex",
                                    gap: "14px",
                                    flexWrap: "wrap",
                                    fontSize: "0.82rem",
                                    color: "#64748b",
                                    marginBottom: "18px",
                                }}
                            >
                                <span>
                                    <i className="ph ph-user-circle"></i> Chuyên gia Kỹ thuật WebCare
                                </span>
                                <span>•</span>
                                <span>
                                    <i className="ph ph-clock"></i> ~{activeReadMins} phút đọc ({activeWordCount} từ)
                                </span>
                            </div>

                            {previewImage && (
                                <div
                                    style={{
                                        position: "relative",
                                        aspectRatio: "16 / 9",
                                        borderRadius: "8px",
                                        overflow: "hidden",
                                        marginBottom: "22px",
                                        border: "1px solid #e2e8f0",
                                    }}
                                >
                                    <Image
                                        src={previewImage}
                                        alt={activeTitle || "Ảnh bài viết"}
                                        fill
                                        unoptimized
                                        style={{ objectFit: "cover" }}
                                    />
                                </div>
                            )}

                            {activePlainExcerpt ? (
                                <div
                                    dangerouslySetInnerHTML={{
                                        __html: sanitizeHtml(activeDesc),
                                    }}
                                />
                            ) : (
                                <p style={{ color: "#94a3b8", fontStyle: "italic" }}>
                                    Chưa có nội dung chi tiết cho ngôn ngữ này. Hãy soạn thảo hoặc nhấn &ldquo;Chèn khung bài chuẩn WebCare&rdquo;.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

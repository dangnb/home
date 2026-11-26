"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Slide } from "@prisma/client";
import { saveSlide } from "../actions";
import { getTranslation } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { toastSuccess, toastError } from "@/lib/swalTheme";

interface SlideFormProps {
    slide?: Slide | null;
    languages: string[];
    defaultOrder?: number;
}

const BANNER_PRESETS = [
    { label: "Hero WebCare", url: "/assets/hero.png" },
    { label: "Kiểm định kỹ thuật", url: "/assets/service1.png" },
    { label: "Công nghiệp", url: "/assets/service2.png" },
    { label: "Nhà máy hiện đại", url: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=1200&auto=format&fit=crop" },
];

const ALLOWED_IMAGE_MIME = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/avif",
]);

export default function SlideForm({ slide, languages, defaultOrder = 1 }: SlideFormProps) {
    const router = useRouter();
    const [activeLang, setActiveLang] = useState(languages[0] || "vi");

    const [titles, setTitles] = useState<Record<string, string>>(() =>
        Object.fromEntries(languages.map((l) => [l, getTranslation(slide?.translations, l, "title")]))
    );
    const [subtitles, setSubtitles] = useState<Record<string, string>>(() =>
        Object.fromEntries(languages.map((l) => [l, getTranslation(slide?.translations, l, "subtitle")]))
    );
    const [descs, setDescs] = useState<Record<string, string>>(() =>
        Object.fromEntries(languages.map((l) => [l, getTranslation(slide?.translations, l, "desc")]))
    );

    const [isActive, setIsActive] = useState(slide ? slide.isActive : true);
    const [order, setOrder] = useState(String(slide?.order ?? defaultOrder));
    const [linkUrl, setLinkUrl] = useState(slide?.linkUrl || "#services");

    const [mediaTab, setMediaTab] = useState<"upload" | "url">("upload");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [imageUrlInput, setImageUrlInput] = useState(slide?.imageUrl || "");
    const [previewImage, setPreviewImage] = useState<string | null>(slide?.imageUrl || null);
    const [isDragging, setIsDragging] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const objectUrlRef = useRef<string | null>(null);

    useEffect(() => {
        return () => {
            if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
        };
    }, []);

    const applyFile = (file: File) => {
        if (!ALLOWED_IMAGE_MIME.has(file.type)) {
            toastError("Chỉ hỗ trợ ảnh JPEG, PNG, WebP, GIF, AVIF.");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            toastError("Dung lượng ảnh vượt quá 5MB.");
            return;
        }
        if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
        const url = URL.createObjectURL(file);
        objectUrlRef.current = url;
        setSelectedFile(file);
        setPreviewImage(url);
    };

    const handleSelectPresetOrUrl = (url: string) => {
        if (objectUrlRef.current) {
            URL.revokeObjectURL(objectUrlRef.current);
            objectUrlRef.current = null;
        }
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        setImageUrlInput(url);
        const t = url.trim();
        setPreviewImage(t.startsWith("/") || /^https?:\/\//i.test(t) ? t : null);
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (submitting) return;

        if (!(titles.vi || "").trim()) {
            setActiveLang("vi");
            toastError("Vui lòng nhập Tiêu đề chính (VI) cho Slide.");
            return;
        }
        if (!selectedFile && !previewImage) {
            toastError("Vui lòng tải lên ảnh Banner hoặc chọn từ URL / kho mẫu.");
            return;
        }

        setSubmitting(true);
        try {
            const fd = new FormData();
            fd.set("isActive", isActive ? "on" : "off");
            fd.set("order", String(Math.max(0, parseInt(order, 10) || 0)));
            fd.set("linkUrl", linkUrl.trim() || "#");

            languages.forEach((lang) => {
                fd.set(`title_${lang}`, (titles[lang] || "").trim());
                fd.set(`subtitle_${lang}`, (subtitles[lang] || "").trim());
                fd.set(`desc_${lang}`, (descs[lang] || "").trim());
            });

            if (selectedFile) {
                fd.set("imageFile", selectedFile);
            } else if (imageUrlInput.trim()) {
                fd.set("imageUrl", imageUrlInput.trim());
            } else if (slide?.imageUrl) {
                fd.set("existingImageUrl", slide.imageUrl);
            }

            const res = await saveSlide(slide?.id || "new", fd);
            if (res?.success) {
                toastSuccess(slide ? "Đã cập nhật Slide." : "Đã tạo Slide mới.");
                router.push("/admin/slides");
                router.refresh();
            }
        } catch (err) {
            toastError(err instanceof Error ? err.message : "Lỗi lưu Slide!");
        } finally {
            setSubmitting(false);
        }
    };

    const curTitle = titles[activeLang] || "";
    const curSub = subtitles[activeLang] || "";
    const curDesc = descs[activeLang] || "";

    return (
        <div className="admin-workbench-container">
            <form onSubmit={handleSubmit} noValidate>
                <div className="admin-workbench-header">
                    <div className="admin-page-header-left">
                        <Link href="/admin/slides" className="admin-back-link">
                            <i className="ph ph-arrow-left"></i> Quay lại danh sách Slider
                        </Link>
                        <h1 className="admin-page-title">
                            {slide ? "Chỉnh sửa Slider Hero" : "Tạo mới Slider Hero"}
                        </h1>
                    </div>

                    <div className="admin-page-actions">
                        <Link href="/admin/slides" className="admin-btn btn-outline">
                            Hủy bỏ
                        </Link>
                        <button type="submit" disabled={submitting} className="admin-btn btn-primary">
                            {submitting ? (
                                <>
                                    <i className="ph ph-spinner ph-spin"></i> Đang lưu...
                                </>
                            ) : (
                                <>
                                    <i className="ph ph-floppy-disk"></i> {slide ? "Lưu thay đổi" : "Xuất bản Slide"}
                                </>
                            )}
                        </button>
                    </div>
                </div>

                <div className="admin-workbench-grid">
                    {/* LEFT: Live Hero Preview + Multilingual Copy */}
                    <div className="admin-workbench-main">
                        <section className="admin-card admin-card-flush">
                            <div className="admin-card-header">
                                <h2 className="admin-card-title">
                                    <i className="ph ph-monitor"></i>
                                    <span>Xem trước Hero Banner ({activeLang.toUpperCase()})</span>
                                </h2>
                                <span className={`admin-badge ${isActive ? "badge-success" : "badge-neutral"}`}>
                                    {isActive ? "Đang hiển thị" : "Đang ẩn"}
                                </span>
                            </div>
                            <div className="admin-card-body">
                                <div className="admin-hero-preview">
                                    {previewImage && (
                                        <Image
                                            src={previewImage}
                                            alt={curTitle || "Hero preview"}
                                            fill
                                            unoptimized
                                            style={{ objectFit: "cover" }}
                                        />
                                    )}
                                    <div className="admin-hero-preview-scrim" />
                                    <div className="admin-hero-preview-content">
                                        {curSub.trim() && (
                                            <div className="admin-hero-preview-badge">
                                                <i className="ph-fill ph-shield-check"></i> {curSub}
                                            </div>
                                        )}
                                        <h2 className="admin-hero-preview-title">
                                            {curTitle.trim() || "Tiêu đề chính Hero ngắn gọn, súc tích"}
                                        </h2>
                                        <p className="admin-hero-preview-desc">
                                            {curDesc.trim() || "Mô tả giá trị cốt lõi trong 1–2 dòng để giữ khung Hero thoáng và dễ đọc."}
                                        </p>
                                        <span className="admin-btn btn-primary btn-sm" style={{ pointerEvents: "none" }}>
                                            {activeLang === "vi" ? "Khám phá dịch vụ" : "Explore Services"}{" "}
                                            <i className="ph ph-arrow-right"></i>
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section className="admin-card admin-card-flush">
                            <div className="admin-editor-langbar">
                                <div className="admin-lang-pill-group">
                                    {languages.map((lang) => {
                                        const hasT = (titles[lang] || "").trim().length > 0;
                                        return (
                                            <button
                                                key={lang}
                                                type="button"
                                                onClick={() => setActiveLang(lang)}
                                                className={`admin-lang-pill ${activeLang === lang ? "is-active" : ""}`}
                                            >
                                                <span className={`admin-lang-dot ${hasT ? "is-ready" : ""}`} />
                                                <span>{lang === "vi" ? "Tiếng Việt" : lang === "en" ? "English" : lang.toUpperCase()}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                                <span style={{ fontSize: "0.78rem", color: "#64748b" }}>
                                    Khuyến nghị: Tiêu đề ≤ 65 ký tự, Mô tả ≤ 140 ký tự để Hero gọn đẹp.
                                </span>
                            </div>

                            <div className="admin-card-body">
                                <div className="admin-form-group">
                                    <label className="admin-label">
                                        Tiêu đề chính H1 ({activeLang.toUpperCase()}){activeLang === "vi" ? " *" : ""}
                                    </label>
                                    <input
                                        type="text"
                                        className="admin-headline-input"
                                        value={curTitle}
                                        onChange={(e) =>
                                            setTitles((prev) => ({ ...prev, [activeLang]: e.target.value }))
                                        }
                                        placeholder="VD: Kiểm Định An Toàn & Quan Trắc Môi Trường Chuẩn Quốc Gia"
                                    />
                                    <div className="admin-helper-text">
                                        <span className={curTitle.length <= 65 ? "seo-good" : "seo-warn"}>
                                            {curTitle.length <= 65 ? "Độ dài gọn đẹp trên 2 dòng" : "Tiêu đề hơi dài, nên rút gọn"}
                                        </span>
                                        <span>{curTitle.length} ký tự</span>
                                    </div>
                                </div>

                                <div className="admin-form-group">
                                    <label className="admin-label">Nhãn phụ phía trên tiêu đề ({activeLang.toUpperCase()})</label>
                                    <input
                                        type="text"
                                        className="admin-input"
                                        value={curSub}
                                        onChange={(e) =>
                                            setSubtitles((prev) => ({ ...prev, [activeLang]: e.target.value }))
                                        }
                                        placeholder="VD: Đạt chuẩn QCVN / ISO 17025"
                                    />
                                </div>

                                <div className="admin-form-group" style={{ marginBottom: 0 }}>
                                    <label className="admin-label">Mô tả ngắn ({activeLang.toUpperCase()})</label>
                                    <textarea
                                        className="admin-textarea"
                                        rows={3}
                                        value={curDesc}
                                        onChange={(e) =>
                                            setDescs((prev) => ({ ...prev, [activeLang]: e.target.value }))
                                        }
                                        placeholder="Tóm tắt ngắn gọn 1–2 câu về thế mạnh dịch vụ..."
                                    />
                                    <div className="admin-helper-text">
                                        <span className={curDesc.length <= 150 ? "seo-good" : "seo-warn"}>
                                            {curDesc.length <= 150 ? "Độ dài tối ưu cho Hero" : "Nên rút gọn dưới 150 ký tự"}
                                        </span>
                                        <span>{curDesc.length} ký tự</span>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* RIGHT SIDEBAR: Settings & Banner Upload */}
                    <aside className="admin-workbench-aside">
                        <section className="admin-card admin-card-flush">
                            <div className="admin-card-header">
                                <h2 className="admin-card-title">
                                    <i className="ph ph-sliders-horizontal"></i>
                                    <span>Cài đặt Trình chiếu</span>
                                </h2>
                            </div>
                            <div className="admin-card-body">
                                <div className="admin-form-group">
                                    <label className="admin-checkbox-label">
                                        <input
                                            type="checkbox"
                                            checked={isActive}
                                            onChange={(e) => setIsActive(e.target.checked)}
                                        />
                                        <span>Hiển thị Slide trên Trang chủ</span>
                                    </label>
                                </div>

                                <div className="admin-form-group">
                                    <label className="admin-label">Thứ tự trình chiếu</label>
                                    <input
                                        type="number"
                                        className="admin-input"
                                        min={0}
                                        value={order}
                                        onChange={(e) => setOrder(e.target.value)}
                                    />
                                </div>

                                <div className="admin-form-group" style={{ marginBottom: 0 }}>
                                    <label className="admin-label">Đường dẫn nút CTA</label>
                                    <input
                                        type="text"
                                        className="admin-input"
                                        value={linkUrl}
                                        onChange={(e) => setLinkUrl(e.target.value)}
                                        placeholder="#services hoặc /vi/khoa-hoc"
                                    />
                                </div>
                            </div>
                        </section>

                        <section className="admin-card admin-card-flush">
                            <div className="admin-card-header">
                                <h2 className="admin-card-title">
                                    <i className="ph ph-image"></i>
                                    <span>Ảnh nền Banner *</span>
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

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                                    style={{ display: "none" }}
                                    onChange={(e) => {
                                        const f = e.target.files?.[0];
                                        if (f) applyFile(f);
                                    }}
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
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            setIsDragging(false);
                                            const f = e.dataTransfer.files?.[0];
                                            if (f) applyFile(f);
                                        }}
                                    >
                                        <div className="admin-dropzone-icon">
                                            <i className="ph ph-cloud-arrow-up"></i>
                                        </div>
                                        <div style={{ fontWeight: 700, fontSize: "0.84rem", color: "#0f172a" }}>
                                            {selectedFile ? selectedFile.name : "Kéo thả ảnh Banner hoặc nhấn chọn"}
                                        </div>
                                        <div style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "3px" }}>
                                            Khuyên dùng 1920×900px · Tối đa 5MB
                                        </div>
                                    </div>
                                ) : (
                                    <div>
                                        <input
                                            type="text"
                                            className="admin-input"
                                            value={imageUrlInput}
                                            onChange={(e) => handleSelectPresetOrUrl(e.target.value)}
                                            placeholder="/assets/hero.png hoặc https://..."
                                        />
                                        <div className="admin-preset-grid">
                                            {BANNER_PRESETS.map((p) => (
                                                <button
                                                    key={p.url}
                                                    type="button"
                                                    onClick={() => handleSelectPresetOrUrl(p.url)}
                                                    className={`admin-preset-thumb ${previewImage === p.url ? "is-selected" : ""}`}
                                                    title={p.label}
                                                >
                                                    <Image src={p.url} alt={p.label} fill unoptimized style={{ objectFit: "cover" }} />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </section>
                    </aside>
                </div>
            </form>
        </div>
    );
}

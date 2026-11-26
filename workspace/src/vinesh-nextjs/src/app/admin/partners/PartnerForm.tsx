"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Partner } from "@prisma/client";
import { savePartner } from "../actions";
import { toastError, toastSuccess } from "@/lib/swalTheme";

interface PartnerFormProps {
    partner?: Partner | null;
    defaultOrder?: number;
}

const INDUSTRY_PRESETS = [
    "Khu công nghiệp",
    "Năng lượng & Dầu khí",
    "Sản xuất & Cơ khí",
    "Thực phẩm & Dược phẩm",
    "Logistics & Xây dựng",
    "Điện tử & Công nghệ cao",
    "Hóa chất & Vật liệu",
];

const BUILTIN_PARTNER_LOGOS = [
    { label: "VSIP Industrial", url: "/assets/partners/vsip-industrial.svg" },
    { label: "PetroTech", url: "/assets/partners/petro-tech.svg" },
    { label: "VinaSteel", url: "/assets/partners/vinasteel.svg" },
    { label: "Mekong Foods", url: "/assets/partners/mekong-food.svg" },
    { label: "Saigon Logistics", url: "/assets/partners/saigon-logistics.svg" },
    { label: "Pacific Pharma", url: "/assets/partners/pacific-pharma.svg" },
    { label: "VietBuild M&E", url: "/assets/partners/vietbuild-mep.svg" },
    { label: "GreenPower VN", url: "/assets/partners/greenpower-vn.svg" },
];

const ALLOWED_IMAGE_MIME = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/avif",
]);

export default function PartnerForm({ partner, defaultOrder = 1 }: PartnerFormProps) {
    const router = useRouter();
    const isEdit = Boolean(partner);

    const [name, setName] = useState(partner?.name || "");
    const [industry, setIndustry] = useState(partner?.industry || INDUSTRY_PRESETS[0]);
    const [websiteUrl, setWebsiteUrl] = useState(partner?.websiteUrl || "");
    const [description, setDescription] = useState(partner?.description || "");
    const [order, setOrder] = useState(String(partner?.order ?? defaultOrder));
    const [isActive, setIsActive] = useState(partner ? partner.isActive : true);
    const [isFeatured, setIsFeatured] = useState(partner ? partner.isFeatured : true);

    const [mediaTab, setMediaTab] = useState<"upload" | "url">(partner?.logoUrl?.startsWith("/assets/") ? "url" : "upload");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [logoUrlInput, setLogoUrlInput] = useState(partner?.logoUrl || "");
    const [previewLogo, setPreviewLogo] = useState<string | null>(partner?.logoUrl || null);
    const [isDragging, setIsDragging] = useState(false);
    const [submittingMode, setSubmittingMode] = useState<null | "save" | "saveAndNew">(null);

    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const objectUrlRef = useRef<string | null>(null);
    const submitIntentRef = useRef<"save" | "saveAndNew">("save");

    useEffect(() => {
        return () => {
            if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
        };
    }, []);

    const applyFile = (file: File) => {
        if (!ALLOWED_IMAGE_MIME.has(file.type)) {
            toastError("Vui lòng chọn file ảnh PNG, WebP, JPEG, GIF hoặc AVIF (nên dùng PNG nền trong suốt).");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            toastError("Kích thước file vượt quá 5MB.");
            return;
        }
        if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
        const url = URL.createObjectURL(file);
        objectUrlRef.current = url;
        setSelectedFile(file);
        setPreviewLogo(url);
    };

    const handleSelectLogoUrl = (url: string) => {
        if (objectUrlRef.current) {
            URL.revokeObjectURL(objectUrlRef.current);
            objectUrlRef.current = null;
        }
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        setLogoUrlInput(url);
        const t = url.trim();
        setPreviewLogo(t.startsWith("/") || /^https?:\/\//i.test(t) ? t : null);
    };

    const checklist = [
        { label: "Tên doanh nghiệp / đối tác", done: name.trim().length >= 2 },
        { label: "Đã chọn lĩnh vực hoạt động", done: industry.trim().length > 0 },
        { label: "Logo sắc nét rõ thương hiệu", done: Boolean(selectedFile || previewLogo) },
        { label: "Mô tả ngắn phạm vi hợp tác", done: description.trim().length >= 20 },
    ];
    const completedChecks = checklist.filter((c) => c.done).length;

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (submittingMode) return;

        if (!name.trim()) {
            toastError("Vui lòng nhập Tên đối tác / khách hàng.");
            return;
        }
        if (!selectedFile && !previewLogo) {
            toastError("Vui lòng tải lên Logo hoặc chọn Logo từ kho mẫu / URL.");
            return;
        }
        if (websiteUrl.trim() && !/^https?:\/\//i.test(websiteUrl.trim())) {
            toastError("Website đối tác phải bắt đầu bằng http:// hoặc https://");
            return;
        }

        const intent = submitIntentRef.current;
        setSubmittingMode(intent);

        try {
            const fd = new FormData();
            fd.set("name", name.trim());
            fd.set("industry", industry.trim());
            fd.set("websiteUrl", websiteUrl.trim());
            fd.set("description", description.trim());
            fd.set("order", String(Math.max(0, parseInt(order, 10) || 0)));
            fd.set("isActive", isActive ? "true" : "false");
            fd.set("isFeatured", isFeatured ? "true" : "false");

            if (selectedFile) {
                fd.set("imageFile", selectedFile);
            } else if (logoUrlInput.trim()) {
                fd.set("logoUrl", logoUrlInput.trim());
            } else if (partner?.logoUrl) {
                fd.set("existingLogoUrl", partner.logoUrl);
            }

            const res = await savePartner(partner?.id, fd);
            if (res?.success) {
                if (!isEdit && intent === "saveAndNew") {
                    toastSuccess("Đã thêm đối tác! Sẵn sàng thêm đối tác tiếp theo.");
                    setName("");
                    setWebsiteUrl("");
                    setDescription("");
                    setOrder(String((parseInt(order, 10) || defaultOrder) + 1));
                    handleSelectLogoUrl("");
                    router.refresh();
                } else {
                    toastSuccess(isEdit ? "Đã cập nhật thông tin đối tác." : "Đã thêm đối tác mới vào danh mục.");
                    router.push("/admin/partners");
                    router.refresh();
                }
            }
        } catch (err) {
            toastError(err instanceof Error ? err.message : "Lỗi lưu đối tác!");
        } finally {
            setSubmittingMode(null);
            submitIntentRef.current = "save";
        }
    };

    return (
        <div className="admin-workbench-container">
            <form onSubmit={handleSubmit} noValidate>
                <div className="admin-workbench-header">
                    <div className="admin-page-header-left">
                        <Link href="/admin/partners" className="admin-back-link">
                            <i className="ph ph-arrow-left"></i> Quay lại danh mục Đối tác
                        </Link>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                            <h1 className="admin-page-title">
                                {isEdit ? "Chỉnh sửa Đối tác" : "Thêm Đối tác mới"}
                            </h1>
                            <span className={`admin-badge ${completedChecks === checklist.length ? "badge-success" : "badge-warning"}`}>
                                {completedChecks}/{checklist.length} thông tin hoàn thiện
                            </span>
                        </div>
                    </div>

                    <div className="admin-page-actions">
                        {!isEdit && (
                            <button
                                type="submit"
                                disabled={Boolean(submittingMode)}
                                className="admin-btn btn-secondary"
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
                                        <i className="ph ph-plus-circle"></i> Lưu &amp; Thêm tiếp
                                    </>
                                )}
                            </button>
                        )}
                        <button
                            type="submit"
                            disabled={Boolean(submittingMode)}
                            className="admin-btn btn-primary"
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
                                    <i className="ph ph-floppy-disk"></i> {isEdit ? "Lưu thay đổi" : "Lưu Đối tác"}
                                </>
                            )}
                        </button>
                    </div>
                </div>

                <div className="admin-workbench-grid">
                    {/* LEFT: Partner Info & Live Preview */}
                    <div className="admin-workbench-main">
                        <section className="admin-card admin-card-flush">
                            <div className="admin-card-header">
                                <h2 className="admin-card-title">
                                    <i className="ph ph-buildings"></i>
                                    <span>Hồ sơ Đối tác / Khách hàng</span>
                                </h2>
                            </div>
                            <div className="admin-card-body">
                                <div className="admin-form-group">
                                    <label className="admin-label">Tên Doanh nghiệp / Đối tác *</label>
                                    <input
                                        type="text"
                                        className="admin-headline-input"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="VD: Khu Công nghiệp VSIP Bình Dương"
                                        required
                                    />
                                </div>

                                <div className="admin-form-grid-2">
                                    <div className="admin-form-group">
                                        <label className="admin-label">Lĩnh vực / Ngành nghề</label>
                                        <input
                                            type="text"
                                            list="partner-industry-presets"
                                            className="admin-input"
                                            value={industry}
                                            onChange={(e) => setIndustry(e.target.value)}
                                            placeholder="Chọn hoặc nhập nhóm ngành nghề..."
                                        />
                                        <datalist id="partner-industry-presets">
                                            {INDUSTRY_PRESETS.map((ind) => (
                                                <option key={ind} value={ind} />
                                            ))}
                                        </datalist>
                                    </div>

                                    <div className="admin-form-group">
                                        <label className="admin-label">Website chính thức (Tùy chọn)</label>
                                        <input
                                            type="url"
                                            className="admin-input"
                                            value={websiteUrl}
                                            onChange={(e) => setWebsiteUrl(e.target.value)}
                                            placeholder="https://example.com"
                                        />
                                    </div>
                                </div>

                                <div className="admin-form-group" style={{ marginBottom: 0 }}>
                                    <label className="admin-label">Phạm vi hợp tác / Giới thiệu ngắn</label>
                                    <textarea
                                        className="admin-textarea"
                                        rows={4}
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        placeholder="VD: Kiểm định an toàn hệ thống nồi hơi, thiết bị nâng hạ và quan trắc môi trường lao động định kỳ..."
                                    />
                                    <div className="admin-helper-text">
                                        <span>Hiển thị tại trang Danh mục Đối tác (/vi/doi-tac) để tăng độ tin cậy với khách hàng doanh nghiệp.</span>
                                        <span>{description.length} ký tự</span>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Live Preview: Marquee Tile & Directory Card */}
                        <section className="admin-card admin-card-flush">
                            <div className="admin-card-header">
                                <h2 className="admin-card-title">
                                    <i className="ph ph-browsers"></i>
                                    <span>Xem trước hiển thị thực tế</span>
                                </h2>
                                <span className="admin-badge badge-neutral">Cập nhật trực tiếp</span>
                            </div>
                            <div className="admin-card-body">
                                <div className="admin-form-grid-2" style={{ alignItems: "start" }}>
                                    <div>
                                        <div className="admin-label">1. Ô Logo trên Trang chủ</div>
                                        <div
                                            style={{
                                                padding: "24px",
                                                background: "#f8fafc",
                                                borderRadius: "8px",
                                                border: "1px solid #e2e8f0",
                                                display: "flex",
                                                justifyContent: "center",
                                            }}
                                        >
                                            <div
                                                style={{
                                                    padding: "14px 24px",
                                                    borderRadius: "8px",
                                                    border: "1px solid #e2e8f0",
                                                    background: "#ffffff",
                                                    boxShadow: "0 2px 8px rgba(15, 23, 42, 0.05)",
                                                    minWidth: "200px",
                                                    minHeight: "74px",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                }}
                                            >
                                                {previewLogo ? (
                                                    <Image
                                                        src={previewLogo}
                                                        alt={name || "Logo"}
                                                        width={180}
                                                        height={46}
                                                        unoptimized
                                                        style={{ maxHeight: "46px", width: "auto", objectFit: "contain" }}
                                                    />
                                                ) : (
                                                    <span style={{ color: "#94a3b8", fontSize: "0.82rem" }}>Chưa có logo</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="admin-label">2. Thẻ trên trang Danh mục Đối tác</div>
                                        <div className="admin-live-card" style={{ padding: "16px" }}>
                                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", marginBottom: "12px" }}>
                                                <div style={{ height: "40px", display: "flex", alignItems: "center" }}>
                                                    {previewLogo ? (
                                                        <Image
                                                            src={previewLogo}
                                                            alt={name || "Logo"}
                                                            width={140}
                                                            height={36}
                                                            unoptimized
                                                            style={{ maxHeight: "36px", width: "auto", objectFit: "contain" }}
                                                        />
                                                    ) : (
                                                        <span className="admin-badge badge-neutral">Logo</span>
                                                    )}
                                                </div>
                                                {industry && <span className="admin-badge badge-success">{industry}</span>}
                                            </div>
                                            <h4 className="admin-live-card-title">{name.trim() || "Tên đối tác doanh nghiệp"}</h4>
                                            <p className="admin-live-card-desc">
                                                {description.trim() || "Mô tả phạm vi kiểm định, quan trắc hoặc huấn luyện đã triển khai..."}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* RIGHT STICKY SIDEBAR: Logo Upload & Display Settings */}
                    <aside className="admin-workbench-aside">
                        <section className="admin-card admin-card-flush">
                            <div className="admin-card-header">
                                <h2 className="admin-card-title">
                                    <i className="ph ph-image"></i>
                                    <span>Logo Thương hiệu *</span>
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
                                        <i className="ph ph-images-square"></i> URL &amp; Kho SVG
                                    </button>
                                </div>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/png,image/webp,image/jpeg,image/gif,image/avif"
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
                                            {selectedFile ? selectedFile.name : "Kéo thả ảnh Logo hoặc nhấn chọn"}
                                        </div>
                                        <div style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "3px" }}>
                                            Khuyên dùng PNG/WebP nền trong suốt · Tối đa 5MB
                                        </div>
                                    </div>
                                ) : (
                                    <div>
                                        <input
                                            type="text"
                                            className="admin-input"
                                            value={logoUrlInput}
                                            onChange={(e) => handleSelectLogoUrl(e.target.value)}
                                            placeholder="/assets/partners/... hoặc https://..."
                                        />
                                        <div className="admin-helper-text">
                                            <span>Chọn nhanh từ kho 8 logo SVG chuẩn màu có sẵn:</span>
                                        </div>
                                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", marginTop: "8px" }}>
                                            {BUILTIN_PARTNER_LOGOS.map((item) => (
                                                <button
                                                    key={item.url}
                                                    type="button"
                                                    onClick={() => handleSelectLogoUrl(item.url)}
                                                    style={{
                                                        padding: "6px 8px",
                                                        borderRadius: "6px",
                                                        border: previewLogo === item.url ? "2px solid #059669" : "1px solid #e2e8f0",
                                                        background: "#ffffff",
                                                        cursor: "pointer",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        height: "42px",
                                                    }}
                                                    title={item.label}
                                                >
                                                    <Image
                                                        src={item.url}
                                                        alt={item.label}
                                                        width={110}
                                                        height={28}
                                                        unoptimized
                                                        style={{ maxHeight: "26px", width: "auto", objectFit: "contain" }}
                                                    />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </section>

                        <section className="admin-card admin-card-flush">
                            <div className="admin-card-header">
                                <h2 className="admin-card-title">
                                    <i className="ph ph-sliders-horizontal"></i>
                                    <span>Cài đặt Hiển thị</span>
                                </h2>
                            </div>
                            <div className="admin-card-body">
                                <div className="admin-form-group">
                                    <label className="admin-label">Thứ tự sắp xếp</label>
                                    <input
                                        type="number"
                                        className="admin-input"
                                        min={0}
                                        value={order}
                                        onChange={(e) => setOrder(e.target.value)}
                                    />
                                </div>

                                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                                    <label className="admin-checkbox-label">
                                        <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
                                        <span>Hiển thị công khai trong Danh mục Đối tác</span>
                                    </label>
                                    <label className="admin-checkbox-label">
                                        <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
                                        <span>Tiêu biểu (Chạy trên dải logo Trang chủ)</span>
                                    </label>
                                </div>
                            </div>
                        </section>

                        <section className="admin-card admin-card-flush">
                            <div className="admin-card-header">
                                <h2 className="admin-card-title">
                                    <i className="ph ph-checks"></i>
                                    <span>Kiểm tra hồ sơ</span>
                                </h2>
                                <span className="admin-badge badge-neutral">
                                    {completedChecks}/{checklist.length}
                                </span>
                            </div>
                            <div className="admin-card-body">
                                <div className="admin-checklist">
                                    {checklist.map((item) => (
                                        <div key={item.label} className={`admin-checklist-item ${item.done ? "is-done" : "is-pending"}`}>
                                            <i className={item.done ? "ph-fill ph-check-circle" : "ph ph-circle-dashed"}></i>
                                            <span>{item.label}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </section>
                    </aside>
                </div>
            </form>
        </div>
    );
}

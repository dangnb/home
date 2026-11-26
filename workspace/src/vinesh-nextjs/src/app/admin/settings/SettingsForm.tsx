"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import FormInput from "@/components/ui/FormInput";
import FormTextarea from "@/components/ui/FormTextarea";
import LanguageTabs from "@/components/ui/LanguageTabs";
import SubmitButton from "@/components/ui/SubmitButton";
import { uploadEditorImage } from "@/app/admin/actions";
import { toastSuccess, toastError } from "@/lib/swalTheme";

interface SettingsFormProps {
    settings: Record<string, string>;
    languages: string[];
    action: (payload: FormData) => Promise<void> | void;
}

type SettingsTab = "general" | "social" | "partners" | "content" | "testimonials";

const TABS: Array<{ id: SettingsTab; label: string; icon: string }> = [
    { id: "general", label: "Thương hiệu & Liên hệ", icon: "ph-buildings" },
    { id: "social", label: "Mạng xã hội & Bản đồ", icon: "ph-share-network" },
    { id: "partners", label: "Đối tác Tiêu biểu", icon: "ph-handshake" },
    { id: "content", label: "Nội dung & SEO", icon: "ph-translate" },
    { id: "testimonials", label: "Đánh giá Khách hàng", icon: "ph-quotes" },
];

export default function SettingsForm({ settings, languages, action }: SettingsFormProps) {
    const [activeTab, setActiveTab] = useState<SettingsTab>("general");
    const [activeLang, setActiveLang] = useState(languages[0] || "vi");
    const [testimonialLang, setTestimonialLang] = useState(languages[0] || "vi");

    const [mapIframe, setMapIframe] = useState(settings.mapIframe || "");
    const [partnerLogosText, setPartnerLogosText] = useState(settings.partnerLogos || "");
    const [newLogoUrl, setNewLogoUrl] = useState("");
    const [showRawLogos, setShowRawLogos] = useState(false);

    const [testimonials, setTestimonials] = useState<Record<string, string>[]>(() => {
        try {
            const parsed = settings.testimonialsData ? JSON.parse(settings.testimonialsData) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    });

    const [isUploading, setIsUploading] = useState(false);
    const [uploadingAvatarIdx, setUploadingAvatarIdx] = useState<number | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const partnerLogosList = useMemo(
        () =>
            partnerLogosText
                .split(/\r?\n/)
                .map((line) => line.trim())
                .filter(Boolean),
        [partnerLogosText]
    );

    const setPartnerLogosList = (nextList: string[]) => {
        setPartnerLogosText(nextList.join("\n"));
    };

    const handleAddPartnerUrl = () => {
        const trimmed = newLogoUrl.trim();
        if (!trimmed) return;
        if (!trimmed.startsWith("/") && !/^https?:\/\//i.test(trimmed)) {
            toastError("URL logo phải bắt đầu bằng /, http:// hoặc https://");
            return;
        }
        setPartnerLogosList([...partnerLogosList, trimmed]);
        setNewLogoUrl("");
        toastSuccess("Đã thêm logo vào danh sách (nhớ nhấn Lưu cấu hình).");
    };

    const handleMovePartner = (index: number, delta: -1 | 1) => {
        const target = index + delta;
        if (target < 0 || target >= partnerLogosList.length) return;
        const copy = [...partnerLogosList];
        const [item] = copy.splice(index, 1);
        copy.splice(target, 0, item);
        setPartnerLogosList(copy);
    };

    const handleRemovePartner = (index: number) => {
        setPartnerLogosList(partnerLogosList.filter((_, idx) => idx !== index));
    };

    const handleUpdateTestimonial = (index: number, key: string, value: string) => {
        setTestimonials((prev) =>
            prev.map((item, idx) => (idx === index ? { ...item, [key]: value } : item))
        );
    };

    const handleUploadLogos = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        setIsUploading(true);
        try {
            const files = Array.from(e.target.files);
            const urls: string[] = [];
            for (const file of files) {
                const fd = new FormData();
                fd.append("file", file);
                const res = await uploadEditorImage(fd);
                if (res.success && res.url) urls.push(res.url);
            }
            if (urls.length > 0) {
                setPartnerLogosList([...partnerLogosList, ...urls]);
                toastSuccess(`Đã tải lên ${urls.length} logo đối tác.`);
            } else {
                toastError("Không thể tải ảnh logo lên máy chủ.");
            }
        } catch (error) {
            toastError(error instanceof Error ? error.message : "Lỗi khi tải ảnh lên!");
        } finally {
            setIsUploading(false);
            if (e.target) e.target.value = "";
        }
    };

    const handleUploadAvatar = async (index: number, file: File) => {
        setUploadingAvatarIdx(index);
        try {
            const fd = new FormData();
            fd.append("file", file);
            const res = await uploadEditorImage(fd);
            if (res.success && res.url) {
                handleUpdateTestimonial(index, "avatar", res.url);
                toastSuccess("Đã tải ảnh đại diện thành công.");
            } else {
                toastError("Tải ảnh đại diện thất bại.");
            }
        } catch (err) {
            toastError(err instanceof Error ? err.message : "Lỗi tải ảnh đại diện.");
        } finally {
            setUploadingAvatarIdx(null);
        }
    };

    const handleSubmit = async (formData: FormData) => {
        try {
            await action(formData);
            toastSuccess("Đã lưu toàn bộ cấu hình website.");
        } catch (error) {
            toastError(error instanceof Error ? error.message : "Lỗi khi lưu cấu hình!");
        }
    };

    const isSafeMapPreview = /^https:\/\/(www\.)?google\.com\/maps\/embed/i.test(mapIframe.trim());

    return (
        <form action={handleSubmit}>
            {/* Top Executive Bar */}
            <div className="admin-workbench-header">
                <div className="admin-page-header-left">
                    <h1 className="admin-page-title">Cấu hình Website &amp; SEO</h1>
                    <p className="admin-page-subtitle">
                        Quản lý tập trung thông tin thương hiệu, mạng xã hội, logo đối tác, nội dung đa ngôn ngữ và đánh giá khách hàng.
                    </p>
                </div>
                <div className="admin-page-actions">
                    <SubmitButton className="admin-btn btn-primary" icon={<i className="ph ph-floppy-disk"></i>}>
                        Lưu toàn bộ Cấu hình
                    </SubmitButton>
                </div>
            </div>

            {/* Section Tabs */}
            <nav className="admin-settings-nav" role="tablist" aria-label="Nhóm cấu hình website">
                {TABS.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`admin-settings-tab ${activeTab === tab.id ? "is-active" : ""}`}
                    >
                        <i className={`ph ${tab.icon}`}></i>
                        <span>{tab.label}</span>
                        {tab.id === "partners" && (
                            <span className="admin-filter-count">{partnerLogosList.length}</span>
                        )}
                        {tab.id === "testimonials" && (
                            <span className="admin-filter-count">{testimonials.length}</span>
                        )}
                    </button>
                ))}
            </nav>

            <div className="admin-card">
                {/* 1. General & Contact */}
                <div style={{ display: activeTab === "general" ? "block" : "none" }}>
                    <h3 className="admin-form-section-title">
                        <i className="ph ph-buildings"></i> Thông tin Thương hiệu &amp; Đường dây nóng
                    </h3>
                    <div className="admin-form-grid-3">
                        <FormInput
                            label="Tên công ty / Thương hiệu *"
                            type="text"
                            name="siteName"
                            defaultValue={settings.siteName}
                            required
                            minLength={2}
                        />
                        <FormInput
                            label="Số điện thoại Hotline *"
                            type="tel"
                            name="phone"
                            defaultValue={settings.phone}
                            required
                        />
                        <FormInput
                            label="Email liên hệ chính thức"
                            type="email"
                            name="email"
                            defaultValue={settings.email}
                        />
                    </div>
                </div>

                {/* 2. Socials & Google Maps */}
                <div style={{ display: activeTab === "social" ? "block" : "none" }}>
                    <h3 className="admin-form-section-title">
                        <i className="ph ph-share-network"></i> Kênh Mạng xã hội &amp; Tích hợp Bản đồ
                    </h3>

                    <div className="admin-form-grid-2">
                        <FormInput
                            label="Facebook URL"
                            type="url"
                            name="facebook"
                            defaultValue={settings.facebook}
                            placeholder="https://facebook.com/..."
                        />
                        <FormInput
                            label="Zalo (Số điện thoại hoặc Link Zalo.me)"
                            type="text"
                            name="zalo"
                            defaultValue={settings.zalo}
                            placeholder="0984929693 hoặc https://zalo.me/..."
                        />
                        <FormInput
                            label="YouTube URL"
                            type="url"
                            name="youtube"
                            defaultValue={settings.youtube}
                            placeholder="https://youtube.com/..."
                        />
                        <FormInput
                            label="LinkedIn URL"
                            type="url"
                            name="linkedin"
                            defaultValue={settings.linkedin}
                            placeholder="https://linkedin.com/..."
                        />
                    </div>

                    <div className="admin-form-group" style={{ marginBottom: 0 }}>
                        <label className="admin-label">Mã nhúng Google Maps (Iframe src)</label>
                        <textarea
                            name="mapIframe"
                            className="admin-textarea"
                            rows={2}
                            value={mapIframe}
                            onChange={(e) => setMapIframe(e.target.value)}
                            placeholder="https://www.google.com/maps/embed?pb=..."
                        />
                        {isSafeMapPreview && (
                            <div className="admin-map-preview">
                                <iframe
                                    src={mapIframe.trim()}
                                    width="100%"
                                    height="100%"
                                    style={{ border: 0 }}
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    title="Xem trước Google Maps"
                                />
                            </div>
                        )}
                    </div>
                </div>

                {/* 3. Visual Partner Logos Manager */}
                <div style={{ display: activeTab === "partners" ? "block" : "none" }}>
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "12px",
                            flexWrap: "wrap",
                            padding: "14px 16px",
                            marginBottom: "18px",
                            borderRadius: "8px",
                            background: "#ecfdf5",
                            border: "1px solid #a7f3d0",
                        }}
                    >
                        <div style={{ fontSize: "0.86rem", color: "#065f46" }}>
                            <strong>Danh mục Đối tác chuyên biệt đã sẵn sàng:</strong> Quản lý đầy đủ tên doanh nghiệp, logo, ngành nghề, website và mô tả hợp tác tại phân hệ Đối tác.
                        </div>
                        <Link href="/admin/partners" className="admin-btn btn-primary btn-sm">
                            <i className="ph ph-handshake"></i> Mở Quản lý Đối tác
                        </Link>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "14px", flexWrap: "wrap" }}>
                        <h3 className="admin-form-section-title" style={{ margin: 0 }}>
                            <i className="ph ph-handshake"></i> Quản lý Logo Đối tác &amp; Khách hàng ({partnerLogosList.length})
                        </h3>
                        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                            <button
                                type="button"
                                onClick={() => setShowRawLogos((v) => !v)}
                                className="admin-btn btn-outline btn-sm"
                            >
                                <i className="ph ph-code"></i> {showRawLogos ? "Ẩn danh sách thô" : "Sửa danh sách URL"}
                            </button>
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isUploading}
                                className="admin-btn btn-primary btn-sm"
                            >
                                {isUploading ? (
                                    <>
                                        <i className="ph ph-spinner ph-spin"></i> Đang tải lên...
                                    </>
                                ) : (
                                    <>
                                        <i className="ph ph-upload-simple"></i> Tải logo từ máy
                                    </>
                                )}
                            </button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                multiple
                                accept="image/*"
                                style={{ display: "none" }}
                                onChange={handleUploadLogos}
                            />
                        </div>
                    </div>

                    {/* Add by URL */}
                    <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
                        <input
                            type="text"
                            className="admin-input"
                            value={newLogoUrl}
                            onChange={(e) => setNewLogoUrl(e.target.value)}
                            placeholder="Dán đường dẫn logo (/assets/partners/... hoặc https://...)"
                        />
                        <button type="button" onClick={handleAddPartnerUrl} className="admin-btn btn-secondary">
                            <i className="ph ph-plus"></i> Thêm URL
                        </button>
                    </div>

                    {partnerLogosList.length > 0 ? (
                        <div className="admin-partner-grid">
                            {partnerLogosList.map((url, idx) => (
                                <div key={`${url}-${idx}`} className="admin-partner-tile">
                                    <div className="admin-partner-img-box">
                                        <Image
                                            src={url}
                                            alt={`Partner ${idx + 1}`}
                                            width={120}
                                            height={42}
                                            unoptimized
                                            style={{ maxHeight: "42px", width: "auto", objectFit: "contain" }}
                                        />
                                    </div>
                                    <div className="admin-partner-tile-actions">
                                        <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 700 }}>
                                            #{idx + 1}
                                        </span>
                                        <div style={{ display: "flex", gap: "4px" }}>
                                            <button
                                                type="button"
                                                disabled={idx === 0}
                                                onClick={() => handleMovePartner(idx, -1)}
                                                className="admin-btn btn-outline"
                                                style={{ padding: "3px 6px", fontSize: "12px" }}
                                                title="Di chuyển lên trước"
                                            >
                                                <i className="ph ph-arrow-left"></i>
                                            </button>
                                            <button
                                                type="button"
                                                disabled={idx === partnerLogosList.length - 1}
                                                onClick={() => handleMovePartner(idx, 1)}
                                                className="admin-btn btn-outline"
                                                style={{ padding: "3px 6px", fontSize: "12px" }}
                                                title="Di chuyển ra sau"
                                            >
                                                <i className="ph ph-arrow-right"></i>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleRemovePartner(idx)}
                                                className="admin-btn btn-danger"
                                                style={{ padding: "3px 6px", fontSize: "12px" }}
                                                title="Xóa logo này"
                                            >
                                                <i className="ph ph-trash"></i>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="admin-empty-state" style={{ padding: "28px 16px" }}>
                            Chưa có logo đối tác nào. Tải ảnh lên hoặc dán đường dẫn logo để thêm mới.
                        </div>
                    )}

                    {/* Always mounted hidden or editable textarea for form submission */}
                    <textarea
                        name="partnerLogos"
                        className="admin-textarea"
                        rows={5}
                        value={partnerLogosText}
                        onChange={(e) => setPartnerLogosText(e.target.value)}
                        style={{ display: showRawLogos ? "block" : "none" }}
                        placeholder={"/assets/partners/logo-1.svg\nhttps://example.com/logo2.png"}
                    />
                </div>

                {/* 4. Multilingual Content (Hero, About, Footer) */}
                <div style={{ display: activeTab === "content" ? "block" : "none" }}>
                    <h3 className="admin-form-section-title" style={{ marginBottom: 0 }}>
                        <i className="ph ph-translate"></i> Nội dung Trang chủ, SEO &amp; Chân trang (Đa ngôn ngữ)
                    </h3>

                    <LanguageTabs languages={languages} activeLang={activeLang} onTabChange={setActiveLang} />

                    {languages.map((lang) => {
                        const isVi = lang === "vi";
                        const langUpper = lang.toUpperCase();
                        const s = (key: string) => settings[isVi ? key : `${key}_${lang}`] || "";
                        const n = (key: string) => (isVi ? key : `${key}_${lang}`);

                        return (
                            <div key={lang} style={{ display: activeLang === lang ? "block" : "none" }}>
                                <div className="admin-form-grid-2">
                                    <FormInput
                                        label={`Tiêu đề SEO / Hero mặc định (${langUpper})`}
                                        type="text"
                                        name={n("heroTitle")}
                                        defaultValue={s("heroTitle")}
                                    />
                                    <FormInput
                                        label={`Tiêu đề phần Giới thiệu (${langUpper})`}
                                        type="text"
                                        name={n("aboutTitle")}
                                        defaultValue={s("aboutTitle")}
                                    />
                                </div>

                                <FormTextarea
                                    label={`Mô tả SEO Trang chủ (${langUpper})`}
                                    name={n("heroDesc")}
                                    defaultValue={s("heroDesc")}
                                    rows={2}
                                />

                                <FormInput
                                    label={`Thông điệp nổi bật Giới thiệu (${langUpper})`}
                                    type="text"
                                    name={n("aboutSubtitle")}
                                    defaultValue={s("aboutSubtitle")}
                                />

                                <div className="admin-form-grid-2">
                                    <FormTextarea
                                        label={`Đoạn giới thiệu 1 (${langUpper})`}
                                        name={n("aboutDesc1")}
                                        defaultValue={s("aboutDesc1")}
                                        rows={3}
                                    />
                                    <FormTextarea
                                        label={`Đoạn giới thiệu 2 (${langUpper})`}
                                        name={n("aboutDesc2")}
                                        defaultValue={s("aboutDesc2")}
                                        rows={3}
                                    />
                                </div>

                                <div className="admin-form-grid-2">
                                    <FormInput
                                        label={`Địa chỉ trụ sở (${langUpper})`}
                                        type="text"
                                        name={n("address")}
                                        defaultValue={s("address")}
                                    />
                                    <FormInput
                                        label={`Mô tả ngắn Chân trang (${langUpper})`}
                                        type="text"
                                        name={n("footerDesc")}
                                        defaultValue={s("footerDesc")}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* 5. Testimonials (with own Language Tabs + Avatar Upload) */}
                <div style={{ display: activeTab === "testimonials" ? "block" : "none" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                        <h3 className="admin-form-section-title" style={{ margin: 0 }}>
                            <i className="ph ph-quotes"></i> Đánh giá từ Khách hàng ({testimonials.length})
                        </h3>
                        <button
                            type="button"
                            className="admin-btn btn-primary btn-sm"
                            onClick={() =>
                                setTestimonials((prev) => [
                                    ...prev,
                                    { name: "", avatar: "", role_vi: "", role_en: "", content_vi: "", content_en: "" },
                                ])
                            }
                        >
                            <i className="ph ph-plus"></i> Thêm đánh giá
                        </button>
                    </div>

                    <LanguageTabs
                        languages={languages}
                        activeLang={testimonialLang}
                        onTabChange={setTestimonialLang}
                    />

                    <input type="hidden" name="testimonialsData" value={JSON.stringify(testimonials)} />

                    {testimonials.map((t, index) => (
                        <div key={index} className="admin-testimonial-item">
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                    {t.avatar ? (
                                        <Image
                                            src={t.avatar}
                                            alt={t.name || "Avatar"}
                                            width={36}
                                            height={36}
                                            unoptimized
                                            style={{ width: "36px", height: "36px", borderRadius: "50%", objectFit: "cover", border: "1px solid #cbd5e1" }}
                                        />
                                    ) : (
                                        <span className="admin-user-avatar" style={{ borderRadius: "50%" }}>
                                            {(t.name || `#${index + 1}`).slice(0, 2).toUpperCase()}
                                        </span>
                                    )}
                                    <span className="admin-badge badge-navy">Đánh giá #{index + 1}</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setTestimonials((prev) => prev.filter((_, idx) => idx !== index))}
                                    className="admin-btn btn-danger btn-sm"
                                >
                                    <i className="ph ph-trash"></i> Xóa
                                </button>
                            </div>

                            <div className="admin-form-grid-2">
                                <div className="admin-form-group">
                                    <label className="admin-label">Tên khách hàng / Đại diện</label>
                                    <input
                                        className="admin-input"
                                        value={t.name || ""}
                                        onChange={(e) => handleUpdateTestimonial(index, "name", e.target.value)}
                                        placeholder="Nguyễn Văn A"
                                    />
                                </div>
                                <div className="admin-form-group">
                                    <label className="admin-label">Ảnh đại diện (URL hoặc tải lên)</label>
                                    <div style={{ display: "flex", gap: "8px" }}>
                                        <input
                                            className="admin-input"
                                            value={t.avatar || ""}
                                            onChange={(e) => handleUpdateTestimonial(index, "avatar", e.target.value)}
                                            placeholder="https://..."
                                        />
                                        <label
                                            className="admin-btn btn-secondary btn-sm"
                                            style={{ cursor: "pointer", flexShrink: 0 }}
                                        >
                                            <i className={uploadingAvatarIdx === index ? "ph ph-spinner ph-spin" : "ph ph-upload-simple"}></i>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                style={{ display: "none" }}
                                                onChange={(e) => {
                                                    const f = e.target.files?.[0];
                                                    if (f) handleUploadAvatar(index, f);
                                                    e.target.value = "";
                                                }}
                                            />
                                        </label>
                                    </div>
                                </div>
                            </div>

                            {languages.map((lang) => (
                                <div key={lang} style={{ display: testimonialLang === lang ? "block" : "none" }}>
                                    <div className="admin-form-group">
                                        <label className="admin-label">Chức vụ &amp; Doanh nghiệp ({lang.toUpperCase()})</label>
                                        <input
                                            className="admin-input"
                                            value={t[`role_${lang}`] || ""}
                                            onChange={(e) => handleUpdateTestimonial(index, `role_${lang}`, e.target.value)}
                                        />
                                    </div>
                                    <div className="admin-form-group" style={{ marginBottom: 0 }}>
                                        <label className="admin-label">Nội dung đánh giá ({lang.toUpperCase()})</label>
                                        <textarea
                                            className="admin-textarea"
                                            rows={2}
                                            value={t[`content_${lang}`] || ""}
                                            onChange={(e) => handleUpdateTestimonial(index, `content_${lang}`, e.target.value)}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ))}

                    {testimonials.length === 0 && (
                        <div className="admin-empty-state" style={{ padding: "28px 16px" }}>
                            Chưa có đánh giá nào. Nhấn &ldquo;Thêm đánh giá&rdquo; để tạo phản hồi khách hàng.
                        </div>
                    )}
                </div>

                <div className="admin-form-footer" style={{ justifyContent: "flex-end" }}>
                    <SubmitButton className="admin-btn btn-primary" icon={<i className="ph ph-floppy-disk"></i>}>
                        Lưu toàn bộ Cấu hình
                    </SubmitButton>
                </div>
            </div>
        </form>
    );
}

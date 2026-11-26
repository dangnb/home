"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Course } from "@prisma/client";
import { saveCourse } from "../actions";
import RichTextEditor from "@/components/ui/RichTextEditor";
import { sanitizeHtml, stripHtml } from "@/lib/utils";
import { confirmAction, toastError, toastSuccess } from "@/lib/swalTheme";

interface CourseFormProps {
    course?: Course | null;
    languages: string[];
    translations?: Record<string, Record<string, string>>;
    defaultOrder?: number;
}

const PRESET_COURSE_IMAGES = [
    { label: "Đào tạo an toàn", url: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=800&auto=format&fit=crop" },
    { label: "Kiểm định kỹ thuật", url: "/assets/service1.png" },
    { label: "Thiết bị công nghiệp", url: "/assets/service2.png" },
    { label: "Nhà máy sản xuất", url: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=800&auto=format&fit=crop" },
];

const ALLOWED_IMAGE_MIME = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/avif",
]);

function generateSlug(value: string): string {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "d")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function buildCourseTemplate(lang: string): string {
    if (lang === "vi") {
        return [
            "<h2>1. Đối tượng tham gia khóa học</h2>",
            "<ul><li>Cán bộ quản lý an toàn, kỹ sư vận hành và người lao động làm công việc yêu cầu nghiêm ngặt về ATVSLĐ.</li><li>Doanh nghiệp cần đào tạo định kỳ hoặc đào tạo lần đầu để đáp ứng quy định pháp luật.</li></ul>",
            "<h2>2. Nội dung chương trình huấn luyện</h2>",
            "<ol><li><strong>Hệ thống pháp luật &amp; quy chuẩn:</strong> Cập nhật Nghị định 44/2016/NĐ-CP và các quy chuẩn QCVN liên quan.</li><li><strong>Nhận diện mối nguy &amp; kiểm soát rủi ro:</strong> Phân tích tình huống thực tế tại nhà máy, phân xưởng.</li><li><strong>Thực hành xử lý sự cố &amp; sát hạch:</strong> Hướng dẫn trực quan và kiểm tra đánh giá cuối khóa.</li></ol>",
            "<h2>3. Quyền lợi &amp; Chứng nhận sau khóa học</h2>",
            "<p>Học viên đạt yêu cầu được cấp Thẻ An toàn / Chứng nhận hoàn thành khóa huấn luyện hợp lệ trên toàn quốc kèm tài liệu thực hành đầy đủ.</p>",
        ].join("");
    }
    return [
        "<h2>1. Target Audience</h2>",
        "<ul><li>HSE officers, plant engineers, and operators working with hazardous machinery or processes.</li><li>Enterprises seeking periodic statutory training and compliance certification.</li></ul>",
        "<h2>2. Training Curriculum</h2>",
        "<ol><li><strong>Legal Framework &amp; Standards:</strong> Key national occupational safety decrees and QCVN standards.</li><li><strong>Hazard Identification &amp; Risk Control:</strong> Practical factory-floor case studies.</li><li><strong>Hands-on Drills &amp; Assessment:</strong> Live emergency response practice and final exam.</li></ol>",
        "<h2>3. Certification &amp; Benefits</h2>",
        "<p>Graduates receive legally recognized safety certification valid nationwide along with practical training manuals.</p>",
    ].join("");
}

function formatPriceVnd(priceStr: string): string {
    const num = Number(priceStr);
    if (!num || num <= 0 || Number.isNaN(num)) return "Liên hệ";
    return `${new Intl.NumberFormat("vi-VN").format(num)} đ`;
}

export default function CourseForm({
    course,
    languages,
    translations = {},
    defaultOrder = 1,
}: CourseFormProps) {
    const router = useRouter();
    const [activeLang, setActiveLang] = useState(languages[0] || "vi");

    const [slug, setSlug] = useState(course?.slug || "");
    const [slugTouched, setSlugTouched] = useState(Boolean(course?.slug));
    const [format, setFormat] = useState(course?.format || "OFFLINE");
    const [price, setPrice] = useState(String(course?.price ?? 0));
    const [duration, setDuration] = useState(course?.duration || "");
    const [order, setOrder] = useState(String(course?.order ?? defaultOrder));
    const [isActive, setIsActive] = useState(course ? course.isActive : true);
    const [isFeatured, setIsFeatured] = useState(course ? course.isFeatured : false);

    const [titles, setTitles] = useState<Record<string, string>>(() =>
        Object.fromEntries(
            languages.map((lang) => [
                lang,
                lang === "vi"
                    ? course?.title || translations.vi?.title || ""
                    : translations[lang]?.title || "",
            ])
        )
    );
    const [summaries, setSummaries] = useState<Record<string, string>>(() =>
        Object.fromEntries(
            languages.map((lang) => [
                lang,
                lang === "vi"
                    ? course?.summary || translations.vi?.summary || ""
                    : translations[lang]?.summary || "",
            ])
        )
    );
    const [schedules, setSchedules] = useState<Record<string, string>>(() =>
        Object.fromEntries(
            languages.map((lang) => [
                lang,
                lang === "vi"
                    ? course?.schedule || translations.vi?.schedule || ""
                    : translations[lang]?.schedule || "",
            ])
        )
    );
    const [certificates, setCertificates] = useState<Record<string, string>>(() =>
        Object.fromEntries(
            languages.map((lang) => [
                lang,
                lang === "vi"
                    ? course?.certificate || translations.vi?.certificate || ""
                    : translations[lang]?.certificate || "",
            ])
        )
    );
    const [contents, setContents] = useState<Record<string, string>>(() =>
        Object.fromEntries(
            languages.map((lang) => [
                lang,
                lang === "vi"
                    ? course?.content || translations.vi?.content || ""
                    : translations[lang]?.content || "",
            ])
        )
    );

    const [mediaTab, setMediaTab] = useState<"upload" | "url">("upload");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [imageUrlInput, setImageUrlInput] = useState(course?.imageUrl || "");
    const [previewImage, setPreviewImage] = useState<string | null>(course?.imageUrl || null);
    const [isDragging, setIsDragging] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [previewOpen, setPreviewOpen] = useState(false);

    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const objectUrlRef = useRef<string | null>(null);

    useEffect(() => {
        return () => {
            if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
        };
    }, []);

    useEffect(() => {
        if (!previewOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setPreviewOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [previewOpen]);

    const applyFile = (file: File) => {
        if (!ALLOWED_IMAGE_MIME.has(file.type)) {
            toastError("Định dạng ảnh không hợp lệ (JPEG, PNG, WebP, GIF, AVIF).");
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

    const handleInsertTemplate = async () => {
        const cur = contents[activeLang] || "";
        const hasText = stripHtml(cur).length > 0;
        if (hasText) {
            const res = await confirmAction(
                "Chèn đề cương mẫu WebCare?",
                "Đề cương khóa học chuẩn sẽ được nối thêm vào cuối nội dung hiện tại.",
                "Chèn mẫu"
            );
            if (!res.isConfirmed) return;
        }
        const tpl = buildCourseTemplate(activeLang);
        setContents((prev) => ({
            ...prev,
            [activeLang]: hasText ? `${prev[activeLang]}${tpl}` : tpl,
        }));
        toastSuccess("Đã chèn đề cương khóa học chuẩn WebCare.");
    };

    const activeTitle = titles[activeLang] || "";
    const activeSummary = summaries[activeLang] || "";
    const activeContent = contents[activeLang] || "";
    const activeWordCount = useMemo(() => {
        const p = stripHtml(activeContent);
        return p ? p.split(/\s+/).filter(Boolean).length : 0;
    }, [activeContent]);

    const viTitle = (titles.vi || "").trim();
    const checklist = [
        { label: "Tên khóa học Tiếng Việt", done: viTitle.length >= 6 },
        { label: "Slug URL chuẩn (không dấu)", done: /^[a-z0-9-]+$/.test(slug.trim()) },
        { label: "Ảnh đại diện khóa học", done: Boolean(selectedFile || previewImage) },
        { label: "Tóm tắt ngắn & Đề cương chi tiết", done: stripHtml(contents.vi || "").length >= 40 },
        { label: "Thông tin thời lượng & chứng nhận", done: Boolean(duration.trim() || (certificates.vi || "").trim()) },
    ];
    const completedChecks = checklist.filter((c) => c.done).length;

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (submitting) return;

        if (!viTitle) {
            setActiveLang("vi");
            toastError("Vui lòng nhập Tên khóa học (VI)!");
            return;
        }

        const slugVal = slug.trim().toLowerCase();
        if (!slugVal || !/^[a-z0-9-]+$/.test(slugVal)) {
            toastError("Đường dẫn (Slug) chỉ được chứa chữ thường, số và dấu gạch ngang.");
            return;
        }

        setSubmitting(true);
        try {
            const fd = new FormData();
            fd.set("slug", slugVal);
            fd.set("format", format);
            fd.set("price", price.trim() || "0");
            fd.set("duration", duration.trim());
            fd.set("order", String(Math.max(0, parseInt(order, 10) || 0)));
            fd.set("isActive", isActive ? "true" : "false");
            fd.set("isFeatured", isFeatured ? "true" : "false");

            fd.set("title", viTitle);
            fd.set("summary", (summaries.vi || "").trim());
            fd.set("schedule", (schedules.vi || "").trim());
            fd.set("certificate", (certificates.vi || "").trim());
            fd.set("content", contents.vi || "");

            languages.forEach((lang) => {
                if (lang === "vi") return;
                fd.set(`title_${lang}`, (titles[lang] || "").trim());
                fd.set(`summary_${lang}`, (summaries[lang] || "").trim());
                fd.set(`schedule_${lang}`, (schedules[lang] || "").trim());
                fd.set(`certificate_${lang}`, (certificates[lang] || "").trim());
                fd.set(`content_${lang}`, contents[lang] || "");
            });

            if (selectedFile) {
                fd.set("imageFile", selectedFile);
            } else if (imageUrlInput.trim()) {
                fd.set("existingImageUrl", imageUrlInput.trim());
            } else if (course?.imageUrl) {
                fd.set("existingImageUrl", course.imageUrl);
            }

            const res = await saveCourse(course?.id, fd);
            if (res?.success) {
                toastSuccess(course ? "Đã cập nhật khóa học." : "Đã tạo khóa học mới.");
                router.push("/admin/courses");
                router.refresh();
            }
        } catch (err) {
            toastError(err instanceof Error ? err.message : "Lỗi lưu khóa học!");
        } finally {
            setSubmitting(false);
        }
    };

    const formatBadgeLabel =
        format === "ONLINE" ? "Trực tuyến (Online)" : format === "HYBRID" ? "Kết hợp (Hybrid)" : "Trực tiếp (Offline)";

    return (
        <div className="admin-workbench-container">
            <form onSubmit={handleSubmit} noValidate>
                <div className="admin-workbench-header">
                    <div className="admin-page-header-left">
                        <Link href="/admin/courses" className="admin-back-link">
                            <i className="ph ph-arrow-left"></i> Quay lại danh sách khóa học
                        </Link>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                            <h1 className="admin-page-title">
                                {course ? "Chỉnh sửa Khóa học" : "Thêm Khóa học mới"}
                            </h1>
                            <span
                                className={`admin-badge ${
                                    completedChecks === checklist.length ? "badge-success" : "badge-warning"
                                }`}
                            >
                                {completedChecks}/{checklist.length} tiêu chí đạt chuẩn
                            </span>
                        </div>
                    </div>

                    <div className="admin-page-actions">
                        <button
                            type="button"
                            className="admin-btn btn-outline"
                            onClick={() => setPreviewOpen(true)}
                            disabled={submitting}
                        >
                            <i className="ph ph-eye"></i> Xem trước
                        </button>
                        <button type="submit" className="admin-btn btn-primary" disabled={submitting}>
                            {submitting ? (
                                <>
                                    <i className="ph ph-spinner ph-spin"></i> Đang lưu...
                                </>
                            ) : (
                                <>
                                    <i className="ph ph-floppy-disk"></i>{" "}
                                    {course ? "Lưu thay đổi" : "Xuất bản Khóa học"}
                                </>
                            )}
                        </button>
                    </div>
                </div>

                <div className="admin-workbench-grid">
                    {/* LEFT: Multilingual Content & Syllabus */}
                    <div className="admin-workbench-main">
                        <section className="admin-card admin-card-flush">
                            <div className="admin-editor-langbar">
                                <div className="admin-lang-pill-group">
                                    {languages.map((lang) => {
                                        const hasT = (titles[lang] || "").trim().length > 0;
                                        const hasC = stripHtml(contents[lang] || "").length > 0;
                                        const dotCls = hasT && hasC ? "is-ready" : hasT || hasC ? "is-partial" : "";
                                        return (
                                            <button
                                                key={lang}
                                                type="button"
                                                onClick={() => setActiveLang(lang)}
                                                className={`admin-lang-pill ${activeLang === lang ? "is-active" : ""}`}
                                            >
                                                <span className={`admin-lang-dot ${dotCls}`} />
                                                <span>{lang === "vi" ? "Tiếng Việt" : lang === "en" ? "English" : lang.toUpperCase()}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                                <div className="admin-editor-stats">
                                    <span>
                                        <i className="ph ph-text-aa"></i> {activeWordCount} từ
                                    </span>
                                </div>
                            </div>

                            <div className="admin-card-body">
                                {languages.map((lang) => {
                                    const isVi = lang === "vi";
                                    const isVisible = activeLang === lang;
                                    const upper = lang.toUpperCase();

                                    return (
                                        <div key={lang} style={{ display: isVisible ? "block" : "none" }}>
                                            <div className="admin-form-group">
                                                <label className="admin-label">
                                                    Tên Khóa học ({upper}){isVi ? " *" : ""}
                                                </label>
                                                <input
                                                    type="text"
                                                    className="admin-headline-input"
                                                    value={titles[lang] || ""}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setTitles((prev) => ({ ...prev, [lang]: val }));
                                                        if (isVi && !course && !slugTouched) {
                                                            setSlug(generateSlug(val));
                                                        }
                                                    }}
                                                    placeholder={
                                                        isVi
                                                            ? "VD: Huấn luyện An toàn vệ sinh lao động Nhóm 3"
                                                            : `Course title (${upper})`
                                                    }
                                                />
                                            </div>

                                            <div className="admin-form-group">
                                                <label className="admin-label">Tóm tắt ngắn ({upper})</label>
                                                <textarea
                                                    className="admin-textarea"
                                                    rows={3}
                                                    value={summaries[lang] || ""}
                                                    onChange={(e) =>
                                                        setSummaries((prev) => ({ ...prev, [lang]: e.target.value }))
                                                    }
                                                    placeholder="Mô tả ngắn gọn mục tiêu & đối tượng khóa học (hiển thị trên thẻ khóa học)..."
                                                />
                                            </div>

                                            <div className="admin-form-grid-2">
                                                <div className="admin-form-group">
                                                    <label className="admin-label">Lịch khai giảng / Lịch học ({upper})</label>
                                                    <input
                                                        type="text"
                                                        className="admin-input"
                                                        value={schedules[lang] || ""}
                                                        onChange={(e) =>
                                                            setSchedules((prev) => ({ ...prev, [lang]: e.target.value }))
                                                        }
                                                        placeholder="VD: Khai giảng hàng tuần / Đào tạo tại doanh nghiệp"
                                                    />
                                                </div>

                                                <div className="admin-form-group">
                                                    <label className="admin-label">Chứng nhận / Bằng cấp ({upper})</label>
                                                    <input
                                                        type="text"
                                                        className="admin-input"
                                                        value={certificates[lang] || ""}
                                                        onChange={(e) =>
                                                            setCertificates((prev) => ({ ...prev, [lang]: e.target.value }))
                                                        }
                                                        placeholder="VD: Thẻ An toàn theo Nghị định 44/2016/NĐ-CP"
                                                    />
                                                </div>
                                            </div>

                                            <div className="admin-editor-tools">
                                                <label className="admin-label" style={{ margin: 0 }}>
                                                    Nội dung chi tiết &amp; Đề cương khóa học ({upper})
                                                </label>
                                                <button
                                                    type="button"
                                                    onClick={handleInsertTemplate}
                                                    className="admin-btn btn-outline btn-sm"
                                                >
                                                    <i className="ph ph-magic-wand"></i> Chèn đề cương mẫu WebCare
                                                </button>
                                            </div>

                                            <RichTextEditor
                                                value={contents[lang] || ""}
                                                onChange={(val) =>
                                                    setContents((prev) => ({ ...prev, [lang]: val }))
                                                }
                                                placeholder="Nhập chi tiết đề cương chương trình, đối tượng tham gia và quyền lợi học viên..."
                                                minHeight="320px"
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        {/* Live Course Card + SERP Preview */}
                        <section className="admin-card admin-card-flush">
                            <div className="admin-card-header">
                                <h2 className="admin-card-title">
                                    <i className="ph ph-browsers"></i>
                                    <span>Xem trước Thẻ Khóa học &amp; SEO ({activeLang.toUpperCase()})</span>
                                </h2>
                            </div>
                            <div className="admin-card-body">
                                <div className="admin-form-grid-2" style={{ alignItems: "start" }}>
                                    <div className="admin-live-card">
                                        <div className="admin-live-card-img">
                                            {previewImage ? (
                                                <Image src={previewImage} alt={activeTitle || "Course"} fill unoptimized style={{ objectFit: "cover" }} />
                                            ) : (
                                                <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8", fontSize: "0.82rem" }}>
                                                    Chưa có ảnh khóa học
                                                </div>
                                            )}
                                            <span className="admin-live-card-tag">{formatBadgeLabel}</span>
                                        </div>
                                        <div className="admin-live-card-body">
                                            <h4 className="admin-live-card-title">
                                                {activeTitle.trim() || "Tên khóa học sẽ hiển thị tại đây"}
                                            </h4>
                                            <p className="admin-live-card-desc">
                                                {activeSummary.trim() || stripHtml(activeContent).slice(0, 110) || "Mô tả ngắn khóa học..."}
                                            </p>
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "10px", paddingTop: "8px", borderTop: "1px solid #f1f5f9", fontSize: "0.82rem" }}>
                                                <strong style={{ color: "#059669" }}>{formatPriceVnd(price)}</strong>
                                                <span style={{ color: "#64748b" }}>{duration || "Thời lượng linh hoạt"}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="admin-serp-box">
                                            <div className="admin-serp-url">
                                                webcare.vn › {activeLang} › khoa-hoc › {slug || "duong-dan-khoa-hoc"}
                                            </div>
                                            <h4 className="admin-serp-title">
                                                {(activeTitle.trim() || "Tên khóa học") + " | WebCare"}
                                            </h4>
                                            <p className="admin-serp-desc">
                                                {(activeSummary.trim() || stripHtml(activeContent)).slice(0, 160) ||
                                                    "Chương trình đào tạo chuyên sâu, cấp chứng nhận theo quy chuẩn quốc gia."}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* RIGHT STICKY SIDEBAR */}
                    <aside className="admin-workbench-aside">
                        <section className="admin-card admin-card-flush">
                            <div className="admin-card-header">
                                <h2 className="admin-card-title">
                                    <i className="ph ph-sliders-horizontal"></i>
                                    <span>Thông số Khóa học</span>
                                </h2>
                            </div>
                            <div className="admin-card-body">
                                <div className="admin-form-group">
                                    <label className="admin-label">Đường dẫn tĩnh (Slug URL) *</label>
                                    <input
                                        type="text"
                                        className="admin-input"
                                        value={slug}
                                        onChange={(e) => {
                                            const v = e.target.value.toLowerCase();
                                            setSlug(v);
                                            setSlugTouched(v.trim() !== "");
                                        }}
                                        placeholder="huan-luyen-atvsld-nhom-3"
                                    />
                                </div>

                                <div className="admin-form-group">
                                    <label className="admin-label">Hình thức đào tạo</label>
                                    <select className="admin-input" value={format} onChange={(e) => setFormat(e.target.value)}>
                                        <option value="OFFLINE">Trực tiếp (OFFLINE)</option>
                                        <option value="ONLINE">Trực tuyến (ONLINE)</option>
                                        <option value="HYBRID">Kết hợp (HYBRID)</option>
                                    </select>
                                </div>

                                <div className="admin-form-grid-2">
                                    <div className="admin-form-group">
                                        <label className="admin-label">Học phí (VNĐ)</label>
                                        <input
                                            type="number"
                                            className="admin-input"
                                            min={0}
                                            step={1000}
                                            value={price}
                                            onChange={(e) => setPrice(e.target.value)}
                                        />
                                        <div className="admin-helper-text">
                                            <strong style={{ color: "#059669" }}>{formatPriceVnd(price)}</strong>
                                        </div>
                                    </div>

                                    <div className="admin-form-group">
                                        <label className="admin-label">Thứ tự</label>
                                        <input
                                            type="number"
                                            className="admin-input"
                                            min={0}
                                            value={order}
                                            onChange={(e) => setOrder(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="admin-form-group">
                                    <label className="admin-label">Thời lượng đào tạo</label>
                                    <input
                                        type="text"
                                        className="admin-input"
                                        value={duration}
                                        onChange={(e) => setDuration(e.target.value)}
                                        placeholder="VD: 16 giờ / 2 ngày"
                                    />
                                </div>

                                <div style={{ display: "flex", flexDirection: "column", gap: "10px", paddingTop: "6px" }}>
                                    <label className="admin-checkbox-label">
                                        <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
                                        <span>Hoạt động (Hiển thị trên website)</span>
                                    </label>
                                    <label className="admin-checkbox-label">
                                        <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
                                        <span>Khóa học Nổi bật (Trang chủ)</span>
                                    </label>
                                </div>
                            </div>
                        </section>

                        <section className="admin-card admin-card-flush">
                            <div className="admin-card-header">
                                <h2 className="admin-card-title">
                                    <i className="ph ph-image"></i>
                                    <span>Ảnh đại diện Khóa học</span>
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
                                        <Image src={previewImage} alt="Preview" fill unoptimized style={{ objectFit: "cover" }} />
                                    </div>
                                )}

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
                                            {selectedFile ? selectedFile.name : "Kéo thả ảnh hoặc nhấn để chọn"}
                                        </div>
                                        <div style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "3px" }}>
                                            JPEG, PNG, WebP, AVIF · Tối đa 5MB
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
                                        <div className="admin-preset-grid">
                                            {PRESET_COURSE_IMAGES.map((p) => (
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

            {previewOpen && (
                <div className="admin-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setPreviewOpen(false)}>
                    <div className="admin-modal-dialog" onClick={(e) => e.stopPropagation()}>
                        <div className="admin-modal-header">
                            <span className="admin-badge badge-success">
                                <i className="ph ph-eye"></i> Xem trước Khóa học ({activeLang.toUpperCase()})
                            </span>
                            <button type="button" className="admin-btn btn-outline admin-icon-btn" onClick={() => setPreviewOpen(false)}>
                                <i className="ph ph-x"></i>
                            </button>
                        </div>
                        <div className="admin-modal-body">
                            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "10px" }}>
                                <span className="admin-badge badge-navy">{formatBadgeLabel}</span>
                                <span className="admin-badge badge-success">{formatPriceVnd(price)}</span>
                                {duration && <span className="admin-badge badge-neutral">{duration}</span>}
                            </div>
                            <h1 style={{ margin: "0 0 12px", fontFamily: "var(--font-display, 'Plus Jakarta Sans', sans-serif)", fontSize: "1.6rem", color: "#0f172a" }}>
                                {activeTitle.trim() || "(Chưa nhập tên khóa học)"}
                            </h1>
                            {activeSummary && <p style={{ fontWeight: 500, color: "#475569", marginBottom: "16px" }}>{activeSummary}</p>}
                            {previewImage && (
                                <div style={{ position: "relative", aspectRatio: "16 / 9", borderRadius: "8px", overflow: "hidden", marginBottom: "20px" }}>
                                    <Image src={previewImage} alt={activeTitle || "Course"} fill unoptimized style={{ objectFit: "cover" }} />
                                </div>
                            )}
                            <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(activeContent) }} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

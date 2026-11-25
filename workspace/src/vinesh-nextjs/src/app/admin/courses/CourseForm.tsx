"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Course } from "@prisma/client";
import { saveCourse } from "../actions";
import FormInput from "@/components/ui/FormInput";
import FormTextarea from "@/components/ui/FormTextarea";
import LanguageTabs from "@/components/ui/LanguageTabs";
import RichTextEditor from "@/components/ui/RichTextEditor";
import SubmitButton from "@/components/ui/SubmitButton";
import { toastError, toastSuccess } from "@/lib/swalTheme";

interface CourseFormProps {
    course?: Course | null;
    languages: string[];
    translations?: Record<string, Record<string, string>>;
}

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

export default function CourseForm({ course, languages, translations = {} }: CourseFormProps) {
    const [activeLang, setActiveLang] = useState(languages[0] || "vi");
    const [slug, setSlug] = useState(course?.slug || "");
    const [slugTouched, setSlugTouched] = useState(Boolean(course?.slug));
    const [previewImage, setPreviewImage] = useState<string | null>(course?.imageUrl || null);
    const objectUrlRef = useRef<string | null>(null);

    const [contentByLang, setContentByLang] = useState<Record<string, string>>(() => {
        const initial: Record<string, string> = {};
        languages.forEach((lang) => {
            if (lang === "vi") {
                initial[lang] = course?.content || translations.vi?.content || "";
            } else {
                initial[lang] = translations[lang]?.content || "";
            }
        });
        return initial;
    });

    const router = useRouter();

    useEffect(() => {
        return () => {
            if (objectUrlRef.current) {
                URL.revokeObjectURL(objectUrlRef.current);
            }
        };
    }, []);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (objectUrlRef.current) {
            URL.revokeObjectURL(objectUrlRef.current);
        }
        const nextUrl = URL.createObjectURL(file);
        objectUrlRef.current = nextUrl;
        setPreviewImage(nextUrl);
    };

    const handleSubmit = async (formData: FormData) => {
        const titleVi = ((formData.get("title") as string | null) ?? "").trim();
        if (!titleVi) {
            setActiveLang("vi");
            toastError("Vui lòng nhập Tên khóa học (VI)!");
            return;
        }

        const slugVal = ((formData.get("slug") as string | null) ?? "").trim().toLowerCase();
        if (!slugVal || !/^[a-z0-9-]+$/.test(slugVal)) {
            toastError("Đường dẫn (Slug) chỉ được chứa chữ thường, số và dấu gạch ngang.");
            return;
        }

        try {
            const res = await saveCourse(course?.id, formData);
            if (res?.success) {
                toastSuccess(course ? "Cập nhật khóa học thành công!" : "Tạo khóa học mới thành công!");
                router.push("/admin/courses");
                router.refresh();
            }
        } catch (e) {
            toastError(e instanceof Error ? e.message : "Lỗi lưu khóa học!");
        }
    };

    return (
        <div className="admin-card">
            <form action={handleSubmit}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px" }}>
                    <div className="admin-form-group">
                        <label className="admin-label">Đường dẫn tĩnh (Slug URL)</label>
                        <input
                            type="text"
                            name="slug"
                            className="admin-input"
                            value={slug}
                            onChange={(e) => {
                                const val = e.target.value.toLowerCase();
                                setSlug(val);
                                setSlugTouched(val.trim() !== "");
                            }}
                            placeholder="huan-luyen-an-toan-lao-dong-nhom-3"
                            pattern="^[a-z0-9-]+$"
                            title="Chỉ nhập chữ thường không dấu, số và dấu gạch ngang (-)"
                            required
                        />
                        <div className="admin-helper-text">
                            <span>Tự động gợi ý từ tên khóa học (VI) khi tạo mới.</span>
                        </div>
                    </div>

                    <div className="admin-form-group">
                        <label className="admin-label">Hình thức đào tạo</label>
                        <select
                            name="format"
                            className="admin-input"
                            defaultValue={course?.format || "OFFLINE"}
                        >
                            <option value="OFFLINE">Trực tiếp (OFFLINE)</option>
                            <option value="ONLINE">Trực tuyến (ONLINE)</option>
                            <option value="HYBRID">Kết hợp (HYBRID)</option>
                        </select>
                    </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
                    <div className="admin-form-group">
                        <label className="admin-label">Học phí (VNĐ)</label>
                        <input
                            type="number"
                            name="price"
                            className="admin-input"
                            min={0}
                            step={1}
                            defaultValue={course?.price ?? 0}
                            required
                        />
                        <div className="admin-helper-text">
                            <span>Nhập 0 để hiển thị &ldquo;Liên hệ&rdquo;</span>
                        </div>
                    </div>

                    <FormInput
                        label="Thời lượng đào tạo"
                        type="text"
                        name="duration"
                        defaultValue={course?.duration || ""}
                        placeholder="VD: 16 giờ / 2 ngày"
                    />

                    <FormInput
                        label="Thứ tự hiển thị (Số nhỏ xếp trước)"
                        type="number"
                        name="order"
                        min={0}
                        defaultValue={course?.order ?? 0}
                        required
                    />
                </div>

                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                        gap: "16px",
                        padding: "14px 16px",
                        background: "#f8fafc",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                        marginBottom: "20px",
                    }}
                >
                    <label
                        htmlFor="course-isActive"
                        style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontWeight: 600, color: "#0f172a" }}
                    >
                        <input
                            id="course-isActive"
                            type="checkbox"
                            name="isActive"
                            value="true"
                            defaultChecked={course ? course.isActive : true}
                            style={{ width: "18px", height: "18px", cursor: "pointer" }}
                        />
                        <span>Hoạt động (Hiển thị ra website)</span>
                    </label>

                    <label
                        htmlFor="course-isFeatured"
                        style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontWeight: 600, color: "#0f172a" }}
                    >
                        <input
                            id="course-isFeatured"
                            type="checkbox"
                            name="isFeatured"
                            value="true"
                            defaultChecked={course ? course.isFeatured : false}
                            style={{ width: "18px", height: "18px", cursor: "pointer" }}
                        />
                        <span>Khóa học Nổi bật (Hiển thị trên Trang chủ)</span>
                    </label>
                </div>

                <div className="admin-form-group">
                    <label className="admin-label">Ảnh đại diện Khóa học</label>
                    {previewImage && (
                        <div style={{ marginBottom: "12px" }}>
                            <Image
                                src={previewImage}
                                alt="Preview ảnh khóa học"
                                width={240}
                                height={140}
                                unoptimized
                                style={{
                                    width: "240px",
                                    height: "140px",
                                    objectFit: "cover",
                                    borderRadius: "8px",
                                    border: "1px solid #cbd5e1",
                                }}
                            />
                        </div>
                    )}
                    {course?.imageUrl && (
                        <input type="hidden" name="existingImageUrl" value={course.imageUrl} />
                    )}
                    <input
                        type="file"
                        name="imageFile"
                        accept="image/*"
                        className="admin-input"
                        onChange={handleFileChange}
                    />
                    <div className="admin-helper-text">
                        <span>Định dạng JPEG, PNG, WebP, GIF, AVIF (tối đa 5MB). Bỏ trống để giữ ảnh hiện tại hoặc dùng ảnh mặc định.</span>
                    </div>
                </div>

                <LanguageTabs
                    languages={languages}
                    activeLang={activeLang}
                    onTabChange={setActiveLang}
                />

                {languages.map((lang) => {
                    const isVi = lang === "vi";
                    const langUpper = lang.toUpperCase();
                    const defaultTitle = isVi
                        ? course?.title || translations.vi?.title || ""
                        : translations[lang]?.title || "";
                    const defaultSummary = isVi
                        ? course?.summary || translations.vi?.summary || ""
                        : translations[lang]?.summary || "";
                    const defaultSchedule = isVi
                        ? course?.schedule || translations.vi?.schedule || ""
                        : translations[lang]?.schedule || "";
                    const defaultCertificate = isVi
                        ? course?.certificate || translations.vi?.certificate || ""
                        : translations[lang]?.certificate || "";

                    return (
                        <div key={lang} style={{ display: activeLang === lang ? "block" : "none" }}>
                            <FormInput
                                label={`Tên Khóa học (${langUpper})${isVi ? " *" : ""}`}
                                type="text"
                                name={isVi ? "title" : `title_${lang}`}
                                defaultValue={defaultTitle}
                                required={isVi && activeLang === "vi"}
                                placeholder={isVi ? "VD: Huấn luyện An toàn vệ sinh lao động Nhóm 3" : `Course title (${langUpper})`}
                                onChange={
                                    isVi
                                        ? (e) => {
                                              if (!course && !slugTouched) {
                                                  setSlug(generateSlug(e.target.value));
                                              }
                                          }
                                        : undefined
                                }
                            />

                            <FormTextarea
                                label={`Tóm tắt ngắn (${langUpper})`}
                                name={isVi ? "summary" : `summary_${lang}`}
                                defaultValue={defaultSummary}
                                rows={3}
                                placeholder={
                                    isVi
                                        ? "Mô tả ngắn gọn mục tiêu & đối tượng khóa học (hiển thị trên thẻ khóa học)..."
                                        : `Short course summary (${langUpper})...`
                                }
                            />

                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px" }}>
                                <FormInput
                                    label={`Lịch khai giảng / Lịch học (${langUpper})`}
                                    type="text"
                                    name={isVi ? "schedule" : `schedule_${lang}`}
                                    defaultValue={defaultSchedule}
                                    placeholder={isVi ? "VD: Khai giảng hàng tuần / Đào tạo tại doanh nghiệp" : "Schedule"}
                                />

                                <FormInput
                                    label={`Chứng nhận / Bằng cấp (${langUpper})`}
                                    type="text"
                                    name={isVi ? "certificate" : `certificate_${lang}`}
                                    defaultValue={defaultCertificate}
                                    placeholder={isVi ? "VD: Thẻ An toàn theo Nghị định 44/2016/NĐ-CP" : "Certificate"}
                                />
                            </div>

                            <RichTextEditor
                                label={`Nội dung chi tiết & Đề cương khóa học (${langUpper})`}
                                name={isVi ? "content" : `content_${lang}`}
                                value={contentByLang[lang] || ""}
                                onChange={(val) =>
                                    setContentByLang((prev) => ({
                                        ...prev,
                                        [lang]: val,
                                    }))
                                }
                                placeholder={
                                    isVi
                                        ? "Nhập chi tiết nội dung chương trình đào tạo, đối tượng tham gia, quyền lợi học viên..."
                                        : `Course syllabus and details (${langUpper})...`
                                }
                            />
                        </div>
                    );
                })}

                <div
                    style={{
                        marginTop: "28px",
                        paddingTop: "20px",
                        borderTop: "1px solid #e2e8f0",
                        display: "flex",
                        justifyContent: "space-between",
                        gap: "12px",
                        flexWrap: "wrap",
                    }}
                >
                    <Link href="/admin/courses" className="admin-btn btn-outline">
                        <i className="ph ph-arrow-left"></i> Hủy &amp; Quay lại
                    </Link>
                    <SubmitButton
                        className={course ? "admin-btn btn-primary" : "admin-btn btn-success"}
                        icon={<i className="ph ph-floppy-disk"></i>}
                    >
                        {course ? "Cập nhật Khóa học" : "Tạo Khóa học mới"}
                    </SubmitButton>
                </div>
            </form>
        </div>
    );
}

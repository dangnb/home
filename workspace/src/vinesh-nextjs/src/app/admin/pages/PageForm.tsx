"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Page } from "@prisma/client";
import FormInput from "@/components/ui/FormInput";
import RichTextEditor from "@/components/ui/RichTextEditor";
import { savePage } from "../actions";
import { toastSuccess, toastError } from "@/lib/swalTheme";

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

interface PageFormProps {
    page?: Page | null;
}

export default function PageForm({ page }: PageFormProps) {
    const [slug, setSlug] = useState(page?.slug || "");
    const [slugTouched, setSlugTouched] = useState(Boolean(page?.slug));
    const [content, setContent] = useState(page?.content || "");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        const fd = new FormData(e.currentTarget);
        fd.set("content", content);

        try {
            const res = await savePage(page?.id || "new", fd);
            if (res?.success) {
                toastSuccess(page ? "Đã cập nhật trang nội dung." : "Đã tạo trang nội dung mới.");
                router.push("/admin/pages");
                router.refresh();
            }
        } catch (error) {
            toastError(error instanceof Error ? error.message : "Đã xảy ra lỗi khi lưu trang.");
            setLoading(false);
        }
    }

    return (
        <div className="admin-card">
            <form onSubmit={handleSubmit}>
                <div className="admin-form-section">
                    <h3 className="admin-form-section-title">
                        <i className="ph ph-file-text"></i> Thông tin cơ bản
                    </h3>

                    <div className="admin-form-grid-2">
                        <FormInput
                            label="Tiêu đề Trang *"
                            type="text"
                            name="title"
                            defaultValue={page?.title || ""}
                            required
                            placeholder="VD: Chính sách bảo mật"
                            onChange={(e) => {
                                if (!page && !slugTouched) {
                                    setSlug(generateSlug(e.target.value));
                                }
                            }}
                        />

                        <div className="admin-form-group">
                            <label className="admin-label">Đường dẫn tĩnh (Slug URL) *</label>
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
                                required
                                pattern="^[a-z0-9-]+$"
                                placeholder="chinh-sach-bao-mat"
                            />
                            <div className="admin-helper-text">
                                <span>Chỉ gồm chữ thường không dấu, số và dấu gạch ngang (-).</span>
                            </div>
                        </div>
                    </div>

                    <div className="admin-form-group" style={{ maxWidth: "340px" }}>
                        <label className="admin-label">Trạng thái hiển thị</label>
                        <select name="isActive" className="admin-input" defaultValue={page ? String(page.isActive) : "true"}>
                            <option value="true">Công khai (Hiển thị ngay)</option>
                            <option value="false">Bản nháp (Ẩn)</option>
                        </select>
                    </div>
                </div>

                <div className="admin-form-section">
                    <h3 className="admin-form-section-title">
                        <i className="ph ph-article"></i> Nội dung chi tiết
                    </h3>
                    <RichTextEditor
                        value={content}
                        onChange={setContent}
                        placeholder="Soạn thảo nội dung trang..."
                    />
                </div>

                <div className="admin-form-footer">
                    <Link href="/admin/pages" className="admin-btn btn-outline">
                        <i className="ph ph-arrow-left"></i> Hủy &amp; Quay lại
                    </Link>
                    <button type="submit" className="admin-btn btn-primary" disabled={loading}>
                        {loading ? (
                            <>
                                <i className="ph ph-spinner ph-spin"></i> Đang lưu...
                            </>
                        ) : (
                            <>
                                <i className="ph ph-floppy-disk"></i> {page ? "Cập nhật Trang" : "Lưu Trang mới"}
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}

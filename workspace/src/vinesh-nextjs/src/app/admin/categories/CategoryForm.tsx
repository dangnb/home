"use client";

import { useState } from "react";
import Link from "next/link";
import { saveCategory } from "../actions";
import { getTranslation } from "@/lib/utils";
import FormInput from "@/components/ui/FormInput";
import LanguageTabs from "@/components/ui/LanguageTabs";
import SubmitButton from "@/components/ui/SubmitButton";
import { useRouter } from "next/navigation";
import { toastSuccess, toastError } from "@/lib/swalTheme";
import { Category, Language } from "@prisma/client";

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

interface CategoryFormProps {
    languages: Language[];
    category?: Category | null;
    allCategories?: Category[];
}

export default function CategoryForm({ languages, category, allCategories = [] }: CategoryFormProps) {
    const defaultLang = languages.find((l) => l.isDefault)?.code || "vi";
    const [activeLang, setActiveLang] = useState(defaultLang);
    const [slug, setSlug] = useState(category?.slug || "");
    const [slugTouched, setSlugTouched] = useState(Boolean(category?.slug));
    const router = useRouter();

    const langCodes = languages.map((l) => l.code);
    const langLabels = Object.fromEntries(languages.map((l) => [l.code, l.name]));

    const handleSubmit = async (formData: FormData) => {
        try {
            const saveAction = saveCategory.bind(null, category?.id || "new");
            const res = await saveAction(formData);
            if (res?.success) {
                toastSuccess(category ? "Đã cập nhật danh mục." : "Đã tạo danh mục mới.");
                router.push("/admin/categories");
                router.refresh();
            }
        } catch (e) {
            toastError(e instanceof Error ? e.message : "Lỗi lưu danh mục!");
        }
    };

    return (
        <div className="admin-card">
            <form action={handleSubmit}>
                <div className="admin-form-section">
                    <h3 className="admin-form-section-title">
                        <i className="ph ph-sliders-horizontal"></i> Cấu trúc &amp; Đường dẫn
                    </h3>

                    <div className="admin-form-grid-3">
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
                                placeholder="an-toan-lao-dong"
                            />
                            <div className="admin-helper-text">
                                <span>Tự động tạo theo tên tiếng Việt khi tạo mới.</span>
                            </div>
                        </div>

                        <FormInput
                            label="Thứ tự ưu tiên hiển thị"
                            type="number"
                            name="order"
                            defaultValue={category?.order || 0}
                        />

                        <div className="admin-form-group">
                            <label className="admin-label">Danh mục cha</label>
                            <select name="parentId" className="admin-input" defaultValue={category?.parentId || ""}>
                                <option value="">-- Không có (Danh mục gốc) --</option>
                                {allCategories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                        {getTranslation(cat.translations, "vi", "title") || cat.slug}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="admin-toggle-panel" style={{ marginBottom: 0 }}>
                        <label htmlFor="cat-isActive" className="admin-checkbox-label">
                            <input
                                type="checkbox"
                                name="isActive"
                                id="cat-isActive"
                                defaultChecked={category ? category.isActive : true}
                                value="true"
                            />
                            <span>Hoạt động (Hiển thị công khai trên website)</span>
                        </label>
                        <label htmlFor="cat-isMenu" className="admin-checkbox-label">
                            <input
                                type="checkbox"
                                name="isMenu"
                                id="cat-isMenu"
                                defaultChecked={category ? category.isMenu : false}
                                value="true"
                            />
                            <span>Hiển thị làm mục Menu trên Header</span>
                        </label>
                    </div>
                </div>

                <div className="admin-form-section">
                    <h3 className="admin-form-section-title">
                        <i className="ph ph-translate"></i> Bản dịch Tên Danh mục
                    </h3>

                    <LanguageTabs
                        languages={langCodes}
                        activeLang={activeLang}
                        onTabChange={setActiveLang}
                        labels={langLabels}
                        defaultLang={defaultLang}
                    />

                    {languages.map((lang) => (
                        <div key={lang.code} style={{ display: activeLang === lang.code ? "block" : "none" }}>
                            <FormInput
                                label={`Tên Danh mục (${lang.name})${lang.isDefault ? " *" : ""}`}
                                type="text"
                                name={`title_${lang.code}`}
                                defaultValue={getTranslation(category?.translations, lang.code, "title")}
                                required={lang.isDefault && activeLang === lang.code}
                                onChange={
                                    lang.isDefault
                                        ? (e) => {
                                              if (!category && !slugTouched) {
                                                  setSlug(generateSlug(e.target.value));
                                              }
                                          }
                                        : undefined
                                }
                            />
                        </div>
                    ))}
                </div>

                <div className="admin-form-footer">
                    <Link href="/admin/categories" className="admin-btn btn-outline">
                        <i className="ph ph-arrow-left"></i> Hủy &amp; Quay lại
                    </Link>
                    <SubmitButton className="admin-btn btn-primary" icon={<i className="ph ph-floppy-disk"></i>}>
                        {category ? "Cập nhật Danh mục" : "Tạo Danh mục mới"}
                    </SubmitButton>
                </div>
            </form>
        </div>
    );
}

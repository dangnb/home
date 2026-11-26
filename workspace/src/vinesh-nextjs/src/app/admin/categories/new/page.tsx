import prisma from "@/lib/prisma";
import { Language } from "@prisma/client";
import CategoryForm from "../CategoryForm";
import Link from "next/link";

const FALLBACK_LANGUAGES: Language[] = [
    { code: "vi", name: "Tiếng Việt", isDefault: true, isActive: true, createdAt: new Date(0) },
    { code: "en", name: "English", isDefault: false, isActive: true, createdAt: new Date(0) },
];

export default async function NewCategoryPage() {
    const dbLanguages = await prisma.language
        .findMany({ where: { isActive: true }, orderBy: { code: "asc" } })
        .catch(() => []);
    const languages = dbLanguages.length > 0 ? dbLanguages : FALLBACK_LANGUAGES;
    const allCategories = await prisma.category.findMany({ orderBy: { order: "asc" } }).catch(() => []);

    return (
        <div className="admin-container">
            <div className="admin-page-header">
                <div className="admin-page-header-left">
                    <Link href="/admin/categories" className="admin-back-link">
                        <i className="ph ph-arrow-left"></i> Quay lại danh sách danh mục
                    </Link>
                    <h1 className="admin-page-title">Thêm Danh mục mới</h1>
                </div>
            </div>

            <CategoryForm languages={languages} allCategories={allCategories} />
        </div>
    );
}

import prisma from "@/lib/prisma";
import { Language } from "@prisma/client";
import CategoryForm from "../CategoryForm";
import Link from "next/link";

const FALLBACK_LANGUAGES: Language[] = [
    { code: "vi", name: "Tiếng Việt", isDefault: true, isActive: true, createdAt: new Date(0) },
    { code: "en", name: "English", isDefault: false, isActive: true, createdAt: new Date(0) },
];

export default async function NewCategoryPage() {
    const dbLanguages = await prisma.language.findMany({ where: { isActive: true }, orderBy: { code: 'asc' } }).catch(() => []);
    const languages = dbLanguages.length > 0 ? dbLanguages : FALLBACK_LANGUAGES;
    const allCategories = await prisma.category.findMany({ orderBy: { order: 'asc' } }).catch(() => []);

    return (
        <div className="admin-container-large">
            <div className="admin-page-header">
                <Link href="/admin/categories" className="admin-btn btn-outline">
                    <i className="ph ph-arrow-left"></i> Quay lại
                </Link>
                <h1 className="admin-page-title" style={{ marginLeft: "15px" }}>Thêm Danh mục Mới</h1>
            </div>

            <CategoryForm languages={languages} allCategories={allCategories} />
        </div>
    )
}

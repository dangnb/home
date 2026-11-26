import prisma from "@/lib/prisma";
import { Language } from "@prisma/client";
import CategoryForm from "../CategoryForm";
import Link from "next/link";
import { redirect } from "next/navigation";

const FALLBACK_LANGUAGES: Language[] = [
    { code: "vi", name: "Tiếng Việt", isDefault: true, isActive: true, createdAt: new Date(0) },
    { code: "en", name: "English", isDefault: false, isActive: true, createdAt: new Date(0) },
];

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const category = await prisma.category.findUnique({ where: { id } }).catch(() => null);
    if (!category) {
        redirect("/admin/categories");
    }

    const dbLanguages = await prisma.language
        .findMany({ where: { isActive: true }, orderBy: { code: "asc" } })
        .catch(() => []);
    const languages = dbLanguages.length > 0 ? dbLanguages : FALLBACK_LANGUAGES;

    const rawCategories = await prisma.category.findMany({ orderBy: { order: "asc" } }).catch(() => []);
    const excludedIds = new Set<string>([category.id]);
    let added = true;
    while (added) {
        added = false;
        for (const cat of rawCategories) {
            if (cat.parentId && excludedIds.has(cat.parentId) && !excludedIds.has(cat.id)) {
                excludedIds.add(cat.id);
                added = true;
            }
        }
    }
    const allCategories = rawCategories.filter((cat) => !excludedIds.has(cat.id));

    return (
        <div className="admin-container">
            <div className="admin-page-header">
                <div className="admin-page-header-left">
                    <Link href="/admin/categories" className="admin-back-link">
                        <i className="ph ph-arrow-left"></i> Quay lại danh sách danh mục
                    </Link>
                    <h1 className="admin-page-title">Chỉnh sửa Danh mục</h1>
                </div>
            </div>

            <CategoryForm languages={languages} category={category} allCategories={allCategories} />
        </div>
    );
}

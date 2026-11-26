import prisma from "@/lib/prisma";
import Link from "next/link";
import { getTranslation } from "@/lib/utils";
import CategoriesTableClient, { CategoryRowItem } from "./CategoriesTableClient";

export default async function CategoriesPage() {
    const [rawCategories, languages] = await Promise.all([
        prisma.category
            .findMany({
                orderBy: { order: "asc" },
                include: {
                    parent: { select: { id: true, slug: true, translations: true } },
                    _count: { select: { services: true } },
                },
            })
            .catch(() => []),
        prisma.language.findMany().catch(() => []),
    ]);
    const defaultCode = languages.find((l) => l.isDefault)?.code || "vi";

    // Build ordered hierarchical list (parent followed immediately by its children)
    type RawCat = (typeof rawCategories)[number];
    const byId = new Map<string, RawCat>(rawCategories.map((c) => [c.id, c]));
    const childrenMap = new Map<string, RawCat[]>();
    const roots: RawCat[] = [];

    for (const cat of rawCategories) {
        if (cat.parentId && byId.has(cat.parentId)) {
            const list = childrenMap.get(cat.parentId) ?? [];
            list.push(cat);
            childrenMap.set(cat.parentId, list);
        } else {
            roots.push(cat);
        }
    }

    const orderedRows: CategoryRowItem[] = [];
    const visited = new Set<string>();
    const pushNode = (cat: RawCat, depth: number) => {
        if (visited.has(cat.id)) return;
        visited.add(cat.id);
        orderedRows.push({
            id: cat.id,
            slug: cat.slug,
            title: getTranslation(cat.translations, defaultCode, "title") || cat.slug,
            order: cat.order,
            isActive: cat.isActive,
            isMenu: cat.isMenu,
            parentId: cat.parentId,
            parentTitle: cat.parent
                ? getTranslation(cat.parent.translations, defaultCode, "title") || cat.parent.slug
                : null,
            serviceCount: cat._count.services,
            depth,
        });
        const kids = childrenMap.get(cat.id) ?? [];
        kids.forEach((child) => pushNode(child, depth + 1));
    };

    roots.forEach((root) => pushNode(root, 0));
    rawCategories.forEach((c) => pushNode(c, 0));

    return (
        <div className="admin-container-large">
            <div className="admin-page-header">
                <div className="admin-page-header-left">
                    <h1 className="admin-page-title">Quản lý Danh mục</h1>
                    <p className="admin-page-subtitle">
                        Tổ chức cấu trúc chuyên mục cha–con và bật/tắt nhanh mục hiển thị trên thanh điều hướng Header.
                    </p>
                </div>
                <Link href="/admin/categories/new" className="admin-btn btn-primary">
                    <i className="ph ph-plus-circle"></i> Thêm Danh mục
                </Link>
            </div>

            <div className="admin-card admin-card-flush">
                <CategoriesTableClient categories={orderedRows} />
            </div>
        </div>
    );
}

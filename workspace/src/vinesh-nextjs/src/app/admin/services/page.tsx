import prisma from "@/lib/prisma";
import { sanitizeServiceImageUrl } from "@/lib/queries";
import { getTranslation, stripHtml } from "@/lib/utils";
import Link from "next/link";
import ServicesTableClient, { ServiceRowItem } from "./ServicesTableClient";

export default async function ServicesPage() {
    const [services, categories, langRecords] = await Promise.all([
        prisma.service
            .findMany({
                orderBy: [{ order: "asc" }, { createdAt: "desc" }],
                include: {
                    category: {
                        select: { id: true, slug: true, translations: true },
                    },
                },
            })
            .catch(() => []),
        prisma.category
            .findMany({ orderBy: { order: "asc" }, select: { id: true, slug: true, translations: true } })
            .catch(() => []),
        prisma.language
            .findMany({ where: { isActive: true }, orderBy: [{ isDefault: "desc" }, { code: "asc" }] })
            .catch(() => []),
    ]);

    const activeLangs = langRecords.length > 0 ? langRecords.map((l) => l.code) : ["vi", "en"];

    const rows: ServiceRowItem[] = services.map((svc) => {
        const plain = stripHtml(svc.description);
        const presentLangs = new Set<string>();
        if (svc.title?.trim()) presentLangs.add("vi");
        if (svc.translations) {
            try {
                const parsed = JSON.parse(svc.translations) as Record<string, { title?: string }>;
                Object.entries(parsed).forEach(([code, val]) => {
                    if (val?.title?.trim()) presentLangs.add(code);
                });
            } catch {
                // ignore malformed JSON
            }
        }

        return {
            id: svc.id,
            title: svc.title,
            excerpt: plain.length > 90 ? `${plain.slice(0, 90)}...` : plain,
            imageUrl: sanitizeServiceImageUrl(svc.imageUrl),
            linkUrl: svc.linkUrl,
            order: svc.order,
            categoryId: svc.categoryId,
            categoryLabel: svc.category
                ? getTranslation(svc.category.translations, "vi", "title") || svc.category.slug
                : null,
            presentLangs: Array.from(presentLangs),
        };
    });

    const categoryOptions = categories.map((cat) => ({
        id: cat.id,
        label: getTranslation(cat.translations, "vi", "title") || cat.slug,
    }));

    return (
        <div className="admin-container-large">
            <div className="admin-page-header">
                <div className="admin-page-header-left">
                    <h1 className="admin-page-title">Quản lý Bài viết &amp; Dịch vụ</h1>
                    <p className="admin-page-subtitle">
                        Quản lý danh sách dịch vụ doanh nghiệp, bài viết chuyên môn và trạng thái dịch đa ngôn ngữ.
                    </p>
                </div>
                <Link href="/admin/services/new" className="admin-btn btn-primary">
                    <i className="ph ph-plus-circle"></i> Thêm Dịch vụ
                </Link>
            </div>

            <div className="admin-card admin-card-flush">
                <ServicesTableClient
                    services={rows}
                    categories={categoryOptions}
                    activeLangs={activeLangs}
                />
            </div>
        </div>
    );
}

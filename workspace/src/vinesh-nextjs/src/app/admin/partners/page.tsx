import prisma from "@/lib/prisma";
import Link from "next/link";
import PartnersTableClient, { PartnerRowItem } from "./PartnersTableClient";

export default async function AdminPartnersPage() {
    const rawPartners = await prisma.partner
        .findMany({
            orderBy: [{ order: "asc" }, { createdAt: "desc" }],
        })
        .catch(() => []);

    const partners: PartnerRowItem[] = rawPartners.map((p) => ({
        id: p.id,
        name: p.name,
        logoUrl: p.logoUrl,
        websiteUrl: p.websiteUrl,
        industry: p.industry,
        description: p.description,
        isFeatured: p.isFeatured,
        isActive: p.isActive,
        order: p.order,
    }));

    const industries = Array.from(
        new Set(partners.map((p) => p.industry).filter((v): v is string => Boolean(v)))
    );

    const activeCount = partners.filter((p) => p.isActive).length;
    const featuredCount = partners.filter((p) => p.isFeatured && p.isActive).length;

    return (
        <div className="admin-container-large">
            <div className="admin-page-header">
                <div className="admin-page-header-left">
                    <h1 className="admin-page-title">Danh mục Đối tác &amp; Khách hàng</h1>
                    <p className="admin-page-subtitle">
                        Quản lý hồ sơ đối tác doanh nghiệp, phân loại ngành nghề, logo và danh sách hiển thị trên Trang chủ &amp; trang Đối tác.
                    </p>
                </div>
                <div className="admin-page-actions">
                    <Link href="/vi/doi-tac" target="_blank" className="admin-btn btn-outline">
                        <i className="ph ph-arrow-square-out"></i> Xem trang Đối tác
                    </Link>
                    <Link href="/admin/partners/new" className="admin-btn btn-primary">
                        <i className="ph ph-plus-circle"></i> Thêm Đối tác
                    </Link>
                </div>
            </div>

            <div className="admin-stat-grid">
                <div className="admin-stat-card">
                    <div className="admin-stat-icon tone-navy">
                        <i className="ph-fill ph-handshake"></i>
                    </div>
                    <div className="admin-stat-info">
                        <h3 className="admin-stat-label">Tổng Đối tác</h3>
                        <p className="admin-stat-value">{partners.length}</p>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon tone-emerald">
                        <i className="ph-fill ph-check-circle"></i>
                    </div>
                    <div className="admin-stat-info">
                        <h3 className="admin-stat-label">Đang hiển thị</h3>
                        <p className="admin-stat-value">{activeCount}</p>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon tone-amber">
                        <i className="ph-fill ph-star"></i>
                    </div>
                    <div className="admin-stat-info">
                        <h3 className="admin-stat-label">Tiêu biểu Trang chủ</h3>
                        <p className="admin-stat-value">{featuredCount}</p>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon tone-info">
                        <i className="ph-fill ph-buildings"></i>
                    </div>
                    <div className="admin-stat-info">
                        <h3 className="admin-stat-label">Nhóm Ngành nghề</h3>
                        <p className="admin-stat-value">{industries.length}</p>
                    </div>
                </div>
            </div>

            <div className="admin-card admin-card-flush">
                <PartnersTableClient partners={partners} industries={industries} />
            </div>
        </div>
    );
}

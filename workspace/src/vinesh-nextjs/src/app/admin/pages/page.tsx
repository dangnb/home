import prisma from "@/lib/prisma";
import Link from "next/link";
import PagesTableClient, { PageRowItem } from "./PagesTableClient";

export default async function AdminPagesList() {
    const rawPages = await prisma.page
        .findMany({
            orderBy: { updatedAt: "desc" },
        })
        .catch(() => []);

    const pages: PageRowItem[] = rawPages.map((p) => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        isActive: p.isActive,
        updatedAt: p.updatedAt.toISOString(),
    }));

    return (
        <div className="admin-container-large">
            <div className="admin-page-header">
                <div className="admin-page-header-left">
                    <h1 className="admin-page-title">Quản lý Trang Nội dung</h1>
                    <p className="admin-page-subtitle">
                        Tạo và cập nhật các trang giới thiệu, chính sách hoặc trang thông tin độc lập.
                    </p>
                </div>
                <Link href="/admin/pages/new" className="admin-btn btn-primary">
                    <i className="ph ph-plus-circle"></i> Tạo Trang mới
                </Link>
            </div>

            <div className="admin-card admin-card-flush">
                <PagesTableClient pages={pages} />
            </div>
        </div>
    );
}

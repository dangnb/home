import prisma from "@/lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";
import PageForm from "../PageForm";

export default async function EditPageRoute({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const page = await prisma.page.findUnique({ where: { id } }).catch(() => null);

    if (!page) {
        redirect("/admin/pages");
    }

    return (
        <div className="admin-container">
            <div className="admin-page-header">
                <div className="admin-page-header-left">
                    <Link href="/admin/pages" className="admin-back-link">
                        <i className="ph ph-arrow-left"></i> Quay lại danh sách trang
                    </Link>
                    <h1 className="admin-page-title">Chỉnh sửa Trang Nội dung</h1>
                </div>
            </div>

            <PageForm page={page} />
        </div>
    );
}

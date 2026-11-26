import { Metadata } from "next";
import Link from "next/link";
import PageForm from "../PageForm";

export const metadata: Metadata = {
    title: "Tạo Trang mới",
};

export default function NewPage() {
    return (
        <div className="admin-container">
            <div className="admin-page-header">
                <div className="admin-page-header-left">
                    <Link href="/admin/pages" className="admin-back-link">
                        <i className="ph ph-arrow-left"></i> Quay lại danh sách trang
                    </Link>
                    <h1 className="admin-page-title">Tạo Trang Nội dung mới</h1>
                </div>
            </div>

            <PageForm />
        </div>
    );
}

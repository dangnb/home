import prisma from "@/lib/prisma";
import Link from "next/link";
import EnrollmentTableAction, { EnrollmentRow } from "./EnrollmentTableAction";

export default async function AdminEnrollmentsPage() {
    const rawEnrollments = await prisma.courseEnrollment
        .findMany({
            orderBy: { createdAt: "desc" },
            include: {
                course: {
                    select: { id: true, title: true, slug: true },
                },
            },
        })
        .catch(() => []);

    const enrollments: EnrollmentRow[] = rawEnrollments.map((item) => ({
        id: item.id,
        fullName: item.fullName,
        email: item.email,
        phone: item.phone,
        company: item.company,
        attendees: item.attendees,
        note: item.note,
        status: item.status,
        createdAt: item.createdAt.toISOString(),
        course: item.course,
    }));

    const counts = {
        NEW: enrollments.filter((e) => e.status === "NEW").length,
        CONTACTED: enrollments.filter((e) => e.status === "CONTACTED").length,
        CONFIRMED: enrollments.filter((e) => e.status === "CONFIRMED").length,
        CANCELLED: enrollments.filter((e) => e.status === "CANCELLED").length,
    };

    return (
        <div className="admin-container-large">
            <div className="admin-page-header">
                <div className="admin-page-header-left">
                    <h1 className="admin-page-title">Quản lý Học viên Đăng ký</h1>
                    <p className="admin-page-subtitle">
                        Theo dõi, liên hệ tư vấn và cập nhật trạng thái ghi danh các khóa học.
                    </p>
                </div>
                <Link href="/admin/courses" className="admin-btn btn-outline">
                    <i className="ph ph-graduation-cap"></i> Danh sách Khóa học
                </Link>
            </div>

            <div className="admin-stat-grid">
                <div className="admin-stat-card">
                    <div className="admin-stat-icon tone-amber">
                        <i className="ph-fill ph-bell-ringing"></i>
                    </div>
                    <div className="admin-stat-info">
                        <h3 className="admin-stat-label">Mới đăng ký</h3>
                        <p className="admin-stat-value">{counts.NEW}</p>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon tone-info">
                        <i className="ph-fill ph-phone-call"></i>
                    </div>
                    <div className="admin-stat-info">
                        <h3 className="admin-stat-label">Đã liên hệ</h3>
                        <p className="admin-stat-value">{counts.CONTACTED}</p>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon tone-emerald">
                        <i className="ph-fill ph-check-circle"></i>
                    </div>
                    <div className="admin-stat-info">
                        <h3 className="admin-stat-label">Đã xác nhận</h3>
                        <p className="admin-stat-value">{counts.CONFIRMED}</p>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon tone-danger">
                        <i className="ph-fill ph-x-circle"></i>
                    </div>
                    <div className="admin-stat-info">
                        <h3 className="admin-stat-label">Đã hủy</h3>
                        <p className="admin-stat-value">{counts.CANCELLED}</p>
                    </div>
                </div>
            </div>

            <div className="admin-card">
                <EnrollmentTableAction enrollments={enrollments} />
            </div>
        </div>
    );
}

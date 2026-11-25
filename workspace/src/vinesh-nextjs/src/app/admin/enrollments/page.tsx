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
                <div>
                    <h1 className="admin-page-title">Quản lý Học viên Đăng ký</h1>
                    <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: "0.9rem" }}>
                        Theo dõi, liên hệ tư vấn và cập nhật trạng thái ghi danh các khóa học.
                    </p>
                </div>
                <Link href="/admin/courses" className="admin-btn btn-outline">
                    <i className="ph ph-graduation-cap"></i> Danh sách Khóa học
                </Link>
            </div>

            <div className="admin-stat-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "16px", marginBottom: "22px" }}>
                <div className="admin-stat-card">
                    <div className="admin-stat-icon" style={{ backgroundColor: "rgba(245, 158, 11, 0.14)", color: "#d97706" }}>
                        <i className="ph ph-bell-ringing"></i>
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: "0.82rem", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                            Mới đăng ký
                        </h3>
                        <p style={{ margin: "4px 0 0", fontSize: "1.65rem", fontWeight: 700, color: "#0f172a" }}>{counts.NEW}</p>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon" style={{ backgroundColor: "rgba(59, 130, 246, 0.12)", color: "#2563eb" }}>
                        <i className="ph ph-phone-call"></i>
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: "0.82rem", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                            Đã liên hệ
                        </h3>
                        <p style={{ margin: "4px 0 0", fontSize: "1.65rem", fontWeight: 700, color: "#0f172a" }}>{counts.CONTACTED}</p>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon" style={{ backgroundColor: "rgba(16, 185, 129, 0.12)", color: "#059669" }}>
                        <i className="ph ph-check-circle"></i>
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: "0.82rem", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                            Đã xác nhận
                        </h3>
                        <p style={{ margin: "4px 0 0", fontSize: "1.65rem", fontWeight: 700, color: "#0f172a" }}>{counts.CONFIRMED}</p>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon" style={{ backgroundColor: "rgba(239, 68, 68, 0.1)", color: "#dc2626" }}>
                        <i className="ph ph-x-circle"></i>
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: "0.82rem", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                            Đã hủy
                        </h3>
                        <p style={{ margin: "4px 0 0", fontSize: "1.65rem", fontWeight: 700, color: "#0f172a" }}>{counts.CANCELLED}</p>
                    </div>
                </div>
            </div>

            <div className="admin-card">
                <EnrollmentTableAction enrollments={enrollments} />
            </div>
        </div>
    );
}

import prisma from "@/lib/prisma";
import Link from "next/link";

const DATE_FMT = new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
});

const ENROLLMENT_STATUS_BADGE: Record<string, { label: string; cls: string }> = {
    NEW: { label: "Mới", cls: "badge-warning" },
    CONTACTED: { label: "Đã liên hệ", cls: "badge-info" },
    CONFIRMED: { label: "Xác nhận", cls: "badge-success" },
    CANCELLED: { label: "Đã hủy", cls: "badge-danger" },
};

export default async function AdminDashboard() {
    const [
        serviceCount,
        courseCount,
        newEnrollmentCount,
        unreadContactCount,
        categoryCount,
        partnerCount,
        recentEnrollments,
        recentContacts,
    ] = await Promise.all([
        prisma.service.count().catch(() => 0),
        prisma.course.count().catch(() => 0),
        prisma.courseEnrollment.count({ where: { status: "NEW" } }).catch(() => 0),
        prisma.contact.count({ where: { isRead: false } }).catch(() => 0),
        prisma.category.count().catch(() => 0),
        prisma.partner.count({ where: { isActive: true } }).catch(() => 0),
        prisma.courseEnrollment
            .findMany({
                take: 5,
                orderBy: { createdAt: "desc" },
                include: { course: { select: { title: true } } },
            })
            .catch(() => []),
        prisma.contact
            .findMany({
                take: 5,
                orderBy: { createdAt: "desc" },
            })
            .catch(() => []),
    ]);

    return (
        <div className="admin-container-large">
            <div className="admin-page-header">
                <div className="admin-page-header-left">
                    <h1 className="admin-page-title">Tổng quan Hệ thống</h1>
                    <p className="admin-page-subtitle">
                        Theo dõi chỉ số nội dung, ghi danh khóa học và yêu cầu tư vấn từ khách hàng theo thời gian thực.
                    </p>
                </div>

                <div className="admin-page-actions">
                    <Link href="/admin/services/new" className="admin-btn btn-outline">
                        <i className="ph ph-plus"></i> Thêm Dịch vụ
                    </Link>
                    <Link href="/admin/courses/new" className="admin-btn btn-primary">
                        <i className="ph ph-plus-circle"></i> Thêm Khóa học
                    </Link>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="admin-stat-grid">
                <Link href="/admin/enrollments" className="admin-stat-card">
                    <div className="admin-stat-icon tone-amber">
                        <i className="ph-fill ph-user-check"></i>
                    </div>
                    <div className="admin-stat-info">
                        <h3 className="admin-stat-label">Đăng ký mới</h3>
                        <p className="admin-stat-value">{newEnrollmentCount}</p>
                        <span className="admin-stat-link">
                            Xử lý học viên <i className="ph ph-arrow-right"></i>
                        </span>
                    </div>
                </Link>

                <Link href="/admin/contacts" className="admin-stat-card">
                    <div className="admin-stat-icon tone-emerald">
                        <i className="ph-fill ph-envelope-simple"></i>
                    </div>
                    <div className="admin-stat-info">
                        <h3 className="admin-stat-label">Liên hệ chưa đọc</h3>
                        <p className="admin-stat-value">{unreadContactCount}</p>
                        <span className="admin-stat-link">
                            Xem hộp thư <i className="ph ph-arrow-right"></i>
                        </span>
                    </div>
                </Link>

                <Link href="/admin/courses" className="admin-stat-card">
                    <div className="admin-stat-icon tone-navy">
                        <i className="ph-fill ph-graduation-cap"></i>
                    </div>
                    <div className="admin-stat-info">
                        <h3 className="admin-stat-label">Khóa học</h3>
                        <p className="admin-stat-value">{courseCount}</p>
                        <span className="admin-stat-link">
                            Quản lý đào tạo <i className="ph ph-arrow-right"></i>
                        </span>
                    </div>
                </Link>

                <Link href="/admin/services" className="admin-stat-card">
                    <div className="admin-stat-icon tone-info">
                        <i className="ph-fill ph-briefcase"></i>
                    </div>
                    <div className="admin-stat-info">
                        <h3 className="admin-stat-label">Dịch vụ &amp; Bài viết</h3>
                        <p className="admin-stat-value">{serviceCount}</p>
                        <span className="admin-stat-link">
                            Quản lý dịch vụ <i className="ph ph-arrow-right"></i>
                        </span>
                    </div>
                </Link>

                <Link href="/admin/categories" className="admin-stat-card">
                    <div className="admin-stat-icon tone-navy">
                        <i className="ph-fill ph-list-dashes"></i>
                    </div>
                    <div className="admin-stat-info">
                        <h3 className="admin-stat-label">Danh mục</h3>
                        <p className="admin-stat-value">{categoryCount}</p>
                        <span className="admin-stat-link">
                            Cấu trúc menu <i className="ph ph-arrow-right"></i>
                        </span>
                    </div>
                </Link>

                <Link href="/admin/partners" className="admin-stat-card">
                    <div className="admin-stat-icon tone-emerald">
                        <i className="ph-fill ph-handshake"></i>
                    </div>
                    <div className="admin-stat-info">
                        <h3 className="admin-stat-label">Đối tác Doanh nghiệp</h3>
                        <p className="admin-stat-value">{partnerCount}</p>
                        <span className="admin-stat-link">
                            Quản lý đối tác <i className="ph ph-arrow-right"></i>
                        </span>
                    </div>
                </Link>
            </div>

            {/* Operational Live Feeds */}
            <div className="admin-dashboard-grid">
                <section className="admin-card admin-card-flush">
                    <div className="admin-card-header">
                        <h2 className="admin-card-title">
                            <i className="ph ph-graduation-cap"></i>
                            <span>Đăng ký khóa học gần đây</span>
                        </h2>
                        <Link href="/admin/enrollments" className="admin-btn btn-outline btn-sm">
                            Xem tất cả
                        </Link>
                    </div>

                    {recentEnrollments.length > 0 ? (
                        <div className="admin-feed-list">
                            {recentEnrollments.map((item) => {
                                const badge = ENROLLMENT_STATUS_BADGE[item.status] ?? ENROLLMENT_STATUS_BADGE.NEW;
                                return (
                                    <div key={item.id} className="admin-feed-item">
                                        <div style={{ minWidth: 0, flex: 1 }}>
                                            <div className="admin-feed-title">{item.fullName}</div>
                                            <div className="admin-feed-meta">
                                                <span>
                                                    <i className="ph ph-phone"></i> {item.phone}
                                                </span>
                                                <span>•</span>
                                                <span>{item.attendees} học viên</span>
                                                <span>•</span>
                                                <span>{DATE_FMT.format(item.createdAt)}</span>
                                            </div>
                                            <div className="admin-feed-excerpt">{item.course.title}</div>
                                        </div>
                                        <span className={`admin-badge ${badge.cls}`}>{badge.label}</span>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="admin-empty-state">
                            <i className="ph ph-user-check"></i>
                            Chưa có đơn đăng ký khóa học nào.
                        </div>
                    )}
                </section>

                <section className="admin-card admin-card-flush">
                    <div className="admin-card-header">
                        <h2 className="admin-card-title">
                            <i className="ph ph-envelope-simple"></i>
                            <span>Liên hệ khách hàng mới nhất</span>
                        </h2>
                        <Link href="/admin/contacts" className="admin-btn btn-outline btn-sm">
                            Xem tất cả
                        </Link>
                    </div>

                    {recentContacts.length > 0 ? (
                        <div className="admin-feed-list">
                            {recentContacts.map((contact) => (
                                <div key={contact.id} className="admin-feed-item">
                                    <div style={{ minWidth: 0, flex: 1 }}>
                                        <div className="admin-feed-title">{contact.name}</div>
                                        <div className="admin-feed-meta">
                                            <span>{contact.email}</span>
                                            {contact.phone && (
                                                <>
                                                    <span>•</span>
                                                    <span>{contact.phone}</span>
                                                </>
                                            )}
                                            <span>•</span>
                                            <span>{DATE_FMT.format(contact.createdAt)}</span>
                                        </div>
                                        <div className="admin-feed-excerpt">{contact.message}</div>
                                    </div>
                                    <span className={`admin-badge ${contact.isRead ? "badge-neutral" : "badge-success"}`}>
                                        {contact.isRead ? "Đã đọc" : "Chưa đọc"}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="admin-empty-state">
                            <i className="ph ph-envelope-open"></i>
                            Chưa có thư liên hệ nào từ khách hàng.
                        </div>
                    )}
                </section>
            </div>

            {/* Editorial & SEO Guidelines */}
            <section className="admin-card admin-card-flush">
                <div className="admin-card-header">
                    <h2 className="admin-card-title">
                        <i className="ph ph-chart-line-up"></i>
                        <span>Tiêu chuẩn Biên tập &amp; Tối ưu SEO</span>
                    </h2>
                    <Link href="/admin/settings" className="admin-btn btn-outline btn-sm">
                        <i className="ph ph-gear"></i> Cấu hình SEO
                    </Link>
                </div>
                <div className="admin-card-body">
                    <div className="admin-form-grid-2">
                        <div>
                            <strong style={{ display: "block", marginBottom: "4px", color: "#0f172a" }}>
                                1. Tiêu đề &amp; Đường dẫn tĩnh (Slug)
                            </strong>
                            <p style={{ margin: 0, color: "#64748b", fontSize: "0.86rem" }}>
                                Tiêu đề nên nằm trong khoảng 50–60 ký tự, chứa từ khóa chính và dùng slug ngắn gọn, không dấu để hiển thị rõ trên công cụ tìm kiếm.
                            </p>
                        </div>
                        <div>
                            <strong style={{ display: "block", marginBottom: "4px", color: "#0f172a" }}>
                                2. Mô tả ngắn (Meta Description)
                            </strong>
                            <p style={{ margin: 0, color: "#64748b", fontSize: "0.86rem" }}>
                                Tóm tắt rõ giá trị dịch vụ hoặc khóa học trong 150–160 ký tự, tự nhiên và không nhồi nhét từ khóa.
                            </p>
                        </div>
                        <div>
                            <strong style={{ display: "block", marginBottom: "4px", color: "#0f172a" }}>
                                3. Tối ưu hình ảnh tải lên
                            </strong>
                            <p style={{ margin: 0, color: "#64748b", fontSize: "0.86rem" }}>
                                Sử dụng ảnh định dạng WebP hoặc JPEG/PNG đã nén dưới 5MB với tỷ lệ khung hình đồng nhất để tăng tốc độ tải trang.
                            </p>
                        </div>
                        <div>
                            <strong style={{ display: "block", marginBottom: "4px", color: "#0f172a" }}>
                                4. Đồng bộ nội dung đa ngôn ngữ
                            </strong>
                            <p style={{ margin: 0, color: "#64748b", fontSize: "0.86rem" }}>
                                Cập nhật đầy đủ cả phiên bản Tiếng Việt (VI) và Tiếng Anh (EN) cho dịch vụ, khóa học, danh mục và cấu hình chung.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

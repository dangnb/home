import prisma from "@/lib/prisma";
import { sanitizeServiceImageUrl } from "@/lib/queries";
import Link from "next/link";
import Image from "next/image";
import { deleteCourse } from "../actions";
import DeleteButton from "../services/DeleteButton";

const FORMAT_BADGE_MAP: Record<string, { label: string; bg: string; color: string; border: string }> = {
    OFFLINE: {
        label: "Trực tiếp (Offline)",
        bg: "rgba(15, 23, 42, 0.08)",
        color: "#0f172a",
        border: "1px solid rgba(15, 23, 42, 0.16)",
    },
    ONLINE: {
        label: "Trực tuyến (Online)",
        bg: "rgba(59, 130, 246, 0.1)",
        color: "#1d4ed8",
        border: "1px solid rgba(59, 130, 246, 0.25)",
    },
    HYBRID: {
        label: "Kết hợp (Hybrid)",
        bg: "rgba(245, 158, 11, 0.12)",
        color: "#b45309",
        border: "1px solid rgba(245, 158, 11, 0.3)",
    },
};

function formatPriceVnd(price: number): string {
    if (!price || price <= 0) return "Liên hệ";
    return `${new Intl.NumberFormat("vi-VN").format(price)} đ`;
}

export default async function AdminCoursesPage() {
    const courses = await prisma.course
        .findMany({
            orderBy: [{ order: "asc" }, { createdAt: "desc" }],
            include: {
                _count: {
                    select: { enrollments: true },
                },
            },
        })
        .catch(() => []);

    return (
        <div className="admin-container-large">
            <div className="admin-page-header">
                <div>
                    <h1 className="admin-page-title">Quản lý Khóa học</h1>
                    <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: "0.9rem" }}>
                        Quản lý danh sách chương trình huấn luyện, học phí, lịch học và nội dung đa ngôn ngữ.
                    </p>
                </div>
                <Link href="/admin/courses/new" className="admin-btn btn-primary">
                    <i className="ph ph-plus-circle"></i> Thêm Khóa học
                </Link>
            </div>

            <div className="admin-card">
                <div className="admin-table-container">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th style={{ width: "68px" }}>STT</th>
                                <th style={{ width: "86px" }}>Ảnh</th>
                                <th>Tên Khóa học</th>
                                <th style={{ width: "165px" }}>Hình thức</th>
                                <th style={{ width: "140px" }}>Học phí</th>
                                <th style={{ width: "105px", textAlign: "center" }}>Đăng ký</th>
                                <th style={{ width: "120px" }}>Trạng thái</th>
                                <th style={{ width: "145px" }}>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {courses.map((course) => {
                                const delAction = deleteCourse.bind(null, course.id);
                                const safeImg = sanitizeServiceImageUrl(course.imageUrl);
                                const formatInfo = FORMAT_BADGE_MAP[course.format] ?? FORMAT_BADGE_MAP.OFFLINE;

                                return (
                                    <tr key={course.id}>
                                        <td>
                                            <span
                                                style={{
                                                    background: "#f1f5f9",
                                                    padding: "4px 8px",
                                                    borderRadius: "4px",
                                                    fontWeight: 600,
                                                    fontSize: "0.85rem",
                                                }}
                                            >
                                                {course.order}
                                            </span>
                                        </td>
                                        <td>
                                            <Image
                                                src={safeImg}
                                                alt={course.title}
                                                width={64}
                                                height={46}
                                                unoptimized
                                                style={{
                                                    width: "64px",
                                                    height: "46px",
                                                    objectFit: "cover",
                                                    borderRadius: "6px",
                                                    border: "1px solid #e2e8f0",
                                                }}
                                            />
                                        </td>
                                        <td>
                                            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                                                <strong style={{ fontSize: "0.98rem", color: "#0f172a" }}>
                                                    {course.title}
                                                </strong>
                                                {course.isFeatured && (
                                                    <span
                                                        style={{
                                                            display: "inline-flex",
                                                            alignItems: "center",
                                                            gap: "4px",
                                                            background: "rgba(245, 158, 11, 0.14)",
                                                            color: "#b45309",
                                                            border: "1px solid rgba(245, 158, 11, 0.35)",
                                                            padding: "2px 7px",
                                                            borderRadius: "4px",
                                                            fontSize: "0.75rem",
                                                            fontWeight: 700,
                                                        }}
                                                    >
                                                        <i className="ph-fill ph-star"></i> Nổi bật
                                                    </span>
                                                )}
                                            </div>
                                            <div style={{ fontSize: "0.82rem", color: "#64748b", marginTop: "3px" }}>
                                                <code>/khoa-hoc/{course.slug}</code>
                                                {course.duration && <span> • {course.duration}</span>}
                                            </div>
                                        </td>
                                        <td>
                                            <span
                                                style={{
                                                    display: "inline-block",
                                                    padding: "4px 9px",
                                                    borderRadius: "4px",
                                                    fontSize: "0.78rem",
                                                    fontWeight: 700,
                                                    background: formatInfo.bg,
                                                    color: formatInfo.color,
                                                    border: formatInfo.border,
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                {formatInfo.label}
                                            </span>
                                        </td>
                                        <td>
                                            <strong
                                                style={{
                                                    color: course.price > 0 ? "#059669" : "#475569",
                                                    fontSize: "0.95rem",
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                {formatPriceVnd(course.price)}
                                            </strong>
                                        </td>
                                        <td style={{ textAlign: "center" }}>
                                            <Link
                                                href="/admin/enrollments"
                                                style={{
                                                    display: "inline-flex",
                                                    alignItems: "center",
                                                    gap: "4px",
                                                    padding: "4px 10px",
                                                    borderRadius: "4px",
                                                    background: course._count.enrollments > 0 ? "#ecfdf5" : "#f1f5f9",
                                                    color: course._count.enrollments > 0 ? "#059669" : "#64748b",
                                                    fontWeight: 700,
                                                    fontSize: "0.85rem",
                                                    textDecoration: "none",
                                                }}
                                                title="Xem danh sách học viên đăng ký"
                                            >
                                                <i className="ph ph-users"></i> {course._count.enrollments}
                                            </Link>
                                        </td>
                                        <td>
                                            {course.isActive ? (
                                                <span
                                                    style={{
                                                        display: "inline-flex",
                                                        alignItems: "center",
                                                        gap: "5px",
                                                        padding: "4px 9px",
                                                        borderRadius: "4px",
                                                        fontSize: "0.78rem",
                                                        fontWeight: 700,
                                                        background: "#ecfdf5",
                                                        color: "#059669",
                                                        border: "1px solid #a7f3d0",
                                                    }}
                                                >
                                                    Hoạt động
                                                </span>
                                            ) : (
                                                <span
                                                    style={{
                                                        display: "inline-flex",
                                                        alignItems: "center",
                                                        gap: "5px",
                                                        padding: "4px 9px",
                                                        borderRadius: "4px",
                                                        fontSize: "0.78rem",
                                                        fontWeight: 700,
                                                        background: "#f1f5f9",
                                                        color: "#64748b",
                                                        border: "1px solid #cbd5e1",
                                                    }}
                                                >
                                                    Đang ẩn
                                                </span>
                                            )}
                                        </td>
                                        <td>
                                            <div className="td-actions">
                                                <Link
                                                    href={`/vi/khoa-hoc/${course.slug}`}
                                                    target="_blank"
                                                    className="admin-btn btn-outline"
                                                    style={{ padding: "6px 10px" }}
                                                    title="Xem khóa học trên web"
                                                >
                                                    <i className="ph ph-arrow-square-out"></i>
                                                </Link>
                                                <Link
                                                    href={`/admin/courses/${course.id}`}
                                                    className="admin-btn btn-outline"
                                                    style={{ padding: "6px 10px" }}
                                                    title="Chỉnh sửa khóa học"
                                                >
                                                    <i className="ph ph-pencil-simple"></i>
                                                </Link>
                                                <DeleteButton action={delAction} />
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {courses.length === 0 && (
                                <tr>
                                    <td colSpan={8} style={{ textAlign: "center", padding: "44px 20px", color: "#64748b" }}>
                                        Chưa có khóa học nào trong hệ thống. Nhấn &ldquo;Thêm Khóa học&rdquo; để bắt đầu tạo mới.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

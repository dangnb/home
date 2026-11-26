"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { deleteCourse, toggleCourseFlag } from "../actions";
import { confirmDelete, toastError, toastSuccess } from "@/lib/swalTheme";

export interface CourseRowItem {
    id: string;
    slug: string;
    title: string;
    imageUrl: string;
    price: number;
    duration: string | null;
    format: string;
    isFeatured: boolean;
    isActive: boolean;
    order: number;
    enrollmentsCount: number;
    presentLangs: string[];
}

const FORMAT_BADGE_MAP: Record<string, { label: string; cls: string }> = {
    OFFLINE: { label: "Trực tiếp", cls: "badge-navy" },
    ONLINE: { label: "Trực tuyến", cls: "badge-info" },
    HYBRID: { label: "Kết hợp", cls: "badge-warning" },
};

function formatPriceVnd(price: number): string {
    if (!price || price <= 0) return "Liên hệ";
    return `${new Intl.NumberFormat("vi-VN").format(price)} đ`;
}

type StatusFilter = "ALL" | "ACTIVE" | "FEATURED" | "HIDDEN";

export default function CoursesTableClient({
    courses,
    activeLangs,
}: {
    courses: CourseRowItem[];
    activeLangs: string[];
}) {
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
    const [formatFilter, setFormatFilter] = useState("ALL");
    const [query, setQuery] = useState("");
    const [busyKey, setBusyKey] = useState<string | null>(null);
    const router = useRouter();

    const counts = useMemo(
        () => ({
            ALL: courses.length,
            ACTIVE: courses.filter((c) => c.isActive).length,
            FEATURED: courses.filter((c) => c.isFeatured).length,
            HIDDEN: courses.filter((c) => !c.isActive).length,
        }),
        [courses]
    );

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return courses.filter((c) => {
            if (statusFilter === "ACTIVE" && !c.isActive) return false;
            if (statusFilter === "FEATURED" && !c.isFeatured) return false;
            if (statusFilter === "HIDDEN" && c.isActive) return false;
            if (formatFilter !== "ALL" && c.format !== formatFilter) return false;
            if (!q) return true;
            return (
                c.title.toLowerCase().includes(q) ||
                c.slug.toLowerCase().includes(q) ||
                (c.duration && c.duration.toLowerCase().includes(q))
            );
        });
    }, [courses, statusFilter, formatFilter, query]);

    const handleToggle = async (course: CourseRowItem, field: "isActive" | "isFeatured") => {
        const nextVal = !course[field];
        const key = `${course.id}:${field}`;
        try {
            setBusyKey(key);
            await toggleCourseFlag(course.id, field, nextVal);
            toastSuccess(
                field === "isActive"
                    ? nextVal
                        ? `Đã mở hiển thị khóa học "${course.title}".`
                        : `Đã ẩn khóa học "${course.title}".`
                    : nextVal
                    ? `Đã gắn Nổi bật cho "${course.title}".`
                    : `Đã bỏ gắn Nổi bật cho "${course.title}".`
            );
            router.refresh();
        } catch (err) {
            toastError(err instanceof Error ? err.message : "Cập nhật trạng thái thất bại!");
        } finally {
            setBusyKey(null);
        }
    };

    const handleDelete = async (course: CourseRowItem) => {
        const result = await confirmDelete(
            "Xóa khóa học?",
            `Xóa khóa học "${course.title}" sẽ đồng thời xóa toàn bộ đơn đăng ký thuộc khóa học này. Hành động không thể hoàn tác.`
        );
        if (!result.isConfirmed) return;

        try {
            setBusyKey(`${course.id}:delete`);
            await deleteCourse(course.id);
            toastSuccess("Đã xóa khóa học.");
            router.refresh();
        } catch (err) {
            toastError(err instanceof Error ? err.message : "Xóa khóa học thất bại!");
        } finally {
            setBusyKey(null);
        }
    };

    return (
        <div>
            <div className="admin-toolbar" style={{ padding: "16px 18px 0" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                    <div className="admin-filter-group">
                        {[
                            { key: "ALL" as StatusFilter, label: "Tất cả" },
                            { key: "ACTIVE" as StatusFilter, label: "Hoạt động" },
                            { key: "FEATURED" as StatusFilter, label: "Nổi bật" },
                            { key: "HIDDEN" as StatusFilter, label: "Đang ẩn" },
                        ].map((tab) => (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => setStatusFilter(tab.key)}
                                className={`admin-filter-tab ${statusFilter === tab.key ? "is-active" : ""}`}
                            >
                                <span>{tab.label}</span>
                                <span className="admin-filter-count">{counts[tab.key]}</span>
                            </button>
                        ))}
                    </div>

                    <select
                        className="admin-input"
                        value={formatFilter}
                        onChange={(e) => setFormatFilter(e.target.value)}
                        style={{ width: "auto", height: "34px", padding: "4px 10px", fontSize: "0.82rem" }}
                        aria-label="Lọc theo hình thức đào tạo"
                    >
                        <option value="ALL">Mọi hình thức</option>
                        <option value="OFFLINE">Trực tiếp (Offline)</option>
                        <option value="ONLINE">Trực tuyến (Online)</option>
                        <option value="HYBRID">Kết hợp (Hybrid)</option>
                    </select>
                </div>

                <div className="admin-search-box">
                    <i className="ph ph-magnifying-glass"></i>
                    <input
                        type="search"
                        className="admin-input"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Tìm theo tên khóa học, slug..."
                    />
                </div>
            </div>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th style={{ width: "60px" }}>STT</th>
                            <th style={{ width: "84px" }}>Ảnh</th>
                            <th>Tên Khóa học</th>
                            <th style={{ width: "115px" }}>Hình thức</th>
                            <th style={{ width: "125px" }}>Học phí</th>
                            <th style={{ width: "92px" }}>Ngôn ngữ</th>
                            <th style={{ width: "86px", textAlign: "center" }}>Học viên</th>
                            <th style={{ width: "215px" }}>Hiển thị (Nhấn để đổi)</th>
                            <th style={{ width: "136px", textAlign: "right" }}>Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((course) => {
                            const formatInfo = FORMAT_BADGE_MAP[course.format] ?? FORMAT_BADGE_MAP.OFFLINE;
                            return (
                                <tr key={course.id}>
                                    <td>
                                        <span className="admin-order-pill">{course.order}</span>
                                    </td>
                                    <td>
                                        <Image
                                            src={course.imageUrl}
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
                                        <strong style={{ display: "block", fontSize: "0.94rem", color: "#0f172a" }}>
                                            {course.title}
                                        </strong>
                                        <div style={{ fontSize: "0.79rem", color: "#64748b", marginTop: "3px", display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                                            <span className="admin-code">/{course.slug}</span>
                                            {course.duration && <span>• {course.duration}</span>}
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`admin-badge ${formatInfo.cls}`}>{formatInfo.label}</span>
                                    </td>
                                    <td>
                                        <strong style={{ color: course.price > 0 ? "#059669" : "#475569", whiteSpace: "nowrap" }}>
                                            {formatPriceVnd(course.price)}
                                        </strong>
                                    </td>
                                    <td>
                                        <div className="admin-lang-mini-list">
                                            {activeLangs.map((code) => {
                                                const has = course.presentLangs.includes(code);
                                                return (
                                                    <span key={code} className={`admin-lang-mini ${has ? "" : "is-missing"}`}>
                                                        {code.toUpperCase()}
                                                    </span>
                                                );
                                            })}
                                        </div>
                                    </td>
                                    <td style={{ textAlign: "center" }}>
                                        <Link
                                            href="/admin/enrollments"
                                            className={`admin-badge ${course.enrollmentsCount > 0 ? "badge-success" : "badge-neutral"}`}
                                            style={{ textDecoration: "none" }}
                                        >
                                            <i className="ph ph-users"></i> {course.enrollmentsCount}
                                        </Link>
                                    </td>
                                    <td>
                                        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                                            <button
                                                type="button"
                                                disabled={busyKey === `${course.id}:isActive`}
                                                onClick={() => handleToggle(course, "isActive")}
                                                className={`admin-toggle-chip ${course.isActive ? "is-on" : ""}`}
                                            >
                                                <i className={course.isActive ? "ph-fill ph-check-circle" : "ph ph-eye-slash"}></i>
                                                {course.isActive ? "Hoạt động" : "Đang ẩn"}
                                            </button>
                                            <button
                                                type="button"
                                                disabled={busyKey === `${course.id}:isFeatured`}
                                                onClick={() => handleToggle(course, "isFeatured")}
                                                className={`admin-toggle-chip ${course.isFeatured ? "is-featured" : ""}`}
                                                title="Gắn nổi bật trên Trang chủ"
                                            >
                                                <i className={course.isFeatured ? "ph-fill ph-star" : "ph ph-star"}></i>
                                                Nổi bật
                                            </button>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="td-actions td-actions-right">
                                            <Link
                                                href={`/vi/khoa-hoc/${course.slug}`}
                                                target="_blank"
                                                className="admin-btn btn-outline admin-icon-btn"
                                                title="Xem khóa học trên website"
                                            >
                                                <i className="ph ph-arrow-square-out"></i>
                                            </Link>
                                            <Link
                                                href={`/admin/courses/${course.id}`}
                                                className="admin-btn btn-outline admin-icon-btn"
                                                title="Chỉnh sửa khóa học"
                                            >
                                                <i className="ph ph-pencil-simple"></i>
                                            </Link>
                                            <button
                                                type="button"
                                                disabled={busyKey === `${course.id}:delete`}
                                                onClick={() => handleDelete(course)}
                                                className="admin-btn btn-danger admin-icon-btn"
                                                title="Xóa khóa học"
                                                aria-label="Xóa khóa học"
                                            >
                                                <i
                                                    className={
                                                        busyKey === `${course.id}:delete`
                                                            ? "ph ph-spinner ph-spin"
                                                            : "ph ph-trash"
                                                    }
                                                ></i>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                        {filtered.length === 0 && (
                            <tr>
                                <td colSpan={9}>
                                    <div className="admin-empty-state">
                                        <i className="ph ph-graduation-cap"></i>
                                        Không tìm thấy khóa học nào phù hợp.
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deleteEnrollment, updateEnrollmentStatus } from "../actions";
import { confirmDelete, toastError, toastSuccess } from "@/lib/swalTheme";

export interface EnrollmentRow {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    company: string | null;
    attendees: number;
    note: string | null;
    status: string;
    createdAt: string;
    course: {
        id: string;
        title: string;
        slug: string;
    };
}

type StatusFilter = "ALL" | "NEW" | "CONTACTED" | "CONFIRMED" | "CANCELLED";

const STATUS_OPTIONS: Array<{ value: Exclude<StatusFilter, "ALL">; label: string; bg: string; color: string; border: string }> = [
    { value: "NEW", label: "Mới đăng ký", bg: "#fffbeb", color: "#b45309", border: "#fde68a" },
    { value: "CONTACTED", label: "Đã liên hệ", bg: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe" },
    { value: "CONFIRMED", label: "Đã xác nhận", bg: "#ecfdf5", color: "#047857", border: "#a7f3d0" },
    { value: "CANCELLED", label: "Đã hủy", bg: "#fef2f2", color: "#b91c1c", border: "#fecaca" },
];

const STATUS_STYLE_MAP = Object.fromEntries(STATUS_OPTIONS.map((opt) => [opt.value, opt]));

const DATE_FORMATTER = new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
});

function formatDateTime(isoString: string): string {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "—";
    return DATE_FORMATTER.format(date);
}

export default function EnrollmentTableAction({ enrollments }: { enrollments: EnrollmentRow[] }) {
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
    const [loadingId, setLoadingId] = useState<string | null>(null);
    const router = useRouter();

    const filterCounts = useMemo(() => {
        const counts: Record<StatusFilter, number> = {
            ALL: enrollments.length,
            NEW: 0,
            CONTACTED: 0,
            CONFIRMED: 0,
            CANCELLED: 0,
        };
        enrollments.forEach((item) => {
            if (item.status === "NEW" || item.status === "CONTACTED" || item.status === "CONFIRMED" || item.status === "CANCELLED") {
                counts[item.status] += 1;
            }
        });
        return counts;
    }, [enrollments]);

    const filteredEnrollments = useMemo(() => {
        if (statusFilter === "ALL") return enrollments;
        return enrollments.filter((item) => item.status === statusFilter);
    }, [enrollments, statusFilter]);

    const handleStatusChange = async (id: string, nextStatus: string) => {
        try {
            setLoadingId(id);
            await updateEnrollmentStatus(id, nextStatus);
            toastSuccess("Cập nhật trạng thái đăng ký thành công!");
            router.refresh();
        } catch (e) {
            toastError(e instanceof Error ? e.message : "Lỗi cập nhật trạng thái!");
        } finally {
            setLoadingId(null);
        }
    };

    const handleDelete = async (id: string, fullName: string) => {
        const result = await confirmDelete(
            "Xóa đơn đăng ký học viên?",
            `Bạn có chắc muốn xóa đăng ký của học viên "${fullName}"? Hành động này không thể hoàn tác.`
        );

        if (!result.isConfirmed) return;

        try {
            setLoadingId(id);
            await deleteEnrollment(id);
            toastSuccess("Đã xóa đơn đăng ký thành công!");
            router.refresh();
        } catch (e) {
            toastError(e instanceof Error ? e.message : "Lỗi xóa đơn đăng ký!");
        } finally {
            setLoadingId(null);
        }
    };

    const filterTabs: Array<{ key: StatusFilter; label: string }> = [
        { key: "ALL", label: "Tất cả" },
        { key: "NEW", label: "Mới đăng ký" },
        { key: "CONTACTED", label: "Đã liên hệ" },
        { key: "CONFIRMED", label: "Đã xác nhận" },
        { key: "CANCELLED", label: "Đã hủy" },
    ];

    return (
        <div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "18px" }}>
                {filterTabs.map((tab) => {
                    const isActive = statusFilter === tab.key;
                    return (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => setStatusFilter(tab.key)}
                            className={`admin-btn ${isActive ? "btn-success" : "btn-outline"}`}
                            style={{ padding: "6px 12px", fontSize: "0.85rem", borderRadius: "6px" }}
                        >
                            {tab.label}
                            <span
                                style={{
                                    padding: "1px 6px",
                                    borderRadius: "4px",
                                    fontSize: "0.75rem",
                                    background: isActive ? "rgba(255,255,255,0.22)" : "#f1f5f9",
                                    color: isActive ? "#ffffff" : "#475569",
                                }}
                            >
                                {filterCounts[tab.key]}
                            </span>
                        </button>
                    );
                })}
            </div>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th style={{ width: "135px" }}>Thời gian</th>
                            <th>Học viên</th>
                            <th>Đơn vị &amp; Số lượng</th>
                            <th>Khóa học</th>
                            <th>Ghi chú</th>
                            <th style={{ width: "165px" }}>Trạng thái</th>
                            <th style={{ width: "76px", textAlign: "right" }}>Xóa</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredEnrollments.map((item) => {
                            const statusStyle = STATUS_STYLE_MAP[item.status] ?? STATUS_OPTIONS[0];
                            const isBusy = loadingId === item.id;

                            return (
                                <tr key={item.id}>
                                    <td style={{ fontSize: "0.84rem", color: "#475569", whiteSpace: "nowrap" }}>
                                        {formatDateTime(item.createdAt)}
                                    </td>
                                    <td>
                                        <div style={{ fontWeight: 700, color: "#0f172a", marginBottom: "3px" }}>
                                            {item.fullName}
                                        </div>
                                        <div style={{ fontSize: "0.84rem", display: "flex", flexDirection: "column", gap: "2px" }}>
                                            <a href={`tel:${item.phone}`} style={{ color: "#059669", fontWeight: 600, textDecoration: "none" }}>
                                                <i className="ph ph-phone"></i> {item.phone}
                                            </a>
                                            <a href={`mailto:${item.email}`} style={{ color: "#475569", textDecoration: "none" }}>
                                                <i className="ph ph-envelope-simple"></i> {item.email}
                                            </a>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ fontWeight: 600, color: "#0f172a", marginBottom: "4px" }}>
                                            {item.company || "Học viên cá nhân"}
                                        </div>
                                        <span
                                            style={{
                                                display: "inline-flex",
                                                alignItems: "center",
                                                gap: "4px",
                                                padding: "2px 8px",
                                                borderRadius: "4px",
                                                background: "#f1f5f9",
                                                color: "#334155",
                                                fontSize: "0.78rem",
                                                fontWeight: 600,
                                            }}
                                        >
                                            <i className="ph ph-users"></i> {item.attendees} học viên
                                        </span>
                                    </td>
                                    <td>
                                        <Link
                                            href={`/vi/khoa-hoc/${item.course.slug}`}
                                            target="_blank"
                                            style={{ color: "#0f172a", fontWeight: 600, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "5px" }}
                                            title="Xem khóa học trên website"
                                        >
                                            <span>{item.course.title}</span>
                                            <i className="ph ph-arrow-square-out" style={{ color: "#059669", fontSize: "14px", flexShrink: 0 }}></i>
                                        </Link>
                                    </td>
                                    <td style={{ maxWidth: "220px", fontSize: "0.86rem", color: "#475569", lineHeight: 1.5 }}>
                                        {item.note ? item.note : <span style={{ color: "#94a3b8" }}>—</span>}
                                    </td>
                                    <td>
                                        <select
                                            disabled={isBusy}
                                            value={item.status}
                                            onChange={(e) => handleStatusChange(item.id, e.target.value)}
                                            className="admin-input"
                                            style={{
                                                padding: "6px 10px",
                                                fontSize: "0.85rem",
                                                fontWeight: 700,
                                                borderRadius: "6px",
                                                backgroundColor: statusStyle.bg,
                                                color: statusStyle.color,
                                                borderColor: statusStyle.border,
                                                cursor: isBusy ? "not-allowed" : "pointer",
                                            }}
                                        >
                                            {STATUS_OPTIONS.map((opt) => (
                                                <option key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </select>
                                    </td>
                                    <td style={{ textAlign: "right" }}>
                                        <button
                                            type="button"
                                            className="admin-btn btn-danger"
                                            style={{ padding: "6px 10px" }}
                                            disabled={isBusy}
                                            onClick={() => handleDelete(item.id, item.fullName)}
                                            title="Xóa đăng ký"
                                        >
                                            <i className={isBusy ? "ph ph-spinner ph-spin" : "ph ph-trash"}></i>
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                        {filteredEnrollments.length === 0 && (
                            <tr>
                                <td colSpan={7} style={{ textAlign: "center", padding: "40px 20px", color: "#64748b" }}>
                                    Không có đơn đăng ký nào phù hợp với bộ lọc hiện tại.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

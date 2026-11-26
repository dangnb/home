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

function escapeCsvCell(value: string | number | null | undefined): string {
    const raw = String(value ?? "").replace(/\r?\n/g, " ");
    const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
    return `"${safe.replace(/"/g, '""')}"`;
}

export default function EnrollmentTableAction({ enrollments }: { enrollments: EnrollmentRow[] }) {
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
    const [query, setQuery] = useState("");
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
        const q = query.trim().toLowerCase();
        return enrollments.filter((item) => {
            if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
            if (!q) return true;
            return (
                item.fullName.toLowerCase().includes(q) ||
                item.phone.toLowerCase().includes(q) ||
                item.email.toLowerCase().includes(q) ||
                (item.company && item.company.toLowerCase().includes(q)) ||
                item.course.title.toLowerCase().includes(q)
            );
        });
    }, [enrollments, statusFilter, query]);

    const handleExportCsv = () => {
        if (filteredEnrollments.length === 0) {
            toastError("Không có dữ liệu phù hợp để xuất CSV.");
            return;
        }
        const headers = [
            "Thời gian",
            "Họ và tên",
            "Số điện thoại",
            "Email",
            "Đơn vị / Công ty",
            "Số lượng học viên",
            "Khóa học",
            "Ghi chú",
            "Trạng thái",
        ];
        const lines = [
            headers.map(escapeCsvCell).join(","),
            ...filteredEnrollments.map((item) =>
                [
                    formatDateTime(item.createdAt),
                    item.fullName,
                    item.phone,
                    item.email,
                    item.company || "Cá nhân",
                    item.attendees,
                    item.course.title,
                    item.note || "",
                    STATUS_STYLE_MAP[item.status]?.label || item.status,
                ]
                    .map(escapeCsvCell)
                    .join(",")
            ),
        ];
        const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `webcare-hoc-vien-dang-ky-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        toastSuccess(`Đã xuất ${filteredEnrollments.length} dòng ra tệp CSV.`);
    };

    const handleStatusChange = async (id: string, nextStatus: string) => {
        try {
            setLoadingId(id);
            await updateEnrollmentStatus(id, nextStatus);
            toastSuccess("Đã cập nhật trạng thái đăng ký.");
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
            `Bạn có chắc muốn xóa đơn đăng ký của "${fullName}"? Hành động này không thể hoàn tác.`
        );

        if (!result.isConfirmed) return;

        try {
            setLoadingId(id);
            await deleteEnrollment(id);
            toastSuccess("Đã xóa đơn đăng ký thành công.");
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
            <div className="admin-toolbar">
                <div className="admin-filter-group">
                    {filterTabs.map((tab) => (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => setStatusFilter(tab.key)}
                            className={`admin-filter-tab ${statusFilter === tab.key ? "is-active" : ""}`}
                        >
                            <span>{tab.label}</span>
                            <span className="admin-filter-count">{filterCounts[tab.key]}</span>
                        </button>
                    ))}
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                    <div className="admin-search-box">
                        <i className="ph ph-magnifying-glass"></i>
                        <input
                            type="search"
                            className="admin-input"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Tìm học viên, SĐT, công ty, khóa học..."
                        />
                    </div>
                    <button type="button" onClick={handleExportCsv} className="admin-btn btn-outline btn-sm">
                        <i className="ph ph-download-simple"></i> Xuất CSV
                    </button>
                </div>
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
                            <th style={{ width: "70px", textAlign: "right" }}>Xóa</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredEnrollments.map((item) => {
                            const statusStyle = STATUS_STYLE_MAP[item.status] ?? STATUS_OPTIONS[0];
                            const isBusy = loadingId === item.id;

                            return (
                                <tr key={item.id}>
                                    <td style={{ fontSize: "0.82rem", color: "#64748b", whiteSpace: "nowrap" }}>
                                        {formatDateTime(item.createdAt)}
                                    </td>
                                    <td>
                                        <div style={{ fontWeight: 700, color: "#0f172a", marginBottom: "3px" }}>
                                            {item.fullName}
                                        </div>
                                        <div style={{ fontSize: "0.82rem", display: "flex", flexDirection: "column", gap: "2px" }}>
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
                                        <span className="admin-badge badge-neutral">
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
                                    <td style={{ maxWidth: "220px", fontSize: "0.85rem", color: "#475569", lineHeight: 1.5 }}>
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
                                                fontSize: "0.82rem",
                                                fontWeight: 700,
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
                                            className="admin-btn btn-danger admin-icon-btn"
                                            disabled={isBusy}
                                            onClick={() => handleDelete(item.id, item.fullName)}
                                            title="Xóa đăng ký"
                                            aria-label="Xóa đăng ký"
                                        >
                                            <i className={isBusy ? "ph ph-spinner ph-spin" : "ph ph-trash"}></i>
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                        {filteredEnrollments.length === 0 && (
                            <tr>
                                <td colSpan={7}>
                                    <div className="admin-empty-state">
                                        <i className="ph ph-user-check"></i>
                                        Không có đơn đăng ký nào phù hợp với bộ lọc hiện tại.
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

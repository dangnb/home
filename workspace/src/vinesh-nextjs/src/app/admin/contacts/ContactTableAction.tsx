"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteContact, markAllContactsRead, toggleContactRead } from "../actions";
import { confirmDelete, toastError, toastSuccess } from "@/lib/swalTheme";

export interface ContactRow {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    message: string;
    isRead: boolean;
    createdAt: string;
}

type ContactFilter = "ALL" | "UNREAD" | "READ";

const DATE_FORMATTER = new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
});

function formatDateTime(iso: string): string {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? "—" : DATE_FORMATTER.format(d);
}

function escapeCsvCell(value: string | null | undefined): string {
    const raw = String(value ?? "").replace(/\r?\n/g, " ");
    const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
    return `"${safe.replace(/"/g, '""')}"`;
}

export default function ContactTableAction({ contacts }: { contacts: ContactRow[] }) {
    const [filter, setFilter] = useState<ContactFilter>("ALL");
    const [query, setQuery] = useState("");
    const [loadingId, setLoadingId] = useState<string | null>(null);
    const [markingAll, setMarkingAll] = useState(false);
    const router = useRouter();

    const counts = useMemo(
        () => ({
            ALL: contacts.length,
            UNREAD: contacts.filter((c) => !c.isRead).length,
            READ: contacts.filter((c) => c.isRead).length,
        }),
        [contacts]
    );

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return contacts.filter((item) => {
            if (filter === "UNREAD" && item.isRead) return false;
            if (filter === "READ" && !item.isRead) return false;
            if (!q) return true;
            return (
                item.name.toLowerCase().includes(q) ||
                item.email.toLowerCase().includes(q) ||
                (item.phone && item.phone.toLowerCase().includes(q)) ||
                item.message.toLowerCase().includes(q)
            );
        });
    }, [contacts, filter, query]);

    const handleMarkAllRead = async () => {
        if (markingAll || counts.UNREAD === 0) return;
        try {
            setMarkingAll(true);
            await markAllContactsRead();
            toastSuccess("Đã đánh dấu tất cả liên hệ là đã đọc.");
            router.refresh();
        } catch (e) {
            toastError(e instanceof Error ? e.message : "Thao tác thất bại!");
        } finally {
            setMarkingAll(false);
        }
    };

    const handleExportCsv = () => {
        if (filtered.length === 0) {
            toastError("Không có dữ liệu phù hợp để xuất CSV.");
            return;
        }
        const headers = ["Thời gian", "Khách hàng", "Email", "Số điện thoại", "Nội dung", "Trạng thái"];
        const lines = [
            headers.map(escapeCsvCell).join(","),
            ...filtered.map((item) =>
                [
                    formatDateTime(item.createdAt),
                    item.name,
                    item.email,
                    item.phone || "",
                    item.message,
                    item.isRead ? "Đã đọc" : "Chưa đọc",
                ]
                    .map(escapeCsvCell)
                    .join(",")
            ),
        ];
        const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `webcare-lien-he-khach-hang-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        toastSuccess(`Đã xuất ${filtered.length} dòng ra tệp CSV.`);
    };

    const handleToggleRead = async (item: ContactRow) => {
        try {
            setLoadingId(item.id);
            await toggleContactRead(item.id, !item.isRead);
            toastSuccess(item.isRead ? "Đã đánh dấu chưa đọc." : "Đã đánh dấu đã đọc.");
            router.refresh();
        } catch (e) {
            toastError(e instanceof Error ? e.message : "Cập nhật trạng thái thất bại!");
        } finally {
            setLoadingId(null);
        }
    };

    const handleDelete = async (item: ContactRow) => {
        const result = await confirmDelete(
            "Xóa thư liên hệ?",
            `Bạn có chắc muốn xóa yêu cầu liên hệ từ "${item.name}"? Hành động này không thể hoàn tác.`
        );
        if (!result.isConfirmed) return;

        try {
            setLoadingId(item.id);
            await deleteContact(item.id);
            toastSuccess("Đã xóa liên hệ thành công.");
            router.refresh();
        } catch (e) {
            toastError(e instanceof Error ? e.message : "Xóa liên hệ thất bại!");
        } finally {
            setLoadingId(null);
        }
    };

    const tabs: Array<{ key: ContactFilter; label: string }> = [
        { key: "ALL", label: "Tất cả" },
        { key: "UNREAD", label: "Chưa đọc" },
        { key: "READ", label: "Đã đọc" },
    ];

    return (
        <div>
            <div className="admin-toolbar">
                <div className="admin-filter-group">
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => setFilter(tab.key)}
                            className={`admin-filter-tab ${filter === tab.key ? "is-active" : ""}`}
                        >
                            <span>{tab.label}</span>
                            <span className="admin-filter-count">{counts[tab.key]}</span>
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
                            placeholder="Tìm theo tên, email, SĐT, nội dung..."
                        />
                    </div>
                    {counts.UNREAD > 0 && (
                        <button
                            type="button"
                            disabled={markingAll}
                            onClick={handleMarkAllRead}
                            className="admin-btn btn-secondary btn-sm"
                        >
                            <i className={markingAll ? "ph ph-spinner ph-spin" : "ph ph-checks"}></i> Đọc tất cả
                        </button>
                    )}
                    <button type="button" onClick={handleExportCsv} className="admin-btn btn-outline btn-sm">
                        <i className="ph ph-download-simple"></i> Xuất CSV
                    </button>
                </div>
            </div>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th style={{ width: "140px" }}>Thời gian</th>
                            <th style={{ width: "220px" }}>Khách hàng</th>
                            <th>Nội dung yêu cầu</th>
                            <th style={{ width: "115px" }}>Trạng thái</th>
                            <th style={{ width: "130px", textAlign: "right" }}>Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((item) => {
                            const isBusy = loadingId === item.id;
                            return (
                                <tr key={item.id} className={!item.isRead ? "is-unread" : ""}>
                                    <td style={{ fontSize: "0.82rem", color: "#64748b", whiteSpace: "nowrap" }}>
                                        {formatDateTime(item.createdAt)}
                                    </td>
                                    <td>
                                        <div style={{ fontWeight: 700, color: "#0f172a", marginBottom: "3px" }}>
                                            {item.name}
                                        </div>
                                        <div style={{ display: "flex", flexDirection: "column", gap: "2px", fontSize: "0.82rem" }}>
                                            <a href={`mailto:${item.email}`} style={{ color: "#334155", textDecoration: "none" }}>
                                                <i className="ph ph-envelope-simple"></i> {item.email}
                                            </a>
                                            {item.phone && (
                                                <a href={`tel:${item.phone}`} style={{ color: "#059669", fontWeight: 600, textDecoration: "none" }}>
                                                    <i className="ph ph-phone"></i> {item.phone}
                                                </a>
                                            )}
                                        </div>
                                    </td>
                                    <td style={{ maxWidth: "420px", fontSize: "0.87rem", color: "#334155", lineHeight: 1.55, whiteSpace: "pre-line" }}>
                                        {item.message}
                                    </td>
                                    <td>
                                        {item.isRead ? (
                                            <span className="admin-badge badge-neutral">Đã đọc</span>
                                        ) : (
                                            <span className="admin-badge badge-success">Chưa đọc</span>
                                        )}
                                    </td>
                                    <td>
                                        <div className="td-actions td-actions-right">
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => handleToggleRead(item)}
                                                className="admin-btn btn-outline admin-icon-btn"
                                                title={item.isRead ? "Đánh dấu chưa đọc" : "Đánh dấu đã đọc"}
                                                aria-label={item.isRead ? "Đánh dấu chưa đọc" : "Đánh dấu đã đọc"}
                                            >
                                                <i className={item.isRead ? "ph ph-envelope-simple" : "ph ph-check"}></i>
                                            </button>
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => handleDelete(item)}
                                                className="admin-btn btn-danger admin-icon-btn"
                                                title="Xóa liên hệ"
                                                aria-label="Xóa liên hệ"
                                            >
                                                <i className={isBusy ? "ph ph-spinner ph-spin" : "ph ph-trash"}></i>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                        {filtered.length === 0 && (
                            <tr>
                                <td colSpan={5}>
                                    <div className="admin-empty-state">
                                        <i className="ph ph-envelope-open"></i>
                                        Không có thư liên hệ nào phù hợp với bộ lọc hiện tại.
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

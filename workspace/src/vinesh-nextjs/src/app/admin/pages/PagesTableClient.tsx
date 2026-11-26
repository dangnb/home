"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deletePage, togglePageActive } from "../actions";
import { confirmDelete, toastError, toastSuccess } from "@/lib/swalTheme";

export interface PageRowItem {
    id: string;
    title: string;
    slug: string;
    isActive: boolean;
    updatedAt: string;
}

const DATE_FMT = new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
});

export default function PagesTableClient({ pages }: { pages: PageRowItem[] }) {
    const [query, setQuery] = useState("");
    const [busyId, setBusyId] = useState<string | null>(null);
    const router = useRouter();

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return pages;
        return pages.filter(
            (p) => p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q)
        );
    }, [pages, query]);

    const handleToggle = async (page: PageRowItem) => {
        try {
            setBusyId(page.id);
            await togglePageActive(page.id, !page.isActive);
            toastSuccess(!page.isActive ? `Đã công khai trang "${page.title}".` : `Đã chuyển "${page.title}" về bản nháp.`);
            router.refresh();
        } catch (err) {
            toastError(err instanceof Error ? err.message : "Cập nhật thất bại!");
        } finally {
            setBusyId(null);
        }
    };

    const handleDelete = async (page: PageRowItem) => {
        const result = await confirmDelete(
            "Xóa trang nội dung?",
            `Bạn có chắc muốn xóa trang "${page.title}"? Hành động này không thể hoàn tác.`
        );
        if (!result.isConfirmed) return;

        try {
            setBusyId(page.id);
            await deletePage(page.id);
            toastSuccess("Đã xóa trang nội dung.");
            router.refresh();
        } catch (err) {
            toastError(err instanceof Error ? err.message : "Xóa trang thất bại!");
        } finally {
            setBusyId(null);
        }
    };

    return (
        <div>
            <div className="admin-toolbar" style={{ padding: "16px 18px 0" }}>
                <span style={{ fontSize: "0.84rem", color: "#64748b", fontWeight: 600 }}>
                    Tổng cộng {filtered.length}/{pages.length} trang nội dung
                </span>
                <div className="admin-search-box">
                    <i className="ph ph-magnifying-glass"></i>
                    <input
                        type="search"
                        className="admin-input"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Tìm theo tiêu đề hoặc slug..."
                    />
                </div>
            </div>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Tiêu đề Trang</th>
                            <th>Đường dẫn (Slug)</th>
                            <th style={{ width: "145px" }}>Trạng thái</th>
                            <th style={{ width: "130px" }}>Cập nhật</th>
                            <th style={{ width: "110px", textAlign: "right" }}>Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((page) => {
                            const isBusy = busyId === page.id;
                            return (
                                <tr key={page.id}>
                                    <td>
                                        <strong style={{ color: "#0f172a" }}>{page.title}</strong>
                                    </td>
                                    <td>
                                        <span className="admin-code">/{page.slug}</span>
                                    </td>
                                    <td>
                                        <button
                                            type="button"
                                            disabled={isBusy}
                                            onClick={() => handleToggle(page)}
                                            className={`admin-toggle-chip ${page.isActive ? "is-on" : ""}`}
                                            title="Nhấn để chuyển Công khai / Bản nháp"
                                        >
                                            <i className={page.isActive ? "ph-fill ph-check-circle" : "ph ph-file-dashed"}></i>
                                            {page.isActive ? "Công khai" : "Bản nháp"}
                                        </button>
                                    </td>
                                    <td style={{ fontSize: "0.84rem", color: "#64748b" }}>
                                        {DATE_FMT.format(new Date(page.updatedAt))}
                                    </td>
                                    <td>
                                        <div className="td-actions td-actions-right">
                                            <Link
                                                href={`/admin/pages/${page.id}`}
                                                className="admin-btn btn-outline admin-icon-btn"
                                                title="Chỉnh sửa trang"
                                            >
                                                <i className="ph ph-pencil-simple"></i>
                                            </Link>
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => handleDelete(page)}
                                                className="admin-btn btn-danger admin-icon-btn"
                                                title="Xóa trang"
                                                aria-label="Xóa trang"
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
                                        <i className="ph ph-file-text"></i>
                                        Chưa có trang nội dung nào phù hợp.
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

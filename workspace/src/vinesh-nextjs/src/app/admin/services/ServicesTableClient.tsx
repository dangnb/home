"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { deleteService } from "../actions";
import { confirmDelete, toastError, toastSuccess } from "@/lib/swalTheme";

export interface ServiceRowItem {
    id: string;
    title: string;
    excerpt: string;
    imageUrl: string;
    linkUrl: string | null;
    order: number;
    categoryId: string | null;
    categoryLabel: string | null;
    presentLangs: string[];
}

interface ServicesTableClientProps {
    services: ServiceRowItem[];
    categories: Array<{ id: string; label: string }>;
    activeLangs: string[];
}

export default function ServicesTableClient({
    services,
    categories,
    activeLangs,
}: ServicesTableClientProps) {
    const [query, setQuery] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("ALL");
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const router = useRouter();

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return services.filter((svc) => {
            if (categoryFilter === "UNCATEGORIZED" && svc.categoryId !== null) return false;
            if (categoryFilter !== "ALL" && categoryFilter !== "UNCATEGORIZED" && svc.categoryId !== categoryFilter) {
                return false;
            }
            if (!q) return true;
            return (
                svc.title.toLowerCase().includes(q) ||
                svc.excerpt.toLowerCase().includes(q) ||
                (svc.categoryLabel && svc.categoryLabel.toLowerCase().includes(q))
            );
        });
    }, [services, query, categoryFilter]);

    const handleDelete = async (svc: ServiceRowItem) => {
        const result = await confirmDelete(
            "Xóa bài viết / dịch vụ?",
            `Bạn có chắc muốn xóa "${svc.title}"? Hành động này không thể hoàn tác.`
        );
        if (!result.isConfirmed) return;

        try {
            setDeletingId(svc.id);
            await deleteService(svc.id);
            toastSuccess("Đã xóa bài viết / dịch vụ.");
            router.refresh();
        } catch (err) {
            toastError(err instanceof Error ? err.message : "Xóa thất bại!");
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div>
            <div className="admin-toolbar" style={{ padding: "16px 18px 0" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                    <select
                        className="admin-input"
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        style={{ width: "auto", minWidth: "210px", height: "36px", padding: "6px 10px", fontSize: "0.84rem" }}
                        aria-label="Lọc theo chuyên mục"
                    >
                        <option value="ALL">Tất cả chuyên mục ({services.length})</option>
                        {categories.map((cat) => {
                            const count = services.filter((s) => s.categoryId === cat.id).length;
                            return (
                                <option key={cat.id} value={cat.id}>
                                    {cat.label} ({count})
                                </option>
                            );
                        })}
                        <option value="UNCATEGORIZED">
                            Chưa phân loại ({services.filter((s) => !s.categoryId).length})
                        </option>
                    </select>

                    <span style={{ fontSize: "0.82rem", color: "#64748b", fontWeight: 600 }}>
                        Hiển thị {filtered.length}/{services.length} mục
                    </span>
                </div>

                <div className="admin-search-box">
                    <i className="ph ph-magnifying-glass"></i>
                    <input
                        type="search"
                        className="admin-input"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Tìm theo tên dịch vụ, mô tả..."
                    />
                </div>
            </div>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th style={{ width: "64px" }}>STT</th>
                            <th style={{ width: "86px" }}>Ảnh</th>
                            <th>Tên Dịch vụ / Bài viết</th>
                            <th style={{ width: "175px" }}>Chuyên mục</th>
                            <th style={{ width: "105px" }}>Ngôn ngữ</th>
                            <th style={{ width: "140px", textAlign: "right" }}>Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((svc) => {
                            const isBusy = deletingId === svc.id;
                            const hasExternalLink = Boolean(
                                svc.linkUrl && svc.linkUrl.trim() !== "" && svc.linkUrl.trim() !== "#"
                            );

                            return (
                                <tr key={svc.id}>
                                    <td>
                                        <span className="admin-order-pill">{svc.order}</span>
                                    </td>
                                    <td>
                                        <Image
                                            src={svc.imageUrl}
                                            alt={svc.title}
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
                                        <strong style={{ display: "block", fontSize: "0.95rem", color: "#0f172a" }}>
                                            {svc.title}
                                        </strong>
                                        <span style={{ fontSize: "0.82rem", color: "#64748b", display: "block", marginTop: "2px" }}>
                                            {svc.excerpt || "Chưa có mô tả chi tiết"}
                                        </span>
                                        {hasExternalLink && (
                                            <span style={{ fontSize: "0.75rem", color: "#059669", fontWeight: 600 }}>
                                                <i className="ph ph-link"></i> {svc.linkUrl}
                                            </span>
                                        )}
                                    </td>
                                    <td>
                                        {svc.categoryLabel ? (
                                            <span className="admin-badge badge-navy">{svc.categoryLabel}</span>
                                        ) : (
                                            <span className="admin-badge badge-neutral">Chưa phân loại</span>
                                        )}
                                    </td>
                                    <td>
                                        <div className="admin-lang-mini-list">
                                            {activeLangs.map((code) => {
                                                const has = svc.presentLangs.includes(code);
                                                return (
                                                    <span
                                                        key={code}
                                                        className={`admin-lang-mini ${has ? "" : "is-missing"}`}
                                                        title={
                                                            has
                                                                ? `Đã có bản dịch ${code.toUpperCase()}`
                                                                : `Chưa có bản dịch ${code.toUpperCase()}`
                                                        }
                                                    >
                                                        {code.toUpperCase()}
                                                    </span>
                                                );
                                            })}
                                        </div>
                                    </td>
                                    <td>
                                        <div className="td-actions td-actions-right">
                                            <Link
                                                href={`/vi/services/${svc.id}`}
                                                target="_blank"
                                                className="admin-btn btn-outline admin-icon-btn"
                                                title="Xem bài viết trên website"
                                            >
                                                <i className="ph ph-arrow-square-out"></i>
                                            </Link>
                                            <Link
                                                href={`/admin/services/${svc.id}`}
                                                className="admin-btn btn-outline admin-icon-btn"
                                                title="Chỉnh sửa"
                                            >
                                                <i className="ph ph-pencil-simple"></i>
                                            </Link>
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => handleDelete(svc)}
                                                className="admin-btn btn-danger admin-icon-btn"
                                                title="Xóa bài viết"
                                                aria-label="Xóa bài viết"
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
                                <td colSpan={6}>
                                    <div className="admin-empty-state">
                                        <i className="ph ph-briefcase"></i>
                                        Không tìm thấy bài viết / dịch vụ nào phù hợp.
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

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { deletePartner, togglePartnerFlag } from "../actions";
import { confirmDelete, toastError, toastSuccess } from "@/lib/swalTheme";

export interface PartnerRowItem {
    id: string;
    name: string;
    logoUrl: string;
    websiteUrl: string | null;
    industry: string | null;
    description: string | null;
    isFeatured: boolean;
    isActive: boolean;
    order: number;
}

type StatusFilter = "ALL" | "ACTIVE" | "FEATURED" | "HIDDEN";

export default function PartnersTableClient({
    partners,
    industries,
}: {
    partners: PartnerRowItem[];
    industries: string[];
}) {
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
    const [industryFilter, setIndustryFilter] = useState("ALL");
    const [query, setQuery] = useState("");
    const [busyKey, setBusyKey] = useState<string | null>(null);
    const router = useRouter();

    const counts = useMemo(
        () => ({
            ALL: partners.length,
            ACTIVE: partners.filter((p) => p.isActive).length,
            FEATURED: partners.filter((p) => p.isFeatured).length,
            HIDDEN: partners.filter((p) => !p.isActive).length,
        }),
        [partners]
    );

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return partners.filter((p) => {
            if (statusFilter === "ACTIVE" && !p.isActive) return false;
            if (statusFilter === "FEATURED" && !p.isFeatured) return false;
            if (statusFilter === "HIDDEN" && p.isActive) return false;
            if (industryFilter !== "ALL" && (p.industry || "") !== industryFilter) return false;
            if (!q) return true;
            return (
                p.name.toLowerCase().includes(q) ||
                (p.industry && p.industry.toLowerCase().includes(q)) ||
                (p.description && p.description.toLowerCase().includes(q))
            );
        });
    }, [partners, statusFilter, industryFilter, query]);

    const handleToggle = async (partner: PartnerRowItem, field: "isActive" | "isFeatured") => {
        const nextVal = !partner[field];
        const key = `${partner.id}:${field}`;
        try {
            setBusyKey(key);
            await togglePartnerFlag(partner.id, field, nextVal);
            toastSuccess(
                field === "isActive"
                    ? nextVal
                        ? `Đã hiển thị đối tác "${partner.name}".`
                        : `Đã tạm ẩn đối tác "${partner.name}".`
                    : nextVal
                    ? `Đã đưa "${partner.name}" lên dải logo Trang chủ.`
                    : `Đã gỡ "${partner.name}" khỏi dải logo Trang chủ.`
            );
            router.refresh();
        } catch (err) {
            toastError(err instanceof Error ? err.message : "Cập nhật trạng thái thất bại!");
        } finally {
            setBusyKey(null);
        }
    };

    const handleDelete = async (partner: PartnerRowItem) => {
        const result = await confirmDelete(
            "Xóa đối tác khỏi danh mục?",
            `Bạn có chắc muốn xóa "${partner.name}"? Hành động này không thể hoàn tác.`
        );
        if (!result.isConfirmed) return;

        try {
            setBusyKey(`${partner.id}:delete`);
            await deletePartner(partner.id);
            toastSuccess("Đã xóa đối tác.");
            router.refresh();
        } catch (err) {
            toastError(err instanceof Error ? err.message : "Xóa đối tác thất bại!");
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
                            { key: "ACTIVE" as StatusFilter, label: "Đang hiển thị" },
                            { key: "FEATURED" as StatusFilter, label: "Tiêu biểu Trang chủ" },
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

                    {industries.length > 0 && (
                        <select
                            className="admin-input"
                            value={industryFilter}
                            onChange={(e) => setIndustryFilter(e.target.value)}
                            style={{ width: "auto", height: "34px", padding: "4px 10px", fontSize: "0.82rem" }}
                            aria-label="Lọc theo lĩnh vực ngành nghề"
                        >
                            <option value="ALL">Tất cả lĩnh vực</option>
                            {industries.map((ind) => (
                                <option key={ind} value={ind}>
                                    {ind}
                                </option>
                            ))}
                        </select>
                    )}
                </div>

                <div className="admin-search-box">
                    <i className="ph ph-magnifying-glass"></i>
                    <input
                        type="search"
                        className="admin-input"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Tìm theo tên đối tác, ngành nghề..."
                    />
                </div>
            </div>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th style={{ width: "60px" }}>STT</th>
                            <th style={{ width: "160px" }}>Logo</th>
                            <th>Đối tác &amp; Phạm vi hợp tác</th>
                            <th style={{ width: "165px" }}>Lĩnh vực</th>
                            <th style={{ width: "220px" }}>Hiển thị (Nhấn để đổi)</th>
                            <th style={{ width: "110px", textAlign: "right" }}>Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((partner) => (
                            <tr key={partner.id}>
                                <td>
                                    <span className="admin-order-pill">{partner.order}</span>
                                </td>
                                <td>
                                    <div
                                        style={{
                                            width: "140px",
                                            height: "46px",
                                            borderRadius: "6px",
                                            border: "1px solid #e2e8f0",
                                            background: "#ffffff",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            padding: "6px 10px",
                                            overflow: "hidden",
                                        }}
                                    >
                                        <Image
                                            src={partner.logoUrl}
                                            alt={partner.name}
                                            width={120}
                                            height={34}
                                            unoptimized
                                            style={{ maxHeight: "34px", width: "auto", objectFit: "contain" }}
                                        />
                                    </div>
                                </td>
                                <td>
                                    <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                                        <strong style={{ fontSize: "0.95rem", color: "#0f172a" }}>{partner.name}</strong>
                                        {partner.websiteUrl && (
                                            <a
                                                href={partner.websiteUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                style={{ color: "#059669", fontSize: "0.78rem", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "3px" }}
                                                title={partner.websiteUrl}
                                            >
                                                <i className="ph ph-globe"></i> Website
                                            </a>
                                        )}
                                    </div>
                                    <p style={{ margin: "3px 0 0", fontSize: "0.82rem", color: "#64748b", maxWidth: "420px", lineHeight: 1.45 }}>
                                        {partner.description
                                            ? partner.description.length > 110
                                                ? `${partner.description.slice(0, 110)}...`
                                                : partner.description
                                            : "Chưa nhập mô tả phạm vi hợp tác"}
                                    </p>
                                </td>
                                <td>
                                    {partner.industry ? (
                                        <span className="admin-badge badge-navy">{partner.industry}</span>
                                    ) : (
                                        <span className="admin-badge badge-neutral">Chưa phân ngành</span>
                                    )}
                                </td>
                                <td>
                                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                                        <button
                                            type="button"
                                            disabled={busyKey === `${partner.id}:isActive`}
                                            onClick={() => handleToggle(partner, "isActive")}
                                            className={`admin-toggle-chip ${partner.isActive ? "is-on" : ""}`}
                                        >
                                            <i className={partner.isActive ? "ph-fill ph-check-circle" : "ph ph-eye-slash"}></i>
                                            {partner.isActive ? "Hiển thị" : "Đang ẩn"}
                                        </button>
                                        <button
                                            type="button"
                                            disabled={busyKey === `${partner.id}:isFeatured`}
                                            onClick={() => handleToggle(partner, "isFeatured")}
                                            className={`admin-toggle-chip ${partner.isFeatured ? "is-featured" : ""}`}
                                            title="Hiển thị trên dải logo Trang chủ"
                                        >
                                            <i className={partner.isFeatured ? "ph-fill ph-star" : "ph ph-star"}></i>
                                            Tiêu biểu
                                        </button>
                                    </div>
                                </td>
                                <td>
                                    <div className="td-actions td-actions-right">
                                        <Link
                                            href={`/admin/partners/${partner.id}`}
                                            className="admin-btn btn-outline admin-icon-btn"
                                            title="Chỉnh sửa đối tác"
                                        >
                                            <i className="ph ph-pencil-simple"></i>
                                        </Link>
                                        <button
                                            type="button"
                                            disabled={busyKey === `${partner.id}:delete`}
                                            onClick={() => handleDelete(partner)}
                                            className="admin-btn btn-danger admin-icon-btn"
                                            title="Xóa đối tác"
                                            aria-label="Xóa đối tác"
                                        >
                                            <i
                                                className={
                                                    busyKey === `${partner.id}:delete`
                                                        ? "ph ph-spinner ph-spin"
                                                        : "ph ph-trash"
                                                }
                                            ></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filtered.length === 0 && (
                            <tr>
                                <td colSpan={6}>
                                    <div className="admin-empty-state">
                                        <i className="ph ph-handshake"></i>
                                        Không tìm thấy đối tác nào phù hợp với bộ lọc hiện tại.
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

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deleteCategory, toggleCategoryFlag } from "../actions";
import { confirmDelete, toastError, toastSuccess } from "@/lib/swalTheme";

export interface CategoryRowItem {
    id: string;
    slug: string;
    title: string;
    order: number;
    isActive: boolean;
    isMenu: boolean;
    parentId: string | null;
    parentTitle: string | null;
    serviceCount: number;
    depth: number;
}

type CatFilter = "ALL" | "MENU" | "HIDDEN";

export default function CategoriesTableClient({ categories }: { categories: CategoryRowItem[] }) {
    const [filter, setFilter] = useState<CatFilter>("ALL");
    const [query, setQuery] = useState("");
    const [busyKey, setBusyKey] = useState<string | null>(null);
    const router = useRouter();

    const counts = useMemo(
        () => ({
            ALL: categories.length,
            MENU: categories.filter((c) => c.isMenu).length,
            HIDDEN: categories.filter((c) => !c.isActive).length,
        }),
        [categories]
    );

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return categories.filter((cat) => {
            if (filter === "MENU" && !cat.isMenu) return false;
            if (filter === "HIDDEN" && cat.isActive) return false;
            if (!q) return true;
            return (
                cat.title.toLowerCase().includes(q) ||
                cat.slug.toLowerCase().includes(q) ||
                (cat.parentTitle && cat.parentTitle.toLowerCase().includes(q))
            );
        });
    }, [categories, filter, query]);

    const handleToggle = async (cat: CategoryRowItem, field: "isActive" | "isMenu") => {
        const nextVal = !cat[field];
        const key = `${cat.id}:${field}`;
        try {
            setBusyKey(key);
            await toggleCategoryFlag(cat.id, field, nextVal);
            toastSuccess(
                field === "isActive"
                    ? nextVal
                        ? `Đã kích hoạt danh mục "${cat.title}".`
                        : `Đã tạm ẩn danh mục "${cat.title}".`
                    : nextVal
                    ? `Đã đưa "${cat.title}" lên Menu Header.`
                    : `Đã gỡ "${cat.title}" khỏi Menu Header.`
            );
            router.refresh();
        } catch (err) {
            toastError(err instanceof Error ? err.message : "Cập nhật thất bại!");
        } finally {
            setBusyKey(null);
        }
    };

    const handleDelete = async (cat: CategoryRowItem) => {
        const result = await confirmDelete(
            "Xóa danh mục?",
            `Bạn có chắc muốn xóa danh mục "${cat.title}"? Danh mục đang chứa bài viết hoặc danh mục con sẽ không thể xóa.`
        );
        if (!result.isConfirmed) return;

        try {
            setBusyKey(`${cat.id}:delete`);
            await deleteCategory(cat.id);
            toastSuccess("Đã xóa danh mục.");
            router.refresh();
        } catch (err) {
            toastError(err instanceof Error ? err.message : "Xóa danh mục thất bại!");
        } finally {
            setBusyKey(null);
        }
    };

    return (
        <div>
            <div className="admin-toolbar" style={{ padding: "16px 18px 0" }}>
                <div className="admin-filter-group">
                    {[
                        { key: "ALL" as CatFilter, label: "Tất cả" },
                        { key: "MENU" as CatFilter, label: "Menu Header" },
                        { key: "HIDDEN" as CatFilter, label: "Đang ẩn" },
                    ].map((tab) => (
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

                <div className="admin-search-box">
                    <i className="ph ph-magnifying-glass"></i>
                    <input
                        type="search"
                        className="admin-input"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Tìm theo tên danh mục, slug..."
                    />
                </div>
            </div>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th style={{ width: "64px" }}>STT</th>
                            <th>Tên Danh mục (Cấu trúc phân cấp)</th>
                            <th>Slug (URL)</th>
                            <th style={{ width: "95px", textAlign: "center" }}>Bài viết</th>
                            <th style={{ width: "225px" }}>Trạng thái &amp; Menu (Nhấn để đổi)</th>
                            <th style={{ width: "110px", textAlign: "right" }}>Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((cat) => (
                            <tr key={cat.id}>
                                <td>
                                    <span className="admin-order-pill">{cat.order}</span>
                                </td>
                                <td>
                                    <div style={{ display: "flex", alignItems: "center", gap: "6px", paddingLeft: `${cat.depth * 20}px` }}>
                                        {cat.depth > 0 && (
                                            <i className="ph ph-arrow-elbow-down-right" style={{ color: "#94a3b8", fontSize: "15px" }}></i>
                                        )}
                                        <strong style={{ color: "#0f172a" }}>{cat.title}</strong>
                                    </div>
                                </td>
                                <td>
                                    <span className="admin-code">/{cat.slug}</span>
                                </td>
                                <td style={{ textAlign: "center" }}>
                                    <span className={`admin-badge ${cat.serviceCount > 0 ? "badge-info" : "badge-neutral"}`}>
                                        {cat.serviceCount}
                                    </span>
                                </td>
                                <td>
                                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                                        <button
                                            type="button"
                                            disabled={busyKey === `${cat.id}:isActive`}
                                            onClick={() => handleToggle(cat, "isActive")}
                                            className={`admin-toggle-chip ${cat.isActive ? "is-on" : ""}`}
                                            title="Nhấn để bật/tắt hiển thị"
                                        >
                                            <i className={cat.isActive ? "ph-fill ph-check-circle" : "ph ph-eye-slash"}></i>
                                            {cat.isActive ? "Hoạt động" : "Đang ẩn"}
                                        </button>
                                        <button
                                            type="button"
                                            disabled={busyKey === `${cat.id}:isMenu`}
                                            onClick={() => handleToggle(cat, "isMenu")}
                                            className={`admin-toggle-chip ${cat.isMenu ? "is-navy" : ""}`}
                                            title="Nhấn để đưa lên/gỡ khỏi Menu Header"
                                        >
                                            <i className="ph ph-navigation-arrow"></i>
                                            {cat.isMenu ? "Menu" : "Không Menu"}
                                        </button>
                                    </div>
                                </td>
                                <td>
                                    <div className="td-actions td-actions-right">
                                        <Link
                                            href={`/admin/categories/${cat.id}`}
                                            className="admin-btn btn-outline admin-icon-btn"
                                            title="Chỉnh sửa danh mục"
                                        >
                                            <i className="ph ph-pencil-simple"></i>
                                        </Link>
                                        <button
                                            type="button"
                                            disabled={busyKey === `${cat.id}:delete`}
                                            onClick={() => handleDelete(cat)}
                                            className="admin-btn btn-danger admin-icon-btn"
                                            title="Xóa danh mục"
                                            aria-label="Xóa danh mục"
                                        >
                                            <i
                                                className={
                                                    busyKey === `${cat.id}:delete`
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
                                        <i className="ph ph-list-dashes"></i>
                                        Không tìm thấy danh mục nào phù hợp.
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

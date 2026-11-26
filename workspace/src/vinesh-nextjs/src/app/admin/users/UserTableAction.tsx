"use client";

import { useMemo, useState } from "react";
import { updateUserRole, deleteUser } from "../actions";
import { useRouter } from "next/navigation";
import { confirmDelete, toastSuccess, toastError } from "@/lib/swalTheme";

interface User {
    id: string;
    email: string | null;
    name: string | null;
    role: string;
}

const ROLE_STYLES: Record<string, { bg: string; color: string; border: string }> = {
    ADMIN: { bg: "#ecfdf5", color: "#047857", border: "#a7f3d0" },
    EDITOR: { bg: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe" },
    USER: { bg: "#f1f5f9", color: "#475569", border: "#cbd5e1" },
};

function getInitials(name: string | null, email: string | null): string {
    const source = (name || email || "U").trim();
    const parts = source.split(/\s+/);
    if (parts.length >= 2) return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    return source.slice(0, 2).toUpperCase();
}

export default function UserTableAction({
    users,
    currentUserId,
}: {
    users: User[];
    currentUserId?: string;
}) {
    const [query, setQuery] = useState("");
    const [loadingId, setLoadingId] = useState<string | null>(null);
    const router = useRouter();

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return users;
        return users.filter(
            (u) =>
                (u.email && u.email.toLowerCase().includes(q)) ||
                (u.name && u.name.toLowerCase().includes(q)) ||
                u.role.toLowerCase().includes(q)
        );
    }, [users, query]);

    const handleRoleChange = async (userId: string, newRole: string) => {
        try {
            setLoadingId(userId);
            await updateUserRole(userId, newRole);
            toastSuccess("Đã cập nhật phân quyền người dùng.");
            router.refresh();
        } catch (e) {
            toastError(e instanceof Error ? e.message : "Lỗi cập nhật phân quyền!");
        } finally {
            setLoadingId(null);
        }
    };

    const handleDelete = async (user: User) => {
        const result = await confirmDelete(
            "Xóa tài khoản người dùng?",
            `Bạn có chắc muốn xóa tài khoản "${user.email || user.name || "này"}"? Hành động này không thể hoàn tác.`
        );

        if (result.isConfirmed) {
            try {
                setLoadingId(user.id);
                await deleteUser(user.id);
                toastSuccess("Đã xóa tài khoản người dùng thành công.");
                router.refresh();
            } catch (e) {
                toastError(e instanceof Error ? e.message : "Lỗi xóa người dùng!");
            } finally {
                setLoadingId(null);
            }
        }
    };

    return (
        <div>
            <div className="admin-toolbar" style={{ padding: "16px 18px 0" }}>
                <span style={{ fontSize: "0.84rem", color: "#64748b", fontWeight: 600 }}>
                    Tổng cộng {filtered.length}/{users.length} tài khoản
                </span>
                <div className="admin-search-box">
                    <i className="ph ph-magnifying-glass"></i>
                    <input
                        type="search"
                        className="admin-input"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Tìm theo email, họ tên, vai trò..."
                    />
                </div>
            </div>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Thành viên</th>
                            <th>Email đăng nhập</th>
                            <th style={{ width: "215px" }}>Vai trò (Role)</th>
                            <th style={{ width: "90px", textAlign: "right" }}>Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((u) => {
                            const style = ROLE_STYLES[u.role] ?? ROLE_STYLES.USER;
                            const isBusy = loadingId === u.id;
                            const isSelf = Boolean(currentUserId && u.id === currentUserId);

                            return (
                                <tr key={u.id}>
                                    <td>
                                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                            <span className={`admin-user-avatar ${u.role === "ADMIN" ? "role-admin" : ""}`}>
                                                {getInitials(u.name, u.email)}
                                            </span>
                                            <div>
                                                <div style={{ fontWeight: 700, color: "#0f172a", display: "flex", alignItems: "center", gap: "6px" }}>
                                                    <span>{u.name || "Chưa cập nhật"}</span>
                                                    {isSelf && <span className="admin-badge badge-success">Bạn</span>}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ fontWeight: 500, color: "#334155" }}>{u.email}</td>
                                    <td>
                                        <select
                                            disabled={isBusy || isSelf}
                                            value={u.role}
                                            onChange={(e) => handleRoleChange(u.id, e.target.value)}
                                            className="admin-input"
                                            title={isSelf ? "Không thể tự thay đổi quyền của chính bạn" : "Đổi vai trò tài khoản"}
                                            style={{
                                                width: "190px",
                                                padding: "6px 10px",
                                                fontSize: "0.82rem",
                                                fontWeight: 700,
                                                backgroundColor: style.bg,
                                                color: style.color,
                                                borderColor: style.border,
                                                cursor: isBusy || isSelf ? "not-allowed" : "pointer",
                                                opacity: isSelf ? 0.78 : 1,
                                            }}
                                        >
                                            <option value="USER">USER (Chỉ xem)</option>
                                            <option value="EDITOR">EDITOR (Biên tập)</option>
                                            <option value="ADMIN">ADMIN (Quản trị)</option>
                                        </select>
                                    </td>
                                    <td style={{ textAlign: "right" }}>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(u)}
                                            disabled={isBusy || isSelf}
                                            className="admin-btn btn-danger admin-icon-btn"
                                            title={isSelf ? "Không thể tự xóa tài khoản đang đăng nhập" : "Xóa người dùng"}
                                            aria-label="Xóa người dùng"
                                        >
                                            <i className={isBusy ? "ph ph-spinner ph-spin" : "ph ph-trash"}></i>
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                        {filtered.length === 0 && (
                            <tr>
                                <td colSpan={4}>
                                    <div className="admin-empty-state">
                                        <i className="ph ph-users"></i>
                                        Không có người dùng nào phù hợp.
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

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createUser } from "../actions";
import FormInput from "@/components/ui/FormInput";
import { toastSuccess } from "@/lib/swalTheme";

export default function CreateUserForm() {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const form = e.currentTarget;
        setLoading(true);
        setError(null);
        const fd = new FormData(form);

        try {
            const res = await createUser(fd);

            if (res?.error) {
                setError(res.error);
            } else {
                toastSuccess("Đã tạo tài khoản người dùng mới.");
                form.reset();
                setOpen(false);
                router.refresh();
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Tạo tài khoản thất bại!");
        } finally {
            setLoading(false);
        }
    }

    if (!open) {
        return (
            <div style={{ marginBottom: "18px" }}>
                <button type="button" onClick={() => setOpen(true)} className="admin-btn btn-primary">
                    <i className="ph ph-user-plus"></i> Thêm Người dùng mới
                </button>
            </div>
        );
    }

    return (
        <div className="admin-card" style={{ marginBottom: "20px", borderLeft: "3px solid #059669" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <h3 className="admin-form-section-title" style={{ margin: 0 }}>
                    <i className="ph ph-user-plus"></i> Tạo Tài khoản mới
                </h3>
                <button
                    type="button"
                    onClick={() => {
                        setOpen(false);
                        setError(null);
                    }}
                    className="admin-btn btn-outline admin-icon-btn"
                    aria-label="Đóng biểu mẫu"
                >
                    <i className="ph ph-x"></i>
                </button>
            </div>

            {error && (
                <div
                    style={{
                        background: "#fef2f2",
                        border: "1px solid #fecaca",
                        color: "#b91c1c",
                        padding: "10px 14px",
                        borderRadius: "6px",
                        marginBottom: "16px",
                        fontSize: "0.86rem",
                        fontWeight: 600,
                    }}
                >
                    <i className="ph ph-warning-circle"></i> {error}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className="admin-form-grid-2">
                    <FormInput
                        label="Email đăng nhập *"
                        type="email"
                        name="email"
                        required
                        placeholder="vidu@webcare.vn"
                    />

                    <FormInput
                        label="Họ và tên hiển thị *"
                        type="text"
                        name="name"
                        required
                        placeholder="Nguyễn Văn A"
                    />

                    <FormInput
                        label="Mật khẩu (tối thiểu 6 ký tự) *"
                        type="password"
                        name="password"
                        required
                        placeholder="••••••••"
                        minLength={6}
                    />

                    <div className="admin-form-group">
                        <label className="admin-label">Vai trò &amp; Quyền hạn</label>
                        <select name="role" className="admin-input" defaultValue="EDITOR">
                            <option value="USER">USER (Thành viên — Không vào Admin)</option>
                            <option value="EDITOR">EDITOR (Biên tập nội dung &amp; Khóa học)</option>
                            <option value="ADMIN">ADMIN (Quản trị viên toàn quyền)</option>
                        </select>
                    </div>
                </div>

                <div className="admin-form-footer" style={{ marginTop: "10px", paddingTop: "14px", justifyContent: "flex-end" }}>
                    <button type="button" onClick={() => setOpen(false)} className="admin-btn btn-outline" disabled={loading}>
                        Hủy bỏ
                    </button>
                    <button type="submit" className="admin-btn btn-primary" disabled={loading}>
                        {loading ? (
                            <>
                                <i className="ph ph-spinner ph-spin"></i> Đang tạo...
                            </>
                        ) : (
                            <>
                                <i className="ph ph-check"></i> Xác nhận Tạo tài khoản
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}

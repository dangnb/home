"use client";

import { signOut } from "next-auth/react";
import { confirmAction } from "@/lib/swalTheme";

export default function LogoutButton() {
    const handleLogout = async () => {
        const result = await confirmAction(
            "Đăng xuất hệ thống?",
            "Bạn có chắc chắn muốn kết thúc phiên làm việc hiện tại?",
            "Đăng xuất"
        );

        if (result.isConfirmed) {
            await signOut({ callbackUrl: "/login" });
        }
    };

    return (
        <button type="button" onClick={handleLogout} className="admin-nav-item danger">
            <i className="ph ph-sign-out"></i>
            <span className="admin-nav-label">Đăng xuất</span>
        </button>
    );
}

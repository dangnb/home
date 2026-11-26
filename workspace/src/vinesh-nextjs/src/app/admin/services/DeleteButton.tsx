"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { confirmDelete, toastError, toastSuccess } from "@/lib/swalTheme";

interface DeleteButtonProps {
    action: () => Promise<unknown> | void;
    title?: string;
    description?: string;
    label?: string;
}

export default function DeleteButton({
    action,
    title = "Xác nhận xóa dữ liệu?",
    description = "Dữ liệu sau khi xóa sẽ không thể khôi phục. Bạn có chắc chắn muốn tiếp tục?",
    label,
}: DeleteButtonProps) {
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleClick = async () => {
        if (loading) return;
        const result = await confirmDelete(title, description);

        if (result.isConfirmed) {
            try {
                setLoading(true);
                await action();
                toastSuccess("Đã xóa dữ liệu thành công.");
                router.refresh();
            } catch (e) {
                toastError(e instanceof Error ? e.message : "Xóa dữ liệu thất bại!");
            } finally {
                setLoading(false);
            }
        }
    };

    return (
        <button
            type="button"
            className={`admin-btn btn-danger ${label ? "btn-sm" : "admin-icon-btn"}`}
            disabled={loading}
            onClick={handleClick}
            title="Xóa"
            aria-label="Xóa"
        >
            <i className={loading ? "ph ph-spinner ph-spin" : "ph ph-trash"}></i>
            {label && <span>{label}</span>}
        </button>
    );
}

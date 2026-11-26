"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toggleSlideActive } from "../actions";
import { toastError, toastSuccess } from "@/lib/swalTheme";

export default function SlideStatusToggle({
    id,
    isActive,
    title,
}: {
    id: string;
    isActive: boolean;
    title: string;
}) {
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleClick = async () => {
        if (loading) return;
        try {
            setLoading(true);
            await toggleSlideActive(id, !isActive);
            toastSuccess(
                !isActive
                    ? `Đã bật hiển thị Slide "${title}".`
                    : `Đã ẩn Slide "${title}".`
            );
            router.refresh();
        } catch (err) {
            toastError(err instanceof Error ? err.message : "Đổi trạng thái Slide thất bại!");
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            type="button"
            disabled={loading}
            onClick={handleClick}
            className={`admin-slide-pill ${isActive ? "is-active" : "is-inactive"}`}
            style={{ border: "none", cursor: loading ? "wait" : "pointer", fontFamily: "inherit" }}
            title="Nhấn để bật hoặc ẩn Slide trên trang chủ"
        >
            <i className={loading ? "ph ph-spinner ph-spin" : isActive ? "ph-fill ph-eye" : "ph ph-eye-slash"}></i>
            <span>{isActive ? "Đang hiển thị" : "Đang ẩn"}</span>
        </button>
    );
}

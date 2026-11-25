"use client";

import { confirmDelete, toastError, toastSuccess } from "@/lib/swalTheme";

export default function DeleteButton({ action }: { action: () => Promise<unknown> | void }) {
    return (
        <button
            type="button"
            className="admin-btn btn-danger"
            style={{ padding: "6px 12px" }}
            onClick={async () => {
                const result = await confirmDelete(
                    "Xóa nha sếp??",
                    "Sếp xóa xong là hệ thống bay màu mục này luôn khỏi tìm đó!"
                );

                if (result.isConfirmed) {
                    try {
                        await action();
                        toastSuccess("Đã xóa bay hơi thành công!");
                    } catch (e) {
                        toastError(e instanceof Error ? e.message : "Xóa thất bại!");
                    }
                }
            }}
        >
            <i className="ph ph-trash"></i>
        </button>
    );
}

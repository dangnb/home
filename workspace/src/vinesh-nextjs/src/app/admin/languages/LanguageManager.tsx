"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteLanguage, saveLanguage, toggleLanguage } from "../actions";
import { confirmDelete, toastError, toastSuccess } from "@/lib/swalTheme";

interface LanguageItem {
    code: string;
    name: string;
    isDefault: boolean;
    isActive: boolean;
}

export default function LanguageManager({ languages }: { languages: LanguageItem[] }) {
    const [submitting, setSubmitting] = useState(false);
    const [busyCode, setBusyCode] = useState<string | null>(null);
    const router = useRouter();

    const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        try {
            setSubmitting(true);
            await saveLanguage(fd);
            toastSuccess("Đã lưu cấu hình ngôn ngữ.");
            form.reset();
            router.refresh();
        } catch (err) {
            toastError(err instanceof Error ? err.message : "Không thể lưu ngôn ngữ!");
        } finally {
            setSubmitting(false);
        }
    };

    const handleToggle = async (lang: LanguageItem) => {
        try {
            setBusyCode(lang.code);
            await toggleLanguage(lang.code, lang.isActive);
            toastSuccess(lang.isActive ? `Đã tắt ngôn ngữ ${lang.name}.` : `Đã bật ngôn ngữ ${lang.name}.`);
            router.refresh();
        } catch (err) {
            toastError(err instanceof Error ? err.message : "Không thể đổi trạng thái ngôn ngữ!");
        } finally {
            setBusyCode(null);
        }
    };

    const handleDelete = async (lang: LanguageItem) => {
        const result = await confirmDelete(
            "Xóa ngôn ngữ?",
            `Bạn có chắc muốn xóa ngôn ngữ "${lang.name}" (${lang.code.toUpperCase()}) khỏi hệ thống?`
        );
        if (!result.isConfirmed) return;

        try {
            setBusyCode(lang.code);
            await deleteLanguage(lang.code);
            toastSuccess(`Đã xóa ngôn ngữ ${lang.name}.`);
            router.refresh();
        } catch (err) {
            toastError(err instanceof Error ? err.message : "Không thể xóa ngôn ngữ!");
        } finally {
            setBusyCode(null);
        }
    };

    return (
        <div className="admin-split-grid">
            {/* Add Language Panel */}
            <div className="admin-card">
                <h2 className="admin-form-section-title">
                    <i className="ph ph-plus-circle"></i> Thêm / Cập nhật Ngôn ngữ
                </h2>
                <form onSubmit={handleAdd}>
                    <div className="admin-form-group">
                        <label className="admin-label">Mã Ngôn ngữ (ISO) *</label>
                        <input
                            type="text"
                            name="code"
                            className="admin-input"
                            required
                            maxLength={5}
                            placeholder="VD: vi, en, ja, ko, zh"
                        />
                        <div className="admin-helper-text">
                            <span>Nhập mã 2 chữ cái (hoặc en-US). Nếu mã đã tồn tại sẽ cập nhật tên.</span>
                        </div>
                    </div>

                    <div className="admin-form-group">
                        <label className="admin-label">Tên hiển thị *</label>
                        <input
                            type="text"
                            name="name"
                            className="admin-input"
                            required
                            placeholder="VD: Tiếng Việt, English, 日本語"
                        />
                    </div>

                    <button type="submit" disabled={submitting} className="admin-btn btn-primary" style={{ width: "100%" }}>
                        {submitting ? (
                            <>
                                <i className="ph ph-spinner ph-spin"></i> Đang lưu...
                            </>
                        ) : (
                            <>
                                <i className="ph ph-floppy-disk"></i> Lưu Ngôn ngữ
                            </>
                        )}
                    </button>
                </form>
            </div>

            {/* List Languages Table */}
            <div className="admin-card admin-card-flush">
                <div className="admin-card-header">
                    <h2 className="admin-card-title">
                        <i className="ph ph-translate"></i> Danh sách Ngôn ngữ ({languages.length})
                    </h2>
                </div>
                <div className="admin-table-container">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th style={{ width: "110px" }}>Mã</th>
                                <th>Tên Ngôn ngữ</th>
                                <th style={{ width: "130px" }}>Trạng thái</th>
                                <th style={{ width: "130px", textAlign: "right" }}>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {languages.map((lang) => {
                                const isBusy = busyCode === lang.code;
                                return (
                                    <tr key={lang.code}>
                                        <td>
                                            <span className="admin-code">{lang.code.toUpperCase()}</span>
                                        </td>
                                        <td>
                                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                <strong style={{ color: "#0f172a" }}>{lang.name}</strong>
                                                {lang.isDefault && <span className="admin-badge badge-info">Mặc định</span>}
                                            </div>
                                        </td>
                                        <td>
                                            {lang.isActive ? (
                                                <span className="admin-badge badge-success">Đang bật</span>
                                            ) : (
                                                <span className="admin-badge badge-neutral">Đã tắt</span>
                                            )}
                                        </td>
                                        <td>
                                            <div className="td-actions td-actions-right">
                                                <button
                                                    type="button"
                                                    disabled={isBusy || (lang.isDefault && lang.isActive)}
                                                    onClick={() => handleToggle(lang)}
                                                    className="admin-btn btn-outline admin-icon-btn"
                                                    title={
                                                        lang.isDefault && lang.isActive
                                                            ? "Không thể tắt ngôn ngữ mặc định"
                                                            : lang.isActive
                                                            ? "Tạm ẩn ngôn ngữ"
                                                            : "Kích hoạt ngôn ngữ"
                                                    }
                                                >
                                                    <i className={isBusy ? "ph ph-spinner ph-spin" : lang.isActive ? "ph ph-eye-slash" : "ph ph-eye"}></i>
                                                </button>

                                                {!lang.isDefault && (
                                                    <button
                                                        type="button"
                                                        disabled={isBusy}
                                                        onClick={() => handleDelete(lang)}
                                                        className="admin-btn btn-danger admin-icon-btn"
                                                        title="Xóa ngôn ngữ"
                                                    >
                                                        <i className="ph ph-trash"></i>
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {languages.length === 0 && (
                                <tr>
                                    <td colSpan={4}>
                                        <div className="admin-empty-state">
                                            <i className="ph ph-translate"></i>
                                            Chưa có ngôn ngữ nào được cấu hình.
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

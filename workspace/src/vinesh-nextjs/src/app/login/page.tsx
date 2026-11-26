"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import "./login.css";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        const res = await signIn("credentials", {
            email,
            password,
            redirect: false,
        });

        if (res?.error) {
            setError("Email hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại.");
            setLoading(false);
            return;
        }

        const rawCallback = new URLSearchParams(window.location.search).get("callbackUrl");
        const safeCallbackUrl =
            rawCallback && rawCallback.startsWith("/") && !rawCallback.startsWith("//") && !rawCallback.includes("\\")
                ? rawCallback
                : "/admin";

        try {
            const sessionRes = await fetch("/api/auth/session");
            const sessionData = sessionRes.ok ? await sessionRes.json() : null;
            const role = sessionData?.user?.role;

            if (role === "ADMIN" || role === "EDITOR") {
                router.push(safeCallbackUrl);
            } else {
                router.push("/vi");
            }
        } catch {
            router.push("/vi");
        }
        router.refresh();
    };

    return (
        <div className="admin-login-page">
            <div className="admin-login-shell">
                <div className="admin-login-card">
                    <div className="admin-login-header">
                        <div className="admin-login-mark">W</div>
                        <h1 className="admin-login-title">WebCare Admin Portal</h1>
                        <p className="admin-login-subtitle">Đăng nhập vào hệ thống quản trị nội dung &amp; đào tạo</p>
                    </div>

                    {error && (
                        <div className="admin-login-alert" role="alert">
                            <i className="ph-fill ph-warning-circle"></i>
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="admin-login-form">
                        <div className="admin-login-field">
                            <label htmlFor="login-email" className="admin-login-label">
                                Email quản trị
                            </label>
                            <div className="admin-login-input-wrap">
                                <i className="ph ph-envelope-simple admin-login-input-icon"></i>
                                <input
                                    id="login-email"
                                    type="email"
                                    className="admin-login-input"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="admin@company.com"
                                    autoComplete="email"
                                    required
                                />
                            </div>
                        </div>

                        <div className="admin-login-field">
                            <label htmlFor="login-password" className="admin-login-label">
                                Mật khẩu
                            </label>
                            <div className="admin-login-input-wrap">
                                <i className="ph ph-lock-simple admin-login-input-icon"></i>
                                <input
                                    id="login-password"
                                    type={showPassword ? "text" : "password"}
                                    className="admin-login-input has-toggle"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Nhập mật khẩu của bạn"
                                    autoComplete="current-password"
                                    required
                                />
                                <button
                                    type="button"
                                    className="admin-login-toggle-pw"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                                >
                                    <i className={showPassword ? "ph ph-eye-slash" : "ph ph-eye"}></i>
                                </button>
                            </div>
                        </div>

                        <button type="submit" disabled={loading} className="admin-login-submit">
                            {loading ? (
                                <>
                                    <i className="ph ph-spinner ph-spin"></i>
                                    <span>Đang xác thực...</span>
                                </>
                            ) : (
                                <>
                                    <i className="ph ph-sign-in"></i>
                                    <span>Đăng nhập Hệ thống</span>
                                </>
                            )}
                        </button>
                    </form>

                    <div className="admin-login-footer">
                        <Link href="/vi" className="admin-login-back">
                            <i className="ph ph-arrow-left"></i> Về trang chủ
                        </Link>
                        <span>Bảo mật bởi NextAuth</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

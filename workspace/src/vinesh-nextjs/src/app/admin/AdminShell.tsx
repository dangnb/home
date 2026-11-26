"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "./LogoutButton";

interface AdminShellProps {
    user: {
        name: string;
        email: string;
        role: string;
    };
    badges: {
        newEnrollments: number;
        unreadContacts: number;
    };
    children: React.ReactNode;
}

interface NavItem {
    href: string;
    label: string;
    icon: string;
    exact?: boolean;
    badge?: number;
    badgeTone?: "amber" | "emerald";
    adminOnly?: boolean;
}

interface NavGroup {
    label: string;
    items: NavItem[];
}

const ROUTE_TITLES: Array<{ match: (path: string) => boolean; title: string }> = [
    { match: (p) => p === "/admin", title: "Tổng quan Hệ thống" },
    { match: (p) => p.startsWith("/admin/services/new"), title: "Thêm Dịch vụ / Bài viết" },
    { match: (p) => p.startsWith("/admin/services/"), title: "Chỉnh sửa Dịch vụ" },
    { match: (p) => p.startsWith("/admin/services"), title: "Quản lý Bài viết & Dịch vụ" },
    { match: (p) => p.startsWith("/admin/categories/new"), title: "Thêm Danh mục" },
    { match: (p) => p.startsWith("/admin/categories/"), title: "Chỉnh sửa Danh mục" },
    { match: (p) => p.startsWith("/admin/categories"), title: "Quản lý Danh mục" },
    { match: (p) => p.startsWith("/admin/slides/new"), title: "Thêm Slider mới" },
    { match: (p) => p.startsWith("/admin/slides/"), title: "Chỉnh sửa Slider" },
    { match: (p) => p.startsWith("/admin/slides"), title: "Quản lý Slider & Băng rôn" },
    { match: (p) => p.startsWith("/admin/pages/new"), title: "Tạo Trang động" },
    { match: (p) => p.startsWith("/admin/pages/"), title: "Chỉnh sửa Trang động" },
    { match: (p) => p.startsWith("/admin/pages"), title: "Quản lý Trang động" },
    { match: (p) => p.startsWith("/admin/partners/new"), title: "Thêm Đối tác mới" },
    { match: (p) => p.startsWith("/admin/partners/"), title: "Chỉnh sửa Đối tác" },
    { match: (p) => p.startsWith("/admin/partners"), title: "Danh mục Đối tác & Khách hàng" },
    { match: (p) => p.startsWith("/admin/courses/new"), title: "Thêm Khóa học mới" },
    { match: (p) => p.startsWith("/admin/courses/"), title: "Chỉnh sửa Khóa học" },
    { match: (p) => p.startsWith("/admin/courses"), title: "Quản lý Khóa học" },
    { match: (p) => p.startsWith("/admin/enrollments"), title: "Học viên Đăng ký" },
    { match: (p) => p.startsWith("/admin/contacts"), title: "Liên hệ Khách hàng" },
    { match: (p) => p.startsWith("/admin/settings"), title: "Cấu hình Website & SEO" },
    { match: (p) => p.startsWith("/admin/languages"), title: "Quản lý Ngôn ngữ" },
    { match: (p) => p.startsWith("/admin/users"), title: "Người dùng & Phân quyền" },
];

function getInitials(name: string, role: string): string {
    const cleaned = name.trim();
    if (!cleaned) return role === "ADMIN" ? "AD" : "ED";
    const parts = cleaned.split(/\s+/);
    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return cleaned.slice(0, 2).toUpperCase();
}

const QUICK_CREATE_ITEMS = [
    { href: "/admin/services/new", label: "Bài viết / Dịch vụ mới", icon: "ph-briefcase" },
    { href: "/admin/courses/new", label: "Khóa học mới", icon: "ph-graduation-cap" },
    { href: "/admin/partners/new", label: "Đối tác mới", icon: "ph-handshake" },
    { href: "/admin/slides/new", label: "Slider / Banner mới", icon: "ph-images" },
    { href: "/admin/categories/new", label: "Danh mục mới", icon: "ph-list-dashes" },
    { href: "/admin/pages/new", label: "Trang nội dung mới", icon: "ph-file-text" },
];

export default function AdminShell({ user, badges, children }: AdminShellProps) {
    const pathname = usePathname();
    const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
    const [quickMenuPath, setQuickMenuPath] = useState<string | null>(null);
    const quickMenuRef = useRef<HTMLDivElement | null>(null);
    const mobileOpen = mobileOpenPath === pathname;
    const quickMenuOpen = quickMenuPath === pathname;

    useEffect(() => {
        if (!quickMenuOpen) return;
        const onClickOutside = (e: MouseEvent) => {
            if (quickMenuRef.current && !quickMenuRef.current.contains(e.target as Node)) {
                setQuickMenuPath(null);
            }
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setQuickMenuPath(null);
        };
        document.addEventListener("mousedown", onClickOutside);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onClickOutside);
            document.removeEventListener("keydown", onKey);
        };
    }, [quickMenuOpen]);

    const isAdmin = user.role === "ADMIN";

    const navGroups: NavGroup[] = [
        {
            label: "Tổng quan",
            items: [
                { href: "/admin", label: "Dashboard", icon: "ph-squares-four", exact: true },
            ],
        },
        {
            label: "Quản lý Nội dung",
            items: [
                { href: "/admin/services", label: "Bài viết & Dịch vụ", icon: "ph-briefcase" },
                { href: "/admin/categories", label: "Danh mục", icon: "ph-list-dashes" },
                { href: "/admin/partners", label: "Đối tác & Khách hàng", icon: "ph-handshake" },
                { href: "/admin/slides", label: "Slider & Băng rôn", icon: "ph-images" },
                { href: "/admin/pages", label: "Trang nội dung", icon: "ph-file-text" },
            ],
        },
        {
            label: "Đào tạo & Khách hàng",
            items: [
                { href: "/admin/courses", label: "Khóa học", icon: "ph-graduation-cap" },
                {
                    href: "/admin/enrollments",
                    label: "Học viên Đăng ký",
                    icon: "ph-user-check",
                    badge: badges.newEnrollments,
                    badgeTone: "amber",
                },
                {
                    href: "/admin/contacts",
                    label: "Liên hệ Khách hàng",
                    icon: "ph-envelope-simple",
                    badge: badges.unreadContacts,
                    badgeTone: "emerald",
                },
            ],
        },
        {
            label: "Hệ thống",
            items: [
                { href: "/admin/settings", label: "Cấu hình Website", icon: "ph-gear" },
                { href: "/admin/languages", label: "Ngôn ngữ", icon: "ph-translate", adminOnly: true },
                { href: "/admin/users", label: "Người dùng", icon: "ph-users", adminOnly: true },
            ],
        },
    ];

    const currentTitle =
        ROUTE_TITLES.find((entry) => entry.match(pathname))?.title ?? "Quản trị Hệ thống";

    const isItemActive = (item: NavItem) => {
        if (item.exact) return pathname === item.href;
        return pathname === item.href || pathname.startsWith(`${item.href}/`);
    };

    const totalPendingLeads = badges.newEnrollments + badges.unreadContacts;

    return (
        <div className="admin-wrapper">
            <div
                className={`admin-sidebar-backdrop ${mobileOpen ? "is-open" : ""}`}
                onClick={() => setMobileOpenPath(null)}
                aria-hidden="true"
            />

            <aside className={`admin-sidebar ${mobileOpen ? "is-open" : ""}`} aria-label="Điều hướng quản trị">
                <div className="admin-sidebar-header">
                    <Link href="/admin" className="admin-brand">
                        <span className="admin-brand-mark">W</span>
                        <span className="admin-brand-text">
                            <span className="admin-brand-title">WEBCARE</span>
                            <span className="admin-brand-subtitle">
                                {isAdmin ? "Quản trị Hệ thống" : "Cổng Biên tập"}
                            </span>
                        </span>
                    </Link>

                    <button
                        type="button"
                        className="admin-sidebar-close"
                        onClick={() => setMobileOpenPath(null)}
                        aria-label="Đóng thanh điều hướng"
                    >
                        <i className="ph ph-x"></i>
                    </button>
                </div>

                <nav className="admin-nav-scroll">
                    {navGroups.map((group) => {
                        const visibleItems = group.items.filter((item) => !item.adminOnly || isAdmin);
                        if (visibleItems.length === 0) return null;

                        return (
                            <div key={group.label} className="admin-nav-group">
                                <div className="admin-nav-group-label">{group.label}</div>
                                {visibleItems.map((item) => {
                                    const active = isItemActive(item);
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className={`admin-nav-item ${active ? "is-active" : ""}`}
                                            aria-current={active ? "page" : undefined}
                                        >
                                            <i className={`ph ${item.icon}`}></i>
                                            <span className="admin-nav-label">{item.label}</span>
                                            {typeof item.badge === "number" && item.badge > 0 && (
                                                <span
                                                    className={`admin-nav-badge ${
                                                        item.badgeTone === "emerald" ? "badge-emerald" : ""
                                                    }`}
                                                >
                                                    {item.badge > 99 ? "99+" : item.badge}
                                                </span>
                                            )}
                                        </Link>
                                    );
                                })}
                            </div>
                        );
                    })}
                </nav>

                <div className="admin-sidebar-footer">
                    <Link href="/vi" className="admin-nav-item" target="_blank" rel="noopener noreferrer">
                        <i className="ph ph-arrow-square-out"></i>
                        <span className="admin-nav-label">Xem Website</span>
                    </Link>
                    <LogoutButton />
                </div>
            </aside>

            <div className="admin-main">
                <header className="admin-topbar">
                    <div className="admin-topbar-left">
                        <button
                            type="button"
                            className="admin-mobile-menu-btn"
                            onClick={() => setMobileOpenPath(pathname)}
                            aria-label="Mở thanh điều hướng"
                        >
                            <i className="ph ph-list"></i>
                        </button>

                        <div className="admin-breadcrumb">
                            <Link href="/admin" className="admin-breadcrumb-root">
                                Admin
                            </Link>
                            <i className="ph ph-caret-right admin-breadcrumb-sep"></i>
                            <span className="admin-breadcrumb-current">{currentTitle}</span>
                        </div>
                    </div>

                    <div className="admin-topbar-right">
                        <div className="admin-quick-create" ref={quickMenuRef}>
                            <button
                                type="button"
                                className="admin-btn btn-primary btn-sm"
                                onClick={() => setQuickMenuPath(quickMenuOpen ? null : pathname)}
                                aria-expanded={quickMenuOpen}
                                aria-haspopup="menu"
                            >
                                <i className="ph ph-plus"></i>
                                <span className="admin-quick-create-label">Tạo mới</span>
                                <i className="ph ph-caret-down" style={{ fontSize: "12px" }}></i>
                            </button>

                            {quickMenuOpen && (
                                <div className="admin-quick-dropdown" role="menu">
                                    <div className="admin-quick-dropdown-header">Tạo nội dung nhanh</div>
                                    {QUICK_CREATE_ITEMS.map((item) => (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            role="menuitem"
                                            className="admin-quick-dropdown-item"
                                            onClick={() => setQuickMenuPath(null)}
                                        >
                                            <i className={`ph ${item.icon}`}></i>
                                            <span>{item.label}</span>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>

                        {totalPendingLeads > 0 && (
                            <Link
                                href={badges.newEnrollments > 0 ? "/admin/enrollments" : "/admin/contacts"}
                                className="admin-topbar-alert"
                                title="Yêu cầu mới cần xử lý"
                            >
                                <i className="ph-fill ph-bell-ringing"></i>
                                <span>{totalPendingLeads} mới</span>
                            </Link>
                        )}

                        <Link
                            href="/vi"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="admin-topbar-quicklink"
                            title="Mở trang chủ công khai"
                        >
                            <i className="ph ph-globe"></i>
                            <span>Xem Website</span>
                        </Link>

                        <div className="admin-user-chip">
                            <div className={`admin-user-avatar ${isAdmin ? "role-admin" : ""}`}>
                                {getInitials(user.name, user.role)}
                            </div>
                            <div className="admin-user-meta">
                                <span className="admin-user-name">
                                    <span>{user.name}</span>
                                    <span className={`admin-role-tag ${!isAdmin ? "role-editor" : ""}`}>
                                        {user.role}
                                    </span>
                                </span>
                                <span className="admin-user-email">{user.email}</span>
                            </div>
                        </div>
                    </div>
                </header>

                <main className="admin-content">{children}</main>
            </div>
        </div>
    );
}

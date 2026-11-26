import type { Metadata } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import AdminShell from "./AdminShell";
import "./admin.css";

export const metadata: Metadata = {
    title: {
        default: "Quản trị Hệ thống",
        template: "%s | WebCare Admin",
    },
    robots: {
        index: false,
        follow: false,
    },
};

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect("/login");
    }

    const role = (session.user as { role?: string })?.role || "USER";

    if (role !== "ADMIN" && role !== "EDITOR") {
        redirect("/vi");
    }

    const [newEnrollments, unreadContacts] = await Promise.all([
        prisma.courseEnrollment.count({ where: { status: "NEW" } }).catch(() => 0),
        prisma.contact.count({ where: { isRead: false } }).catch(() => 0),
    ]);

    return (
        <AdminShell
            user={{
                name: session.user?.name || (role === "ADMIN" ? "Quản trị viên" : "Biên tập viên"),
                email: session.user?.email || "",
                role,
            }}
            badges={{
                newEnrollments,
                unreadContacts,
            }}
        >
            {children}
        </AdminShell>
    );
}

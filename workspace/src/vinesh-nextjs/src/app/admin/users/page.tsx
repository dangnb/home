import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import UserTableAction from "./UserTableAction";
import CreateUserForm from "./CreateUserForm";

export default async function UsersPage() {
    const session = await getServerSession(authOptions);
    const sessionUser = session?.user as { id?: string; role?: string } | undefined;
    const role = sessionUser?.role;

    if (role !== "ADMIN") {
        redirect("/admin");
    }

    const users = await prisma.user
        .findMany({
            select: { id: true, email: true, name: true, role: true },
            orderBy: { email: "asc" },
        })
        .catch(() => []);

    return (
        <div className="admin-container-large">
            <div className="admin-page-header">
                <div className="admin-page-header-left">
                    <h1 className="admin-page-title">Người dùng &amp; Phân quyền</h1>
                    <p className="admin-page-subtitle">
                        Quản lý tài khoản quản trị viên, biên tập viên và thiết lập quyền truy cập hệ thống.
                    </p>
                </div>
            </div>

            <CreateUserForm />

            <div className="admin-card admin-card-flush">
                <UserTableAction users={users} currentUserId={sessionUser?.id} />
            </div>
        </div>
    );
}

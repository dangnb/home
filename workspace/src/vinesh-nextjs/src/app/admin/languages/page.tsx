import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import LanguageManager from "./LanguageManager";

export default async function LanguagesPage() {
    const session = await getServerSession(authOptions);
    const role = (session?.user as { role?: string } | undefined)?.role;

    if (role !== "ADMIN") {
        redirect("/admin");
    }

    const languages = await prisma.language
        .findMany({
            select: { code: true, name: true, isDefault: true, isActive: true },
            orderBy: [{ isDefault: "desc" }, { code: "asc" }],
        })
        .catch(() => []);

    return (
        <div className="admin-container-large">
            <div className="admin-page-header">
                <div className="admin-page-header-left">
                    <h1 className="admin-page-title">Quản lý Ngôn ngữ</h1>
                    <p className="admin-page-subtitle">
                        Thêm, bật/tắt hoặc quản lý các mã ngôn ngữ được hỗ trợ trên toàn bộ website.
                    </p>
                </div>
            </div>

            <LanguageManager languages={languages} />
        </div>
    );
}

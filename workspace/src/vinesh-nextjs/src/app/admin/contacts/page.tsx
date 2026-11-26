import prisma from "@/lib/prisma";
import ContactTableAction, { ContactRow } from "./ContactTableAction";

export default async function AdminContactsPage() {
    const rawContacts = await prisma.contact
        .findMany({
            orderBy: { createdAt: "desc" },
        })
        .catch(() => []);

    const contacts: ContactRow[] = rawContacts.map((c) => ({
        id: c.id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        message: c.message,
        isRead: c.isRead,
        createdAt: c.createdAt.toISOString(),
    }));

    const unreadCount = contacts.filter((c) => !c.isRead).length;
    const readCount = contacts.length - unreadCount;

    return (
        <div className="admin-container-large">
            <div className="admin-page-header">
                <div className="admin-page-header-left">
                    <h1 className="admin-page-title">Quản lý Liên hệ Khách hàng</h1>
                    <p className="admin-page-subtitle">
                        Tiếp nhận, phân loại và theo dõi các yêu cầu tư vấn gửi từ biểu mẫu liên hệ trên website.
                    </p>
                </div>
            </div>

            <div className="admin-stat-grid">
                <div className="admin-stat-card">
                    <div className="admin-stat-icon tone-navy">
                        <i className="ph-fill ph-tray"></i>
                    </div>
                    <div className="admin-stat-info">
                        <h3 className="admin-stat-label">Tổng số liên hệ</h3>
                        <p className="admin-stat-value">{contacts.length}</p>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon tone-emerald">
                        <i className="ph-fill ph-envelope-simple"></i>
                    </div>
                    <div className="admin-stat-info">
                        <h3 className="admin-stat-label">Chưa đọc</h3>
                        <p className="admin-stat-value">{unreadCount}</p>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon tone-info">
                        <i className="ph-fill ph-envelope-open"></i>
                    </div>
                    <div className="admin-stat-info">
                        <h3 className="admin-stat-label">Đã xử lý / Đọc</h3>
                        <p className="admin-stat-value">{readCount}</p>
                    </div>
                </div>
            </div>

            <div className="admin-card">
                <ContactTableAction contacts={contacts} />
            </div>
        </div>
    );
}

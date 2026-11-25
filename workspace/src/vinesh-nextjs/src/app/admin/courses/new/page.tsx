import prisma from "@/lib/prisma";
import Link from "next/link";
import CourseForm from "../CourseForm";

export default async function NewCoursePage() {
    const langRecords = await prisma.language
        .findMany({ where: { isActive: true }, orderBy: { code: "asc" } })
        .catch(() => []);
    const languages = langRecords.length > 0 ? langRecords.map((l) => l.code) : ["vi", "en"];
    languages.sort((a, b) => (a === "vi" ? -1 : b === "vi" ? 1 : 0));

    return (
        <div className="admin-container">
            <div className="admin-page-header">
                <div>
                    <Link
                        href="/admin/courses"
                        style={{
                            color: "#64748b",
                            textDecoration: "none",
                            fontSize: "0.9rem",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "5px",
                        }}
                    >
                        <i className="ph ph-arrow-left"></i> Quay lại danh sách khóa học
                    </Link>
                    <h1 className="admin-page-title" style={{ marginTop: "8px" }}>
                        Thêm Khóa học Mới
                    </h1>
                </div>
            </div>

            <CourseForm languages={languages} />
        </div>
    );
}

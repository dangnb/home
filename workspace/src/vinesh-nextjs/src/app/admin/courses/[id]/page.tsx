import prisma from "@/lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";
import CourseForm from "../CourseForm";

export default async function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const course = await prisma.course.findUnique({ where: { id } }).catch(() => null);

    if (!course) {
        redirect("/admin/courses");
    }

    const langRecords = await prisma.language
        .findMany({ where: { isActive: true }, orderBy: { code: "asc" } })
        .catch(() => []);
    const languages = langRecords.length > 0 ? langRecords.map((l) => l.code) : ["vi", "en"];
    languages.sort((a, b) => (a === "vi" ? -1 : b === "vi" ? 1 : 0));

    let translations: Record<string, Record<string, string>> = {};
    if (course.translations) {
        try {
            const parsed: unknown = JSON.parse(course.translations);
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
                translations = parsed as Record<string, Record<string, string>>;
            }
        } catch {
            translations = {};
        }
    }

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
                        Chỉnh sửa Khóa học
                    </h1>
                </div>
            </div>

            <CourseForm course={course} languages={languages} translations={translations} />
        </div>
    );
}

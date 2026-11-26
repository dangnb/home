import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import CourseForm from "../CourseForm";

export default async function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const [course, langRecords] = await Promise.all([
        prisma.course.findUnique({ where: { id } }).catch(() => null),
        prisma.language
            .findMany({ where: { isActive: true }, orderBy: [{ isDefault: "desc" }, { code: "asc" }] })
            .catch(() => []),
    ]);

    if (!course) {
        redirect("/admin/courses");
    }

    const languages = langRecords.length > 0 ? langRecords.map((l) => l.code) : ["vi", "en"];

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

    return <CourseForm course={course} languages={languages} translations={translations} />;
}

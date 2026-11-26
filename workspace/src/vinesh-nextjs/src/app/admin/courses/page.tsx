import prisma from "@/lib/prisma";
import { sanitizeServiceImageUrl } from "@/lib/queries";
import Link from "next/link";
import CoursesTableClient, { CourseRowItem } from "./CoursesTableClient";

export default async function AdminCoursesPage() {
    const [courses, langRecords] = await Promise.all([
        prisma.course
            .findMany({
                orderBy: [{ order: "asc" }, { createdAt: "desc" }],
                include: {
                    _count: {
                        select: { enrollments: true },
                    },
                },
            })
            .catch(() => []),
        prisma.language
            .findMany({ where: { isActive: true }, orderBy: [{ isDefault: "desc" }, { code: "asc" }] })
            .catch(() => []),
    ]);

    const activeLangs = langRecords.length > 0 ? langRecords.map((l) => l.code) : ["vi", "en"];

    const rows: CourseRowItem[] = courses.map((course) => {
        const presentLangs = new Set<string>();
        if (course.title?.trim()) presentLangs.add("vi");
        if (course.translations) {
            try {
                const parsed = JSON.parse(course.translations) as Record<string, { title?: string }>;
                Object.entries(parsed).forEach(([code, val]) => {
                    if (val?.title?.trim()) presentLangs.add(code);
                });
            } catch {
                // ignore malformed JSON
            }
        }

        return {
            id: course.id,
            slug: course.slug,
            title: course.title,
            imageUrl: sanitizeServiceImageUrl(course.imageUrl),
            price: course.price,
            duration: course.duration,
            format: course.format,
            isFeatured: course.isFeatured,
            isActive: course.isActive,
            order: course.order,
            enrollmentsCount: course._count.enrollments,
            presentLangs: Array.from(presentLangs),
        };
    });

    return (
        <div className="admin-container-large">
            <div className="admin-page-header">
                <div className="admin-page-header-left">
                    <h1 className="admin-page-title">Quản lý Khóa học</h1>
                    <p className="admin-page-subtitle">
                        Quản lý chương trình huấn luyện, học phí, trạng thái nổi bật và tiến độ biên dịch đa ngôn ngữ.
                    </p>
                </div>
                <Link href="/admin/courses/new" className="admin-btn btn-primary">
                    <i className="ph ph-plus-circle"></i> Thêm Khóa học
                </Link>
            </div>

            <div className="admin-card admin-card-flush">
                <CoursesTableClient courses={rows} activeLangs={activeLangs} />
            </div>
        </div>
    );
}

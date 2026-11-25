export const revalidate = 60;

import type { Metadata } from "next";
import Link from "next/link";
import {
  getActiveLanguages,
  getAllActiveCourses,
  sanitizeServiceImageUrl,
} from "@/lib/queries";
import CoursesCatalog from "@/components/CoursesCatalog";
import "@/components/Courses.css";

export async function generateStaticParams() {
  const activeLangs = await getActiveLanguages();
  return activeLangs.length > 0
    ? activeLangs.map((l) => ({ lang: l.code }))
    : [{ lang: "vi" }, { lang: "en" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const isVi = lang === "vi";
  const title = isVi ? "Khóa học đào tạo" : "Training Courses";
  const description = isVi
    ? "Danh sách các khóa huấn luyện An toàn Vệ sinh Lao động, Sơ cấp cứu, PCCC và chuyên gia đánh giá ISO chuẩn quy định tại WebCare."
    : "Explore Occupational Safety & Health, First Aid, Fire Fighting, and ISO Internal Auditor training courses at WebCare.";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
    },
  };
}

export default async function CoursesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const isVi = lang === "vi";

  const rawCourses = await getAllActiveCourses();
  const sanitizedCourses = rawCourses.map((course) => ({
    ...course,
    imageUrl: sanitizeServiceImageUrl(course.imageUrl),
  }));

  return (
    <main className="courses-page-wrapper">
      <section className="courses-hero">
        <div className="courses-hero-inner">
          <nav className="courses-breadcrumb" aria-label="Breadcrumb">
            <Link href={`/${lang}`}>{isVi ? "Trang chủ" : "Home"}</Link>
            <span className="separator">/</span>
            <span className="current">{isVi ? "Khóa học" : "Courses"}</span>
          </nav>

          <h1 className="courses-hero-title">
            {isVi
              ? "Khóa Học Đào Tạo Chuyên Sâu"
              : "Professional Training Courses"}
          </h1>
          <p className="courses-hero-subtitle">
            {isVi
              ? "Chương trình huấn luyện thực tiễn dành cho doanh nghiệp & cá nhân: An toàn Lao động Nhóm 1–6, Sơ cấp cứu, PCCC và hệ thống quản lý ISO."
              : "Practical training programs for enterprises and professionals: Occupational Safety Groups 1–6, First Aid, Fire Safety, and ISO management systems."}
          </p>
        </div>
      </section>

      <section className="courses-catalog-section">
        <div className="container">
          <CoursesCatalog courses={sanitizedCourses} lang={lang} />
        </div>
      </section>
    </main>
  );
}

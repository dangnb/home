export const revalidate = 60;

import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  getActiveLanguages,
  getAllActiveCourses,
  getCourseBySlug,
  getSettingsMap,
  sanitizeServiceImageUrl,
} from "@/lib/queries";
import { getTranslation, sanitizeHtml, stripHtml } from "@/lib/utils";
import { buildAlternates, buildBreadcrumbJsonLd, getOgLocale, safeJsonLd, toAbsoluteUrl } from "@/lib/seo";
import ReadingProgressBar from "@/components/ui/ReadingProgressBar";
import EnrollmentForm from "@/components/EnrollmentForm";
import "@/components/Courses.css";

function formatCoursePrice(price: number, lang: string): string {
  if (price > 0) {
    return `${new Intl.NumberFormat("vi-VN").format(price)} đ`;
  }
  return lang === "vi" ? "Liên hệ báo giá" : "Contact for quote";
}

function getFormatMeta(format: string, lang: string) {
  const isVi = lang === "vi";
  switch ((format || "OFFLINE").toUpperCase()) {
    case "ONLINE":
      return {
        label: isVi ? "Trực tuyến" : "Online",
        className: "course-format-online",
        icon: "ph-fill ph-monitor-play",
      };
    case "HYBRID":
      return {
        label: isVi ? "Kết hợp" : "Hybrid",
        className: "course-format-hybrid",
        icon: "ph-fill ph-arrows-left-right",
      };
    case "OFFLINE":
    default:
      return {
        label: isVi ? "Trực tiếp" : "On-site",
        className: "course-format-offline",
        icon: "ph-fill ph-buildings",
      };
  }
}

export async function generateStaticParams() {
  const [activeLangs, activeCourses] = await Promise.all([
    getActiveLanguages(),
    getAllActiveCourses(),
  ]);

  const langs =
    activeLangs.length > 0 ? activeLangs.map((l) => l.code) : ["vi", "en"];

  const params: { lang: string; slug: string }[] = [];
  for (const lang of langs) {
    for (const course of activeCourses) {
      params.push({ lang, slug: course.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const [course, activeLangs] = await Promise.all([
    getCourseBySlug(slug),
    getActiveLanguages(),
  ]);

  if (!course) {
    notFound();
  }

  const isVi = lang === "vi";
  const title =
    getTranslation(course.translations, lang, "title") || course.title;
  const rawDescription =
    getTranslation(course.translations, lang, "summary") ||
    course.summary ||
    getTranslation(course.translations, lang, "content") ||
    course.content ||
    "";
  const description =
    stripHtml(rawDescription).slice(0, 160) ||
    (isVi
      ? "Chương trình đào tạo chuyên nghiệp tại WebCare."
      : "Professional training course at WebCare.");

  const alternates = buildAlternates(lang, `/khoa-hoc/${slug}`, activeLangs.map((l) => l.code));
  const absImg = toAbsoluteUrl(sanitizeServiceImageUrl(course.imageUrl));

  return {
    title,
    description,
    alternates,
    openGraph: {
      title: `${title} | WebCare`,
      description,
      url: alternates.canonical as string,
      locale: getOgLocale(lang),
      type: "article",
      images: [{ url: absImg, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | WebCare`,
      description,
      images: [absImg],
    },
  };
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  const isVi = lang === "vi";

  const [course, allCourses, settings] = await Promise.all([
    getCourseBySlug(slug),
    getAllActiveCourses(),
    getSettingsMap(),
  ]);

  if (!course) {
    notFound();
  }

  const displayTitle =
    getTranslation(course.translations, lang, "title") || course.title;
  const displaySummary =
    getTranslation(course.translations, lang, "summary") ||
    course.summary ||
    "";
  const displayContent =
    getTranslation(course.translations, lang, "content") ||
    course.content ||
    "";
  const displayDuration =
    getTranslation(course.translations, lang, "duration") ||
    course.duration ||
    "";
  const displaySchedule =
    getTranslation(course.translations, lang, "schedule") ||
    course.schedule ||
    "";
  const displayCertificate =
    getTranslation(course.translations, lang, "certificate") ||
    course.certificate ||
    "";

  const safeImageUrl = sanitizeServiceImageUrl(course.imageUrl);
  const safeSyllabusHtml = sanitizeHtml(displayContent);
  const hasHtmlSyllabus = /<[a-z][\s\S]*>/i.test(safeSyllabusHtml);
  const formatMeta = getFormatMeta(course.format, lang);
  const priceText = formatCoursePrice(course.price, lang);

  const phone = settings.phone || "0984 929 693";
  const cleanPhone = phone.replace(/\s+/g, "");

  const relatedCourses = allCourses
    .filter((item) => item.id !== course.id)
    .slice(0, 3);

  const courseMode =
    course.format === "ONLINE"
      ? "online"
      : course.format === "HYBRID"
      ? "blended"
      : "onsite";

  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    "name": displayTitle,
    "description": stripHtml(displaySummary || displayContent).slice(0, 260),
    "image": toAbsoluteUrl(safeImageUrl),
    "inLanguage": lang,
    "provider": {
      "@type": "Organization",
      "name": settings.siteName || "WebCare",
    },
    "hasCourseInstance": {
      "@type": "CourseInstance",
      "courseMode": courseMode,
    },
    ...(course.price > 0
      ? {
          "offers": {
            "@type": "Offer",
            "price": course.price,
            "priceCurrency": "VND",
            "availability": "https://schema.org/InStock",
          },
        }
      : {}),
  };

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: isVi ? "Trang chủ" : "Home", path: `/${lang}` },
    { name: isVi ? "Khóa học" : "Courses", path: `/${lang}/khoa-hoc` },
    { name: displayTitle, path: `/${lang}/khoa-hoc/${course.slug}` },
  ]);

  return (
    <main className="course-detail-wrapper">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(courseJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }} />
      <ReadingProgressBar />

      <section className="course-detail-hero">
        <div className="container">
          <nav className="courses-breadcrumb" aria-label="Breadcrumb">
            <Link href={`/${lang}`}>{isVi ? "Trang chủ" : "Home"}</Link>
            <span className="separator">/</span>
            <Link href={`/${lang}/khoa-hoc`}>
              {isVi ? "Khóa học" : "Courses"}
            </Link>
            <span className="separator">/</span>
            <span className="current">{displayTitle}</span>
          </nav>

          <div style={{ marginBottom: "14px" }}>
            <span className={`course-format-badge ${formatMeta.className}`}>
              <i className={formatMeta.icon}></i> {formatMeta.label}
            </span>
          </div>

          <h1 className="courses-hero-title">{displayTitle}</h1>

          {displaySummary && (
            <p className="courses-hero-subtitle">{stripHtml(displaySummary)}</p>
          )}

          {(displayDuration || displaySchedule) && (
            <div className="course-meta-row" style={{ marginTop: "18px", marginBottom: 0 }}>
              {displayDuration && (
                <span
                  className="course-meta-chip"
                  style={{
                    background: "rgba(255, 255, 255, 0.08)",
                    borderColor: "rgba(255, 255, 255, 0.16)",
                    color: "#e2e8f0",
                  }}
                >
                  <i className="ph-fill ph-clock" style={{ color: "#34d399" }}></i>{" "}
                  {displayDuration}
                </span>
              )}
              {displaySchedule && (
                <span
                  className="course-meta-chip"
                  style={{
                    background: "rgba(255, 255, 255, 0.08)",
                    borderColor: "rgba(255, 255, 255, 0.16)",
                    color: "#e2e8f0",
                  }}
                >
                  <i className="ph-fill ph-calendar" style={{ color: "#34d399" }}></i>{" "}
                  {displaySchedule}
                </span>
              )}
            </div>
          )}
        </div>
      </section>

      <section>
        <div className="container">
          <div className="course-detail-grid">
            {/* LEFT COLUMN: MAIN SYLLABUS & SPECS */}
            <article className="course-detail-main">
              <div className="course-detail-featured-img">
                <Image
                  src={safeImageUrl}
                  alt={displayTitle}
                  fill
                  priority
                  sizes="(max-width: 992px) 100vw, 800px"
                  style={{ objectFit: "cover" }}
                />
              </div>

              <div className="course-specs-grid">
                <div className="course-spec-item">
                  <div className="course-spec-icon">
                    <i className={formatMeta.icon}></i>
                  </div>
                  <div>
                    <span className="course-spec-label">
                      {isVi ? "Hình thức đào tạo" : "Training Format"}
                    </span>
                    <strong className="course-spec-value">
                      {formatMeta.label}
                    </strong>
                  </div>
                </div>

                <div className="course-spec-item">
                  <div className="course-spec-icon">
                    <i className="ph-fill ph-clock"></i>
                  </div>
                  <div>
                    <span className="course-spec-label">
                      {isVi ? "Thời lượng" : "Duration"}
                    </span>
                    <strong className="course-spec-value">
                      {displayDuration ||
                        (isVi ? "Linh hoạt theo khóa" : "Flexible duration")}
                    </strong>
                  </div>
                </div>

                <div className="course-spec-item">
                  <div className="course-spec-icon">
                    <i className="ph-fill ph-calendar"></i>
                  </div>
                  <div>
                    <span className="course-spec-label">
                      {isVi ? "Lịch khai giảng" : "Schedule"}
                    </span>
                    <strong className="course-spec-value">
                      {displaySchedule ||
                        (isVi ? "Khai giảng liên tục" : "Rolling enrollment")}
                    </strong>
                  </div>
                </div>

                <div className="course-spec-item">
                  <div className="course-spec-icon">
                    <i className="ph-fill ph-certificate"></i>
                  </div>
                  <div>
                    <span className="course-spec-label">
                      {isVi ? "Chứng chỉ / Thẻ cấp" : "Certification"}
                    </span>
                    <strong className="course-spec-value">
                      {displayCertificate ||
                        (isVi
                          ? "Chứng nhận hoàn thành khóa học"
                          : "Course completion certificate")}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="course-syllabus-body">
                <h2>
                  {isVi
                    ? "Nội dung giáo trình đào tạo"
                    : "Course Syllabus & Curriculum"}
                </h2>
                {hasHtmlSyllabus ? (
                  <div
                    dangerouslySetInnerHTML={{ __html: safeSyllabusHtml }}
                  />
                ) : displayContent.trim() ? (
                  <p>{displayContent}</p>
                ) : (
                  <p>{stripHtml(displaySummary)}</p>
                )}
              </div>
            </article>

            {/* RIGHT COLUMN: ENROLLMENT CARD & RELATED COURSES */}
            <aside className="course-detail-sidebar">
              <div className="course-enroll-card">
                <div className="course-enroll-price-box">
                  <div className="course-enroll-price">{priceText}</div>
                  <div className="course-enroll-sub">
                    {course.price > 0
                      ? isVi
                        ? "Đã bao gồm tài liệu & lệ phí cấp chứng nhận"
                        : "Includes materials & certification fee"
                      : isVi
                        ? "Báo giá ưu đãi cho doanh nghiệp đăng ký theo đoàn"
                        : "Tailored pricing for corporate group enrollment"}
                  </div>
                </div>

                <EnrollmentForm
                  courseId={course.id}
                  courseTitle={displayTitle}
                  lang={lang}
                />

                <div
                  style={{
                    padding: "14px 24px 20px",
                    borderTop: "1px solid var(--border-light, #e2e8f0)",
                    textAlign: "center",
                    fontSize: "0.9rem",
                    color: "var(--text-muted, #64748b)",
                  }}
                >
                  <span>
                    {isVi
                      ? "Cần tư vấn nhanh? Gọi hotline: "
                      : "Need quick advice? Call: "}
                  </span>
                  <a
                    href={`tel:${cleanPhone}`}
                    style={{
                      color: "var(--brand-green, #059669)",
                      fontWeight: 700,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    <i className="ph-fill ph-phone"></i> {phone}
                  </a>
                </div>
              </div>

              {relatedCourses.length > 0 && (
                <div className="course-related-card">
                  <h3>
                    <i className="ph-fill ph-sparkle"></i>{" "}
                    {isVi ? "Các khóa học khác" : "Other Training Courses"}
                  </h3>
                  <div className="course-related-list">
                    {relatedCourses.map((rel) => {
                      const relTitle =
                        getTranslation(rel.translations, lang, "title") ||
                        rel.title;
                      const relImage = sanitizeServiceImageUrl(rel.imageUrl);
                      const relPrice = formatCoursePrice(rel.price, lang);

                      return (
                        <Link
                          key={rel.id}
                          href={`/${lang}/khoa-hoc/${rel.slug}`}
                          className="course-related-item"
                        >
                          <Image
                            src={relImage}
                            alt={relTitle}
                            width={72}
                            height={54}
                          />
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <h4>{relTitle}</h4>
                            <span
                              style={{
                                fontSize: "12.5px",
                                fontWeight: 700,
                                color: "var(--brand-green, #059669)",
                              }}
                            >
                              {relPrice}
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}

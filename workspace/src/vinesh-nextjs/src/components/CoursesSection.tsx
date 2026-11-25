import Link from "next/link";
import Image from "next/image";
import type { Course } from "@prisma/client";
import TiltCard3D from "@/components/ui/TiltCard3D";
import RevealOnScroll from "@/components/ui/RevealOnScroll";
import { getTranslation, stripHtml } from "@/lib/utils";
import { sanitizeServiceImageUrl } from "@/lib/queries";
import "@/components/Courses.css";

interface CoursesSectionProps {
  courses: Course[];
  lang: string;
}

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

export default function CoursesSection({ courses, lang }: CoursesSectionProps) {
  if (!courses || courses.length === 0) {
    return null;
  }

  const isVi = lang === "vi";

  return (
    <section id="courses" className="courses-section section-padding">
      <div className="container">
        <RevealOnScroll variant="fade-up">
          <div className="section-header text-center">
            <span className="section-badge">
              <i className="ph-fill ph-graduation-cap"></i>{" "}
              {isVi ? "Đào tạo chuyên sâu" : "Professional Training"}
            </span>
            <h2 className="section-title">
              {isVi ? "Khóa Học Đào Tạo Nổi Bật" : "Featured Training Courses"}
            </h2>
            <div className="divider"></div>
            <p className="section-subtitle">
              {isVi
                ? "Chương trình huấn luyện thực tiễn, chuẩn hóa theo quy định pháp luật và tiêu chuẩn quốc tế."
                : "Practical training programs standardized to national regulations and international standards."}
            </p>
          </div>
        </RevealOnScroll>

        <div className="courses-grid">
          {courses.map((course, idx) => {
            const displayTitle =
              getTranslation(course.translations, lang, "title") || course.title;
            const rawSummary =
              getTranslation(course.translations, lang, "summary") ||
              course.summary ||
              "";
            const displaySummary = stripHtml(rawSummary);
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
            const detailUrl = `/${lang}/khoa-hoc/${course.slug}`;
            const formatMeta = getFormatMeta(course.format, lang);
            const priceText = formatCoursePrice(course.price, lang);

            return (
              <RevealOnScroll
                key={course.id}
                variant="fade-up"
                delay={(idx % 3) * 90}
              >
                <TiltCard3D
                  className="course-card"
                  maxTilt={5}
                  style={{ height: "100%" }}
                >
                  <div className="course-card-media">
                    <Link href={detailUrl} aria-label={displayTitle}>
                      <Image
                        src={safeImageUrl}
                        alt={displayTitle}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        style={{ objectFit: "cover" }}
                      />
                    </Link>
                    <span
                      className={`course-format-badge ${formatMeta.className}`}
                    >
                      <i className={formatMeta.icon}></i> {formatMeta.label}
                    </span>
                    {course.isFeatured && (
                      <span className="course-featured-badge">
                        <i className="ph-fill ph-star"></i>{" "}
                        {isVi ? "Nổi bật" : "Featured"}
                      </span>
                    )}
                  </div>

                  <div className="course-card-body">
                    <h3 className="course-card-title">
                      <Link href={detailUrl}>{displayTitle}</Link>
                    </h3>

                    {displaySummary && (
                      <p className="course-card-summary">{displaySummary}</p>
                    )}

                    {(displayDuration ||
                      displaySchedule ||
                      displayCertificate) && (
                      <div className="course-meta-row">
                        {displayDuration && (
                          <span className="course-meta-chip">
                            <i className="ph-fill ph-clock"></i>{" "}
                            {displayDuration}
                          </span>
                        )}
                        {displayCertificate && (
                          <span className="course-meta-chip">
                            <i className="ph-fill ph-certificate"></i>{" "}
                            {displayCertificate}
                          </span>
                        )}
                        {!displayCertificate && displaySchedule && (
                          <span className="course-meta-chip">
                            <i className="ph-fill ph-calendar"></i>{" "}
                            {displaySchedule}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="course-card-footer">
                      {course.price > 0 ? (
                        <span className="course-price">{priceText}</span>
                      ) : (
                        <span className="course-price-contact">
                          {priceText}
                        </span>
                      )}
                      <Link href={detailUrl} className="course-detail-cta">
                        {isVi ? "Xem chi tiết" : "View Details"}{" "}
                        <i className="ph-bold ph-arrow-right"></i>
                      </Link>
                    </div>
                  </div>
                </TiltCard3D>
              </RevealOnScroll>
            );
          })}
        </div>

        <div className="courses-section-footer">
          <Link href={`/${lang}/khoa-hoc`} className="btn btn-primary btn-large">
            {isVi ? "Xem tất cả khóa học" : "View All Courses"}{" "}
            <i className="ph-bold ph-arrow-right"></i>
          </Link>
        </div>
      </div>
    </section>
  );
}

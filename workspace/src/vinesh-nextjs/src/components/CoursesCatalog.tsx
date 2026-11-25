"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Course } from "@prisma/client";
import TiltCard3D from "@/components/ui/TiltCard3D";
import RevealOnScroll from "@/components/ui/RevealOnScroll";
import { getTranslation, stripHtml } from "@/lib/utils";
import "@/components/Courses.css";

interface CoursesCatalogProps {
  courses: Course[];
  lang: string;
}

type FormatFilter = "ALL" | "OFFLINE" | "ONLINE" | "HYBRID";

const FALLBACK_COURSE_IMAGE = "/assets/service2.png";

function getSafeCourseImage(url: string | null | undefined): string {
  if (!url || url.trim() === "") {
    return FALLBACK_COURSE_IMAGE;
  }
  if (
    url.includes("photo-1504917599217") ||
    url.includes("photo-1581092335397-9583fe92d232")
  ) {
    return FALLBACK_COURSE_IMAGE;
  }
  return url;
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

export default function CoursesCatalog({ courses, lang }: CoursesCatalogProps) {
  const [selectedFormat, setSelectedFormat] = useState<FormatFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const isVi = lang === "vi";

  const filterTabs: { value: FormatFilter; label: string }[] = [
    { value: "ALL", label: isVi ? "Tất cả" : "All" },
    { value: "OFFLINE", label: isVi ? "Trực tiếp" : "On-site" },
    { value: "ONLINE", label: isVi ? "Trực tuyến" : "Online" },
    { value: "HYBRID", label: isVi ? "Kết hợp" : "Hybrid" },
  ];

  const filteredCourses = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return courses.filter((course) => {
      const courseFormat = (course.format || "OFFLINE").toUpperCase();
      if (selectedFormat !== "ALL" && courseFormat !== selectedFormat) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const displayTitle =
        getTranslation(course.translations, lang, "title") || course.title;
      const displaySummary = stripHtml(
        getTranslation(course.translations, lang, "summary") ||
          course.summary ||
          ""
      );
      const displayCertificate =
        getTranslation(course.translations, lang, "certificate") ||
        course.certificate ||
        "";

      const searchableText = [
        displayTitle,
        course.title,
        displaySummary,
        stripHtml(course.summary),
        displayCertificate,
        course.certificate || "",
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedQuery);
    });
  }, [courses, lang, searchQuery, selectedFormat]);

  const hasActiveFilter =
    selectedFormat !== "ALL" || searchQuery.trim() !== "";

  return (
    <div>
      <div className="courses-toolbar">
        <div
          className="courses-filter-tabs"
          role="tablist"
          aria-label={isVi ? "Lọc theo hình thức đào tạo" : "Filter by format"}
        >
          {filterTabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={selectedFormat === tab.value}
              className={`courses-filter-btn${
                selectedFormat === tab.value ? " active" : ""
              }`}
              onClick={() => setSelectedFormat(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="courses-search-box">
          <i className="ph ph-magnifying-glass" aria-hidden="true"></i>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isVi
                ? "Tìm tên khóa học, mô tả, chứng chỉ..."
                : "Search course title, description, certificate..."
            }
            aria-label={isVi ? "Tìm kiếm khóa học" : "Search courses"}
          />
        </div>
      </div>

      {filteredCourses.length > 0 ? (
        <div className="courses-grid">
          {filteredCourses.map((course, idx) => {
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
            const safeImageUrl = getSafeCourseImage(course.imageUrl);
            const detailUrl = `/${lang}/khoa-hoc/${course.slug}`;
            const formatMeta = getFormatMeta(course.format, lang);
            const priceText = formatCoursePrice(course.price, lang);

            return (
              <RevealOnScroll
                key={course.id}
                variant="fade-up"
                delay={(idx % 3) * 80}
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
      ) : (
        <div className="courses-empty-state">
          <i className="ph ph-graduation-cap" aria-hidden="true"></i>
          <h3>
            {isVi
              ? "Không tìm thấy khóa học phù hợp"
              : "No matching courses found"}
          </h3>
          <p>
            {isVi
              ? "Vui lòng thử từ khóa khác hoặc chọn lại hình thức đào tạo."
              : "Please try different keywords or select another training format."}
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              className="btn btn-primary"
              style={{ marginTop: "20px" }}
              onClick={() => {
                setSelectedFormat("ALL");
                setSearchQuery("");
              }}
            >
              {isVi ? "Đặt lại bộ lọc" : "Reset Filters"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

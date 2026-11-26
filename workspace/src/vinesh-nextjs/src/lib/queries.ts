import { cache } from "react";
import { unstable_cache } from "next/cache";
import prisma from "@/lib/prisma";

const BROKEN_SERVICE_IMAGE_PATTERNS = [
  "photo-1504917599217",
  "photo-1581092335397-9583fe92d232",
] as const;

const FALLBACK_SERVICE_IMAGE = "/assets/service2.png";
const CACHE_TTL_SECONDS = 60;

/**
 * Chuẩn hóa URL ảnh dịch vụ: thay thế URL rỗng hoặc 2 ảnh Unsplash bị 404
 * bằng ảnh dự phòng nội bộ /assets/service2.png.
 */
export function sanitizeServiceImageUrl(url: string | null | undefined): string {
  if (!url || url.trim() === "") {
    return FALLBACK_SERVICE_IMAGE;
  }

  for (const brokenPattern of BROKEN_SERVICE_IMAGE_PATTERNS) {
    if (url.includes(brokenPattern)) {
      return FALLBACK_SERVICE_IMAGE;
    }
  }

  return url;
}

const fetchSettingsMapCached = unstable_cache(
  async (): Promise<Record<string, string>> => {
    const settings = await prisma.setting
      .findMany({
        select: { key: true, value: true },
      })
      .catch(() => []);

    return settings.reduce<Record<string, string>>((acc, item) => {
      acc[item.key] = item.value;
      return acc;
    }, {});
  },
  ["webcare-settings-map"],
  { revalidate: CACHE_TTL_SECONDS, tags: ["site-data", "settings"] }
);

/**
 * Lấy toàn bộ cấu hình site dạng key-value map (cache xuyên suốt request + deduplicate per-request).
 */
export const getSettingsMap = cache(async () => fetchSettingsMapCached());

const fetchActiveLanguagesCached = unstable_cache(
  async () => {
    return prisma.language
      .findMany({
        where: { isActive: true },
        select: { code: true, name: true },
      })
      .catch(() => []);
  },
  ["webcare-active-languages"],
  { revalidate: CACHE_TTL_SECONDS, tags: ["site-data", "languages"] }
);

/**
 * Lấy danh sách ngôn ngữ đang hoạt động.
 */
export const getActiveLanguages = cache(async () => fetchActiveLanguagesCached());

const fetchMenuCategoriesCached = unstable_cache(
  async () => {
    return prisma.category
      .findMany({
        where: { isActive: true, isMenu: true, parentId: null },
        orderBy: { order: "asc" },
        select: {
          id: true,
          slug: true,
          order: true,
          isActive: true,
          isMenu: true,
          parentId: true,
          translations: true,
          children: {
            where: { isActive: true },
            orderBy: { order: "asc" },
            select: {
              id: true,
              slug: true,
              order: true,
              isActive: true,
              isMenu: true,
              parentId: true,
              translations: true,
            },
          },
          services: {
            orderBy: { order: "asc" },
            select: {
              id: true,
              title: true,
              translations: true,
              linkUrl: true,
            },
          },
        },
      })
      .catch(() => []);
  },
  ["webcare-menu-categories"],
  { revalidate: CACHE_TTL_SECONDS, tags: ["site-data", "categories", "services"] }
);

/**
 * Lấy cây danh mục hiển thị trên thanh điều hướng chính.
 */
export const getMenuCategories = cache(async () => fetchMenuCategoriesCached());

const fetchAllServicesCached = unstable_cache(
  async () => {
    return prisma.service
      .findMany({
        include: { category: true },
        orderBy: { order: "asc" },
      })
      .catch(() => []);
  },
  ["webcare-all-services"],
  { revalidate: CACHE_TTL_SECONDS, tags: ["site-data", "services", "categories"] }
);

/**
 * Lấy toàn bộ dịch vụ kèm thông tin danh mục, sắp xếp theo thứ tự hiển thị.
 */
export const getAllServices = cache(async () => fetchAllServicesCached());

const fetchActiveSlidesCached = unstable_cache(
  async () => {
    return prisma.slide
      .findMany({
        where: { isActive: true },
        orderBy: { order: "asc" },
        select: {
          id: true,
          imageUrl: true,
          translations: true,
          linkUrl: true,
          order: true,
        },
      })
      .catch(() => []);
  },
  ["webcare-active-slides"],
  { revalidate: CACHE_TTL_SECONDS, tags: ["site-data", "slides"] }
);

/**
 * Lấy danh sách slide banner đang kích hoạt.
 */
export const getActiveSlides = cache(async () => fetchActiveSlidesCached());

const fetchCategoryBySlugCached = unstable_cache(
  async (slug: string) => {
    return prisma.category
      .findFirst({
        where: { slug, isActive: true },
        include: { children: true },
      })
      .catch(() => null);
  },
  ["webcare-category-by-slug"],
  { revalidate: CACHE_TTL_SECONDS, tags: ["site-data", "categories"] }
);

/**
 * Tìm danh mục đang hoạt động theo slug kèm danh mục con.
 */
export const getCategoryBySlug = cache(async (slug: string) =>
  fetchCategoryBySlugCached(slug)
);

const fetchServiceByIdCached = unstable_cache(
  async (id: string) => {
    return prisma.service
      .findUnique({
        where: { id },
        include: { category: true },
      })
      .catch(() => null);
  },
  ["webcare-service-by-id"],
  { revalidate: CACHE_TTL_SECONDS, tags: ["site-data", "services", "categories"] }
);

/**
 * Lấy chi tiết dịch vụ theo id kèm danh mục (khôi phục kiểu Date an toàn sau JSON cache).
 */
export const getServiceById = cache(async (id: string) => {
  const svc = await fetchServiceByIdCached(id);
  if (!svc) return null;
  return {
    ...svc,
    createdAt: new Date(svc.createdAt),
    updatedAt: new Date(svc.updatedAt),
  };
});

const fetchFeaturedCoursesCached = unstable_cache(
  async () => {
    return prisma.course
      .findMany({
        where: { isActive: true, isFeatured: true },
        orderBy: [{ order: "asc" }, { createdAt: "desc" }],
        take: 6,
      })
      .catch(() => []);
  },
  ["webcare-featured-courses"],
  { revalidate: CACHE_TTL_SECONDS, tags: ["site-data", "courses"] }
);

/**
 * Lấy tối đa 6 khóa học nổi bật đang hoạt động.
 */
export const getFeaturedCourses = cache(async () => fetchFeaturedCoursesCached());

const fetchAllActiveCoursesCached = unstable_cache(
  async () => {
    return prisma.course
      .findMany({
        where: { isActive: true },
        orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      })
      .catch(() => []);
  },
  ["webcare-all-courses"],
  { revalidate: CACHE_TTL_SECONDS, tags: ["site-data", "courses"] }
);

/**
 * Lấy toàn bộ khóa học đang hoạt động.
 */
export const getAllActiveCourses = cache(async () => fetchAllActiveCoursesCached());

const fetchCourseBySlugCached = unstable_cache(
  async (slug: string) => {
    return prisma.course
      .findFirst({
        where: { slug, isActive: true },
      })
      .catch(() => null);
  },
  ["webcare-course-by-slug"],
  { revalidate: CACHE_TTL_SECONDS, tags: ["site-data", "courses"] }
);

/**
 * Lấy chi tiết khóa học đang hoạt động theo slug.
 */
export const getCourseBySlug = cache(async (slug: string) => {
  const course = await fetchCourseBySlugCached(slug);
  if (!course) return null;
  return {
    ...course,
    createdAt: new Date(course.createdAt),
    updatedAt: new Date(course.updatedAt),
  };
});

const fetchActivePartnersCached = unstable_cache(
  async () => {
    return prisma.partner
      .findMany({
        where: { isActive: true },
        orderBy: [{ order: "asc" }, { createdAt: "desc" }],
        select: {
          id: true,
          name: true,
          logoUrl: true,
          websiteUrl: true,
          industry: true,
          description: true,
          isFeatured: true,
          order: true,
        },
      })
      .catch(() => []);
  },
  ["webcare-active-partners"],
  { revalidate: CACHE_TTL_SECONDS, tags: ["site-data", "partners"] }
);

/**
 * Lấy danh sách toàn bộ đối tác đang hoạt động.
 */
export const getActivePartners = cache(async () => fetchActivePartnersCached());

const fetchFeaturedPartnersCached = unstable_cache(
  async () => {
    return prisma.partner
      .findMany({
        where: { isActive: true, isFeatured: true },
        orderBy: [{ order: "asc" }, { createdAt: "desc" }],
        select: {
          id: true,
          name: true,
          logoUrl: true,
          websiteUrl: true,
          industry: true,
          description: true,
          isFeatured: true,
          order: true,
        },
      })
      .catch(() => []);
  },
  ["webcare-featured-partners"],
  { revalidate: CACHE_TTL_SECONDS, tags: ["site-data", "partners"] }
);

/**
 * Lấy danh sách đối tác tiêu biểu hiển thị trên trang chủ.
 */
export const getFeaturedPartners = cache(async () => fetchFeaturedPartnersCached());

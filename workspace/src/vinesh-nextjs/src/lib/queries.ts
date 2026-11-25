import { cache } from "react";
import prisma from "@/lib/prisma";

const BROKEN_SERVICE_IMAGE_PATTERNS = [
  "photo-1504917599217",
  "photo-1581092335397-9583fe92d232",
] as const;

const FALLBACK_SERVICE_IMAGE = "/assets/service2.png";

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

/**
 * Lấy toàn bộ cấu hình site dạng key-value map (deduplicate theo request với React.cache).
 */
export const getSettingsMap = cache(async (): Promise<Record<string, string>> => {
  const settings = await prisma.setting
    .findMany({
      select: { key: true, value: true },
    })
    .catch(() => []);

  return settings.reduce<Record<string, string>>((acc, item) => {
    acc[item.key] = item.value;
    return acc;
  }, {});
});

/**
 * Lấy danh sách ngôn ngữ đang hoạt động.
 */
export const getActiveLanguages = cache(async () => {
  return prisma.language
    .findMany({
      where: { isActive: true },
      select: { code: true, name: true },
    })
    .catch(() => []);
});

/**
 * Lấy cây danh mục hiển thị trên thanh điều hướng chính.
 */
export const getMenuCategories = cache(async () => {
  return prisma.category
    .findMany({
      where: { isActive: true, isMenu: true, parentId: null },
      orderBy: { order: "asc" },
      include: {
        children: {
          where: { isActive: true },
          orderBy: { order: "asc" },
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
});

/**
 * Lấy toàn bộ dịch vụ kèm thông tin danh mục, sắp xếp theo thứ tự hiển thị.
 */
export const getAllServices = cache(async () => {
  return prisma.service
    .findMany({
      include: { category: true },
      orderBy: { order: "asc" },
    })
    .catch(() => []);
});

/**
 * Lấy danh sách slide banner đang kích hoạt.
 */
export const getActiveSlides = cache(async () => {
  return prisma.slide
    .findMany({
      where: { isActive: true },
      orderBy: { order: "asc" },
    })
    .catch(() => []);
});

/**
 * Tìm danh mục đang hoạt động theo slug kèm danh mục con.
 */
export const getCategoryBySlug = cache(async (slug: string) => {
  return prisma.category
    .findFirst({
      where: { slug, isActive: true },
      include: { children: true },
    })
    .catch(() => null);
});

/**
 * Lấy chi tiết dịch vụ theo id kèm danh mục.
 */
export const getServiceById = cache(async (id: string) => {
  return prisma.service
    .findUnique({
      where: { id },
      include: { category: true },
    })
    .catch(() => null);
});

/**
 * Lấy tối đa 6 khóa học nổi bật đang hoạt động.
 */
export const getFeaturedCourses = cache(async () => {
  return prisma.course
    .findMany({
      where: { isActive: true, isFeatured: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      take: 6,
    })
    .catch(() => []);
});

/**
 * Lấy toàn bộ khóa học đang hoạt động.
 */
export const getAllActiveCourses = cache(async () => {
  return prisma.course
    .findMany({
      where: { isActive: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    })
    .catch(() => []);
});

/**
 * Lấy chi tiết khóa học đang hoạt động theo slug.
 */
export const getCourseBySlug = cache(async (slug: string) => {
  return prisma.course
    .findFirst({
      where: { slug, isActive: true },
    })
    .catch(() => null);
});

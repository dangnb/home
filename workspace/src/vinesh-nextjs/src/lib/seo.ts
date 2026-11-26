import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/utils";

/**
 * Đảm bảo URL ảnh/đường dẫn luôn là URL tuyệt đối cho OpenGraph, Twitter Card và JSON-LD.
 */
export function toAbsoluteUrl(pathOrUrl: string | null | undefined): string {
  const baseUrl = getSiteUrl();
  if (!pathOrUrl || !pathOrUrl.trim()) {
    return `${baseUrl}/assets/hero.png`;
  }
  const trimmed = pathOrUrl.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  const normalized = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${baseUrl}${normalized}`;
}

/**
 * Tạo alternates chuẩn SEO gồm canonical theo ngôn ngữ hiện tại và cặp hreflang (vi, en, x-default).
 * @param lang Mã ngôn ngữ hiện tại (vi | en | ...)
 * @param subPath Đường dẫn không gồm prefix ngôn ngữ, ví dụ "" hoặc "/khoa-hoc" hoặc "/services/123"
 * @param activeLangs Danh sách mã ngôn ngữ đang bật
 */
export function buildAlternates(
  lang: string,
  subPath: string = "",
  activeLangs: string[] = ["vi", "en"]
): NonNullable<Metadata["alternates"]> {
  const baseUrl = getSiteUrl();
  const cleanSub = subPath ? (subPath.startsWith("/") ? subPath : `/${subPath}`) : "";
  const langs = Array.from(new Set(["vi", "en", ...activeLangs]));

  const languages: Record<string, string> = {};
  for (const code of langs) {
    languages[code] = `${baseUrl}/${code}${cleanSub}`;
  }
  languages["x-default"] = `${baseUrl}/vi${cleanSub}`;

  return {
    canonical: `${baseUrl}/${lang}${cleanSub}`,
    languages,
  };
}

export function getOgLocale(lang: string): string {
  if (lang === "vi") return "vi_VN";
  if (lang === "en") return "en_US";
  return lang;
}

/**
 * Tạo Schema.org BreadcrumbList chuẩn Google Rich Results.
 */
export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
) {
  const baseUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path.startsWith("http")
        ? item.path
        : `${baseUrl}${item.path.startsWith("/") ? item.path : `/${item.path}`}`,
    })),
  };
}

/**
 * Serialize JSON-LD an toàn, tránh lỗ hổng đóng thẻ </script>.
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

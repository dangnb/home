import { MetadataRoute } from "next";
import prisma from "@/lib/prisma";
import { getSiteUrl } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();

  const [activeLangs, categories, services, courses] = await Promise.all([
    prisma.language
      .findMany({
        where: { isActive: true },
        select: { code: true },
      })
      .catch(() => []),
    prisma.category
      .findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      })
      .catch(() => []),
    prisma.service
      .findMany({
        select: { id: true, updatedAt: true },
      })
      .catch(() => []),
    prisma.course
      .findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      })
      .catch(() => []),
  ]);

  const langs =
    activeLangs.length > 0 ? activeLangs.map((l) => l.code) : ["vi", "en"];

  const buildLangMap = (subPath: string) => {
    const map: Record<string, string> = {};
    langs.forEach((code) => {
      map[code] = `${baseUrl}/${code}${subPath}`;
    });
    return map;
  };

  const entries: MetadataRoute.Sitemap = [];

  const pushMultilingualRoute = (
    subPath: string,
    opts: {
      lastModified: Date;
      changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
      priority: number;
    }
  ) => {
    const languages = buildLangMap(subPath);
    langs.forEach((lang) => {
      entries.push({
        url: `${baseUrl}/${lang}${subPath}`,
        lastModified: opts.lastModified,
        changeFrequency: opts.changeFrequency,
        priority: opts.priority,
        alternates: { languages },
      });
    });
  };

  const now = new Date();
  pushMultilingualRoute("", { lastModified: now, changeFrequency: "daily", priority: 1.0 });
  pushMultilingualRoute("/khoa-hoc", { lastModified: now, changeFrequency: "weekly", priority: 0.9 });
  pushMultilingualRoute("/doi-tac", { lastModified: now, changeFrequency: "weekly", priority: 0.85 });
  pushMultilingualRoute("/lien-he", { lastModified: now, changeFrequency: "monthly", priority: 0.8 });

  categories.forEach((category) => {
    pushMultilingualRoute(`/category/${category.slug}`, {
      lastModified: category.updatedAt || now,
      changeFrequency: "weekly",
      priority: 0.75,
    });
  });

  services.forEach((service) => {
    pushMultilingualRoute(`/services/${service.id}`, {
      lastModified: service.updatedAt || now,
      changeFrequency: "weekly",
      priority: 0.85,
    });
  });

  courses.forEach((course) => {
    pushMultilingualRoute(`/khoa-hoc/${course.slug}`, {
      lastModified: course.updatedAt || now,
      changeFrequency: "weekly",
      priority: 0.9,
    });
  });

  return entries;
}

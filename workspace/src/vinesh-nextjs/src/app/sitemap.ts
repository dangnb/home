import { MetadataRoute } from 'next';
import prisma from "@/lib/prisma";
import { getSiteUrl } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = getSiteUrl();

    // Lấy các ngôn ngữ đang hoạt động, danh mục, dịch vụ và khóa học (bọc catch an toàn khi build không có DB)
    const [activeLangs, categories, services, courses] = await Promise.all([
        prisma.language.findMany({
            where: { isActive: true },
            select: { code: true }
        }).catch(() => []),
        prisma.category.findMany({
            where: { isActive: true },
            select: { slug: true, updatedAt: true }
        }).catch(() => []),
        prisma.service.findMany({
            select: { id: true, updatedAt: true }
        }).catch(() => []),
        prisma.course.findMany({
            where: { isActive: true },
            select: { slug: true, updatedAt: true }
        }).catch(() => []),
    ]);

    const langs = activeLangs.length > 0 ? activeLangs.map(l => l.code) : ['vi', 'en'];

    const sitemapEntries: MetadataRoute.Sitemap = [];

    // 1. Sinh URL cho Home Page theo từng ngôn ngữ
    langs.forEach(lang => {
        sitemapEntries.push({
            url: `${baseUrl}/${lang}`,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 1,
        });

        // Trang danh sách khóa học
        sitemapEntries.push({
            url: `${baseUrl}/${lang}/khoa-hoc`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.9,
        });

        // Trang liên hệ
        sitemapEntries.push({
            url: `${baseUrl}/${lang}/lien-he`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.8,
        });
    });

    // 2. Sinh URL cho tất cả Danh Mục (Categories) / Bài viết
    categories.forEach(category => {
        langs.forEach(lang => {
            sitemapEntries.push({
                url: `${baseUrl}/${lang}/category/${category.slug}`,
                lastModified: category.updatedAt || new Date(),
                changeFrequency: 'weekly',
                priority: 0.7,
            });
        });
    });

    // 3. Sinh URL cho tất cả Dịch Vụ (Services)
    services.forEach(service => {
        langs.forEach(lang => {
            sitemapEntries.push({
                url: `${baseUrl}/${lang}/services/${service.id}`,
                lastModified: service.updatedAt || new Date(),
                changeFrequency: 'weekly',
                priority: 0.8,
            });
        });
    });

    // 4. Sinh URL cho tất cả Khóa Học (Courses)
    courses.forEach(course => {
        langs.forEach(lang => {
            sitemapEntries.push({
                url: `${baseUrl}/${lang}/khoa-hoc/${course.slug}`,
                lastModified: course.updatedAt || new Date(),
                changeFrequency: 'weekly',
                priority: 0.85,
            });
        });
    });

    return sitemapEntries;
}

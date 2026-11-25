export const revalidate = 60;
import { Metadata } from 'next';
import {
    getActiveLanguages,
    getActiveSlides,
    getAllServices,
    getFeaturedCourses,
    getSettingsMap,
    sanitizeServiceImageUrl,
} from "@/lib/queries";
import { getSiteUrl } from "@/lib/utils";
import Hero from "@/components/Hero";
import TrustStats from "@/components/TrustStats";
import Services from "@/components/Services";
import CoursesSection from "@/components/CoursesSection";
import AboutUs from "@/components/AboutUs";
import WhyChooseUs from "@/components/WhyChooseUs";
import Partners from "@/components/Partners";
import Testimonials from "@/components/Testimonials";

export async function generateStaticParams() {
    const activeLangs = await getActiveLanguages();

    // Always include vi and en as fallbacks in case DB is empty
    const langs = activeLangs.length > 0 ? activeLangs.map(l => ({ lang: l.code })) : [{ lang: 'vi' }, { lang: 'en' }];
    return langs;
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
    const { lang } = await params;
    const siteSettings = await getSettingsMap();

    const isVi = lang === "vi";
    const title = isVi
        ? (siteSettings.heroTitle || "Giải Pháp Chăm Sóc & Vận Hành Doanh Nghiệp")
        : (siteSettings[`heroTitle_${lang}`] || "Enterprise Care & Operation Solutions");
    const description = isVi
        ? (siteSettings.heroDesc || "Các giải pháp tư vấn toàn diện, dịch vụ kỹ thuật và hỗ trợ chuyên nghiệp cho doanh nghiệp.")
        : (siteSettings[`heroDesc_${lang}`] || "Comprehensive consulting solutions, technical services, and professional support for enterprises.");

    return {
        title,
        description,
        openGraph: { title, description },
    };
}

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
    const { lang } = await params;

    const [rawServices, settings, dbSlides, rawFeaturedCourses] = await Promise.all([
        getAllServices(),
        getSettingsMap(),
        getActiveSlides(),
        getFeaturedCourses(),
    ]);

    // Sanitize any broken image URLs
    const services = rawServices.map(svc => ({
        ...svc,
        imageUrl: sanitizeServiceImageUrl(svc.imageUrl),
    }));

    const featuredCourses = rawFeaturedCourses.map(course => ({
        ...course,
        imageUrl: sanitizeServiceImageUrl(course.imageUrl),
    }));

    const siteUrl = getSiteUrl();

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        "name": settings.siteName || "WebCare",
        "image": `${siteUrl}/assets/hero.png`,
        "telephone": settings.phone || "0984 929 693",
        "email": settings.email || "info@webcare.vn",
        "address": {
            "@type": "PostalAddress",
            "streetAddress": settings.address || "Khu Công nghiệp VSIP",
            "addressLocality": "Bình Dương",
            "addressCountry": "VN"
        },
        "url": siteUrl
    };

    return (
        <main>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
            />
            <Hero settings={settings} slides={dbSlides} lang={lang} />
            <TrustStats lang={lang} />
            <AboutUs settings={settings} lang={lang} />
            <Services services={services} settings={settings} lang={lang} />
            <CoursesSection courses={featuredCourses} lang={lang} />
            <WhyChooseUs lang={lang} />
            <Partners lang={lang} settings={settings} />
            <Testimonials lang={lang} settings={settings} />
        </main>
    );
}

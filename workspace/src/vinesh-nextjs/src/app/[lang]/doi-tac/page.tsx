export const revalidate = 60;

import type { Metadata } from "next";
import Link from "next/link";
import { getActiveLanguages, getActivePartners } from "@/lib/queries";
import { buildAlternates, buildBreadcrumbJsonLd, getOgLocale, safeJsonLd, toAbsoluteUrl } from "@/lib/seo";
import { PublicPartnerItem } from "@/components/Partners";
import PartnersDirectory from "./PartnersDirectory";
import "./PartnersDirectory.css";

const FALLBACK_PARTNERS: PublicPartnerItem[] = [
    { id: "p-1", name: "VSIP Industrial Park", logoUrl: "/assets/partners/vsip-industrial.svg", industry: "Khu công nghiệp", description: "Hợp tác kiểm định an toàn thiết bị áp lực, thiết bị nâng và quan trắc môi trường định kỳ." },
    { id: "p-2", name: "PetroTech Energy Group", logoUrl: "/assets/partners/petro-tech.svg", industry: "Năng lượng & Dầu khí", description: "Kiểm định bồn bể chịu áp lực, hệ thống đường ống công nghệ và huấn luyện ATVSLĐ nhóm 3." },
    { id: "p-3", name: "VinaSteel Heavy Industries", logoUrl: "/assets/partners/vinasteel.svg", industry: "Sản xuất & Cơ khí", description: "Kiểm định cầu trục, cổng trục, nồi hơi công nghiệp và quan trắc môi trường lao động." },
    { id: "p-4", name: "Mekong Foods JSC", logoUrl: "/assets/partners/mekong-food.svg", industry: "Thực phẩm & Dược phẩm", description: "Quan trắc vi khí hậu, kiểm định hệ thống lạnh công nghiệp và tư vấn ISO 45001." },
    { id: "p-5", name: "Saigon Logistics", logoUrl: "/assets/partners/saigon-logistics.svg", industry: "Logistics & Xây dựng", description: "Kiểm định định kỳ đội xe nâng hàng, sàn nâng thủy lực và huấn luyện vận hành an toàn." },
    { id: "p-6", name: "Pacific Pharma GMP", logoUrl: "/assets/partners/pacific-pharma.svg", industry: "Thực phẩm & Dược phẩm", description: "Quan trắc môi trường phòng sạch và đào tạo an toàn hóa chất cho đội ngũ sản xuất." },
    { id: "p-7", name: "VietBuild M&E Engineering", logoUrl: "/assets/partners/vietbuild-mep.svg", industry: "Logistics & Xây dựng", description: "Kiểm định thiết bị thi công cơ điện, thang máy công trình và huấn luyện làm việc trên cao." },
    { id: "p-8", name: "GreenPower Vietnam", logoUrl: "/assets/partners/greenpower-vn.svg", industry: "Năng lượng & Dầu khí", description: "Kiểm định an toàn thiết bị điện, chống sét nối đất và tư vấn hồ sơ môi trường." },
];

export async function generateStaticParams() {
    const activeLangs = await getActiveLanguages();
    return activeLangs.length > 0 ? activeLangs.map((l) => ({ lang: l.code })) : [{ lang: "vi" }, { lang: "en" }];
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
    const { lang } = await params;
    const activeLangs = await getActiveLanguages();
    const isVi = lang === "vi";
    const title = isVi ? "Đối Tác & Khách Hàng Tiêu Biểu" : "Trusted Partners & Enterprise Clients";
    const description = isVi
        ? "Danh mục các đối tác khu công nghiệp, tập đoàn sản xuất và khách hàng doanh nghiệp tiêu biểu đồng hành cùng WebCare."
        : "Directory of industrial parks, manufacturing groups, and enterprise clients partnering with WebCare.";
    const alternates = buildAlternates(lang, "/doi-tac", activeLangs.map((l) => l.code));
    return {
        title,
        description,
        alternates,
        openGraph: {
            title: `${title} | WebCare`,
            description,
            url: alternates.canonical as string,
            locale: getOgLocale(lang),
            type: "website",
            images: [{ url: toAbsoluteUrl("/assets/hero.png"), width: 1200, height: 630, alt: title }],
        },
        twitter: {
            card: "summary_large_image",
            title: `${title} | WebCare`,
            description,
            images: [toAbsoluteUrl("/assets/hero.png")],
        },
    };
}

export default async function PartnersPage({ params }: { params: Promise<{ lang: string }> }) {
    const { lang } = await params;
    const isVi = lang === "vi";
    const fallback = (vi: string, en: string) => (isVi ? vi : en);

    const dbPartners = await getActivePartners();
    const partners: PublicPartnerItem[] =
        dbPartners.length > 0
            ? dbPartners.map((p) => ({
                  id: p.id,
                  name: p.name,
                  logoUrl: p.logoUrl,
                  websiteUrl: p.websiteUrl,
                  industry: p.industry,
                  description: p.description,
              }))
            : FALLBACK_PARTNERS;

    const breadcrumbJsonLd = buildBreadcrumbJsonLd([
        { name: fallback("Trang chủ", "Home"), path: `/${lang}` },
        { name: fallback("Đối tác & Khách hàng", "Partners & Clients"), path: `/${lang}/doi-tac` },
    ]);

    return (
        <main>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }} />
            <section className="partners-page-hero">
                <div className="container">
                    <nav className="partners-page-breadcrumb" aria-label="Breadcrumb">
                        <Link href={`/${lang}`}>{fallback("Trang chủ", "Home")}</Link>
                        <span>/</span>
                        <span style={{ color: "#34d399", fontWeight: 600 }}>
                            {fallback("Đối tác & Khách hàng", "Partners & Clients")}
                        </span>
                    </nav>

                    <div>
                        <span className="section-badge" style={{ marginBottom: "14px" }}>
                            <i className="ph-fill ph-handshake"></i>{" "}
                            {fallback("Mạng lưới Đối tác Doanh nghiệp", "Enterprise Partner Network")}
                        </span>
                    </div>
                    <h1 className="partners-page-title">
                        {fallback("Đối Tác & Khách Hàng Tiêu Biểu", "Our Trusted Partners & Clients")}
                    </h1>
                    <p className="partners-page-subtitle">
                        {fallback(
                            "WebCare tự hào đồng hành cùng hàng trăm nhà máy, khu công nghiệp và doanh nghiệp trong lĩnh vực kiểm định an toàn, quan trắc môi trường và đào tạo ATVSLĐ.",
                            "WebCare is proud to partner with hundreds of factories, industrial parks, and enterprises in safety inspection, environmental monitoring, and HSE training."
                        )}
                    </p>
                </div>
            </section>

            <section className="partners-directory-section">
                <div className="container">
                    <PartnersDirectory partners={partners} lang={lang} />
                </div>
            </section>
        </main>
    );
}

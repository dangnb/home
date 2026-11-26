export const revalidate = 60;

import ContactForm from "@/components/ContactForm";
import TiltCard3D from "@/components/ui/TiltCard3D";
import RevealOnScroll from "@/components/ui/RevealOnScroll";
import { getActiveLanguages, getSettingsMap } from "@/lib/queries";
import { buildAlternates, buildBreadcrumbJsonLd, getOgLocale, safeJsonLd, toAbsoluteUrl } from "@/lib/seo";
import Link from "next/link";
import { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const activeLangs = await getActiveLanguages();
  const isVi = lang === "vi";
  const title = isVi ? "Liên hệ tư vấn" : "Contact Us";
  const description = isVi
    ? "Liên hệ đội ngũ chuyên gia WebCare để nhận tư vấn và báo giá nhanh dịch vụ kiểm định an toàn, quan trắc môi trường, chứng nhận ISO và huấn luyện ATVSLĐ."
    : "Contact WebCare technical specialists for fast quotes on safety inspection, environmental monitoring, ISO certification, and HSE training.";
  const alternates = buildAlternates(lang, "/lien-he", activeLangs.map((l) => l.code));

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

export async function generateStaticParams() {
  const activeLangs = await getActiveLanguages();

  const langs = activeLangs.length > 0 ? activeLangs.map(l => ({ lang: l.code })) : [{ lang: 'vi' }, { lang: 'en' }];
  return langs;
}

export default async function ContactPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;

  const settings = await getSettingsMap();

  const fallback = (viText: string, enText: string) => lang === "vi" ? viText : enText;
  const title = fallback("Liên hệ với chúng tôi", "Contact Us");
  const homeText = fallback("Trang chủ", "Home");
  const contactText = fallback("Liên hệ", "Contact");

  const address = (lang === "vi" ? settings.address : settings[`address_${lang}`] || settings.address) || "Khu Công nghiệp VSIP, Thuận An, Bình Dương";
  const phone = settings.phone || "0984 929 693";
  const email = settings.email || "info@webcare.vn";

  // Default map to a central location if not provided
  const mapIframe = settings.mapIframe || "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3918.427618995574!2d106.70295191533423!3d10.855047292268482!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x317528e1d5a7d5b1%3A0x6e9f9024f0e5b7b0!2sVSIP%20I!5e0!3m2!1sen!2svn!4v1622616854992!5m2!1sen!2svn";

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: homeText, path: `/${lang}` },
    { name: contactText, path: `/${lang}/lien-he` },
  ]);

  return (
    <main className="contact-page-wrapper">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }} />
      <section className="contact-hero">
        <div className="contact-hero-inner">
          <div className="contact-breadcrumb">
            <Link href={`/${lang}`}>{homeText}</Link>
            <span>/</span>
            <span className="current">{contactText}</span>
          </div>
          <h1 className="contact-title">{title}</h1>
        </div>
      </section>

      <section className="contact-content">
        <RevealOnScroll variant="fade-right" className="contact-info-cards">
          <TiltCard3D className="info-card" dark maxTilt={5}>
            <div className="info-icon">
              <i className="ph-fill ph-map-pin"></i>
            </div>
            <div className="info-text">
              <h3>{fallback("Văn Phòng", "Office")}</h3>
              <p>{address}</p>
            </div>
          </TiltCard3D>

          <TiltCard3D className="info-card" dark maxTilt={5}>
            <div className="info-icon">
              <i className="ph-fill ph-phone"></i>
            </div>
            <div className="info-text">
              <h3>{fallback("Điện Thoại", "Phone")}</h3>
              <a href={`tel:${phone.replace(/\s+/g, '')}`}>{phone}</a>
            </div>
          </TiltCard3D>

          <TiltCard3D className="info-card" dark maxTilt={5}>
            <div className="info-icon">
              <i className="ph-fill ph-envelope"></i>
            </div>
            <div className="info-text">
              <h3>Email</h3>
              <a href={`mailto:${email}`}>{email}</a>
            </div>
          </TiltCard3D>
        </RevealOnScroll>

        <RevealOnScroll variant="fade-left" delay={120}>
          <ContactForm lang={lang} />
        </RevealOnScroll>
      </section>

      <section className="map-section" style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 20px" }}>
        <div className="map-wrapper">
          {/* Bảo mật: Chỉ render iframe với src URL, KHÔNG dùng dangerouslySetInnerHTML */}
          <iframe
            src={
              mapIframe.trim().startsWith("<iframe")
                ? (mapIframe.match(/src="([^"]+)"/)?.[1] || "")
                : mapIframe
            }
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            sandbox="allow-scripts allow-same-origin"
          ></iframe>
        </div>
      </section>
    </main>
  );
}

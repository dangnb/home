import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import ScrollToTop from "@/components/ui/ScrollToTop";
import AsyncIconFonts from "@/components/ui/AsyncIconFonts";
import NextTopLoader from "nextjs-toploader";
import { getSiteUrl } from "@/lib/utils";

const siteUrl = getSiteUrl();

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  variable: "--font-heading",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "WebCare | Giải pháp Doanh nghiệp Toàn diện & Bền vững",
    template: "%s | WebCare",
  },
  description:
    "Đồng hành cùng doanh nghiệp phát triển bền vững với các giải pháp tư vấn, dịch vụ kỹ thuật và hỗ trợ chuyên nghiệp hàng đầu.",
  keywords: [
    "WebCare",
    "Giải pháp doanh nghiệp",
    "Dịch vụ kỹ thuật",
    "Tư vấn chuyên nghiệp",
    "Hỗ trợ 24/7",
  ],
  authors: [{ name: "WebCare Team" }],
  openGraph: {
    title: "WebCare | Giải pháp Doanh nghiệp Toàn diện & Bền vững",
    description:
      "Đồng hành cùng doanh nghiệp phát triển bền vững với các giải pháp tư vấn, dịch vụ kỹ thuật và hỗ trợ chuyên nghiệp hàng đầu.",
    url: siteUrl,
    siteName: "WebCare",
    images: [
      {
        url: "/assets/hero.png",
        width: 1200,
        height: 630,
        alt: "WebCare Dashboard",
      },
    ],
    locale: "vi_VN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "WebCare | Giải pháp Doanh nghiệp Toàn diện & Bền vững",
    description:
      "Đồng hành cùng doanh nghiệp phát triển bền vững với các giải pháp tư vấn, dịch vụ kỹ thuật và hỗ trợ chuyên nghiệp hàng đầu.",
    images: ["/assets/hero.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${inter.variable} ${plusJakarta.variable}`}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
    >
      <head>
        <style
          dangerouslySetInnerHTML={{
            __html: `html[data-webcare-intro="pending"]{background:#04070e!important;overflow:hidden!important}html[data-webcare-intro="pending"] body{background:#04070e!important;overflow:hidden!important}html[data-webcare-intro="pending"] .site-layout-wrapper>*:not(.intro-3d-overlay){visibility:hidden!important}html[data-webcare-intro="pending"] body::before{content:"";position:fixed;inset:0;z-index:99998;background:radial-gradient(circle at 50% 44%,#0d212b 0%,#070e1a 56%,#04070e 100%);pointer-events:all;animation:wc-intro-failsafe .4s ease 3.2s forwards}html[data-webcare-intro="pending"] body::after{content:"";position:fixed;top:44%;left:50%;width:120px;height:120px;margin:-60px 0 0 -60px;z-index:99998;border-radius:50%;border:1.5px solid rgba(52,211,153,.45);box-shadow:0 0 42px rgba(16,185,129,.35),inset 0 0 24px rgba(16,185,129,.18);pointer-events:none;animation:wc-intro-boot-spin 1.8s linear infinite,wc-intro-failsafe .4s ease 3.2s forwards}@keyframes wc-intro-boot-spin{from{transform:rotateX(65deg) rotateZ(0deg)}to{transform:rotateX(65deg) rotateZ(360deg)}}@keyframes wc-intro-failsafe{to{opacity:0;visibility:hidden;pointer-events:none}}@media (prefers-reduced-motion:reduce){html[data-webcare-intro="pending"] .site-layout-wrapper>*{visibility:visible!important}html[data-webcare-intro="pending"] body::before,html[data-webcare-intro="pending"] body::after{display:none!important}}`,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var p=location.pathname;if(p.indexOf('/admin')===0||p.indexOf('/login')===0)return;if(/bot|crawler|spider|googlebot|bingbot|yandex|baiduspider|lighthouse|pagespeed/i.test(navigator.userAgent||''))return;if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;var force=location.search.indexOf('intro=1')!==-1;if(force||!sessionStorage.getItem('webcare_intro_seen_v1')){var d=document.documentElement;d.setAttribute('data-webcare-intro','pending');setTimeout(function(){if(d.getAttribute('data-webcare-intro')==='pending')d.removeAttribute('data-webcare-intro');},3200);}}catch(e){}})();`,
          }}
        />
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://cdn.jsdelivr.net" />
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        <noscript>
          <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@phosphor-icons/web@2.1.1/src/regular/style.css" />
          <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@phosphor-icons/web@2.1.1/src/fill/style.css" />
          <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@phosphor-icons/web@2.1.1/src/bold/style.css" />
        </noscript>
      </head>
      <body suppressHydrationWarning className={inter.className}>
        <NextTopLoader
          color="#10b981"
          initialPosition={0.18}
          height={3}
          showSpinner={false}
          shadow="0 0 12px #10b981, 0 0 5px #10b981"
          speed={220}
          crawlSpeed={150}
        />
        <AsyncIconFonts />
        {children}
        <ScrollToTop />
      </body>
    </html>
  );
}

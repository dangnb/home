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

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import "./Hero.css";

const Hero3DScene = dynamic(() => import("@/components/ui/Hero3DScene"), { ssr: false });

interface SlideTranslation {
  title?: string;
  subtitle?: string;
  desc?: string;
}

interface DbSlide {
  id?: string;
  imageUrl: string;
  translations?: string | null;
  linkUrl?: string | null;
}

interface HeroProps {
  settings?: Record<string, string>;
  slides?: DbSlide[];
  lang: string;
}

export default function Hero({ settings, slides: dbSlides, lang }: HeroProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [mount3D, setMount3D] = useState(false);

  // Trì hoãn tải Three.js WebGL cho đến khi trình duyệt vẽ xong LCP & rảnh luồng chính
  useEffect(() => {
    if (typeof window === "undefined") return;
    let cancelled = false;
    const activate = () => {
      if (!cancelled) setMount3D(true);
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === "function") {
      const idleId = win.requestIdleCallback(activate, { timeout: 350 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(idleId);
      };
    }

    const timer = window.setTimeout(activate, 220);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const isVi = lang === "vi";
  const fallback = (viText: string, enText: string) => isVi ? viText : enText;
  const exploreText = fallback("Khám phá dịch vụ", "Explore Services");
  const contactText = fallback("Liên hệ tư vấn", "Contact Us");

  // Settings for main slide
  const title = isVi
    ? (settings?.heroTitle || "An Toàn & Môi Trường Doanh Nghiệp")
    : (settings?.[`heroTitle_${lang}`] || "Enterprise Safety & Environment");

  const subtitle = isVi
    ? (settings?.heroSubtitle || "Giải pháp kỹ thuật toàn diện")
    : (settings?.[`heroSubtitle_${lang}`] || "Comprehensive Technical Solutions");

  const desc = isVi
    ? (settings?.heroDesc || "Đồng hành cùng doanh nghiệp với dịch vụ kiểm định, chứng nhận và huấn luyện an toàn chuẩn quốc gia.")
    : (settings?.[`heroDesc_${lang}`] || "Trusted inspection, certification, and occupational safety training for sustainable enterprise operations.");

  const bgImage1 = settings?.heroImage1 || settings?.heroImage || "/assets/hero.png";

  // Read Slides smoothly with proper locale fallback
  const t = (key: string, viDefault: string, enDefault: string) => {
    if (isVi) {
      return settings?.[key] || viDefault;
    }
    return settings?.[`${key}_${lang}`] || enDefault;
  };

  // Default fallback slides with concise, high-impact copy
  const defaultSlides = [
    {
      bgImage: bgImage1,
      subtitle: subtitle,
      title: title,
      desc: desc,
      linkUrl: `/${lang}#services`
    },
    {
      bgImage: settings?.heroImage2 || "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=2000&auto=format&fit=crop",
      subtitle: t("heroSubtitle2", "Kiểm định kỹ thuật an toàn", "Safety Technical Inspection"),
      title: t("heroTitle2", "Kiểm Định Thiết Bị Chuẩn Quốc Gia", "Certified Equipment Inspection"),
      desc: t("heroDesc2", "Quy trình đo kiểm chính xác, khách quan và cấp chứng nhận nhanh chóng cho doanh nghiệp.", "Accurate, objective testing and rapid regulatory certification for industrial facilities."),
      linkUrl: `/${lang}#services`
    },
    {
      bgImage: settings?.heroImage3 || "https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=2000&auto=format&fit=crop",
      subtitle: t("heroSubtitle3", "Chứng nhận & Đào tạo", "Certification & Training"),
      title: t("heroTitle3", "Chứng Nhận ISO & Huấn Luyện ATVSLĐ", "ISO Standards & Safety Training"),
      desc: t("heroDesc3", "Tư vấn ISO 9001, 14001, 45001 và đào tạo cấp thẻ an toàn nhóm 1–6 toàn diện.", "Comprehensive ISO 9001, 14001, 45001 auditing and occupational safety certification."),
      linkUrl: `/${lang}#services`
    }
  ];

  // Transform dynamic DB Slides or fallback to settings-based slides
  const parsedDbSlides = dbSlides && dbSlides.length > 0 ? dbSlides.map(slide => {
    let trans: Record<string, SlideTranslation> = {};
    try { trans = JSON.parse(slide.translations || "{}"); } catch (_e) { }

    const sTitle = trans[lang]?.title || (isVi ? trans['vi']?.title : (trans['en']?.title || trans['vi']?.title)) || title;
    const sSubtitle = trans[lang]?.subtitle || (isVi ? trans['vi']?.subtitle : (trans['en']?.subtitle || trans['vi']?.subtitle)) || subtitle;
    const sDesc = trans[lang]?.desc || (isVi ? trans['vi']?.desc : (trans['en']?.desc || trans['vi']?.desc)) || desc;
    const sImage = (slide.imageUrl && slide.imageUrl.trim() !== '') ? slide.imageUrl : bgImage1;

    return {
      bgImage: sImage,
      title: sTitle,
      subtitle: sSubtitle,
      desc: sDesc,
      linkUrl: slide.linkUrl && slide.linkUrl !== "#" ? slide.linkUrl : `/${lang}#services`
    };
  }) : [];

  const slides = parsedDbSlides.length > 0 ? parsedDbSlides : defaultSlides;

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % slides.length);
    }, 6000); // Wait 6 seconds before changing slide
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <section className="hero-slider-section">
      {slides.map((slide, index) => {
        const isFirst = index === 0;
        const isActive = index === currentSlide;
        const isNext = index === (currentSlide + 1) % slides.length;
        const shouldLoadBg = isFirst || isActive || isNext;

        return (
          <div key={index} className={`hero-slide ${isActive ? "active" : ""}`}>
            <div className="hero-slider-overlay"></div>
            <div className="hero-bg-div">
              {shouldLoadBg && (
                <Image
                  src={slide.bgImage}
                  alt={slide.title || "Hero background"}
                  fill
                  priority={isFirst}
                  fetchPriority={isFirst ? "high" : "low"}
                  loading={isFirst ? "eager" : "lazy"}
                  quality={isFirst ? 82 : 75}
                  style={{ objectFit: "cover" }}
                  sizes="100vw"
                />
              )}
            </div>
            <div className="container hero-slider-content hero-grid-content">
              {slide.subtitle && (
                <div className="hero-eyebrow">
                  <span className="hero-eyebrow-line" aria-hidden="true" />
                  <span>{slide.subtitle}</span>
                </div>
              )}
              {isFirst ? (
                <h1 className="hero-slider-title">{slide.title}</h1>
              ) : (
                <h2 className="hero-slider-title">{slide.title}</h2>
              )}
              <p className="hero-slider-desc">{slide.desc}</p>
              <div className="hero-slider-buttons">
                <Link href={slide.linkUrl || `/${lang}#services`} className="btn btn-primary">
                  {exploreText} <i className="ph ph-arrow-right"></i>
                </Link>
                <Link href={`/${lang}/lien-he`} className="btn btn-outline">
                  {contactText}
                </Link>
              </div>
            </div>
          </div>
        );
      })}

      <div className="hero-3d-layer" aria-hidden="true">
        {mount3D && <Hero3DScene />}
      </div>

      {/* Slider Controls */}
      <div className="slider-controls">
        <button
          type="button"
          className="slider-arrow"
          aria-label={fallback("Slide trước", "Previous slide")}
          onClick={() => setCurrentSlide((currentSlide - 1 + slides.length) % slides.length)}
        >
          <i className="ph ph-caret-left"></i>
        </button>
        <button
          type="button"
          className="slider-arrow"
          aria-label={fallback("Slide tiếp theo", "Next slide")}
          onClick={() => setCurrentSlide((currentSlide + 1) % slides.length)}
        >
          <i className="ph ph-caret-right"></i>
        </button>
      </div>

      <div className="slider-dots">
        {slides.map((_, i) => (
          <span key={i} className={`slider-dot ${i === currentSlide ? "active" : ""}`} onClick={() => setCurrentSlide(i)}></span>
        ))}
      </div>
    </section>
  );
}

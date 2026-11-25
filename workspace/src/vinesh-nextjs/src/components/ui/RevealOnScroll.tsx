"use client";

import { useEffect, useRef, useState } from "react";

export type RevealVariant = "fade-up" | "fade-left" | "fade-right" | "zoom-in";

interface RevealOnScrollProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
}

type RevealPhase = "initial" | "hidden" | "visible";

export default function RevealOnScroll({
  children,
  variant = "fade-up",
  delay,
  className,
  style,
}: RevealOnScrollProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<RevealPhase>("initial");

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    // Respect prefers-reduced-motion: keep content immediately visible
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      return;
    }

    // Only hide if the element sits below the viewport on initial mount
    const rect = element.getBoundingClientRect();
    const isBelowViewport = rect.top >= window.innerHeight * 0.98;
    if (!isBelowViewport) {
      return;
    }

    let revealed = false;
    let hideRafId: number | null = null;
    let scrollRafId: number | null = null;
    let fallbackTimerId: number | null = null;

    const cleanupTriggers = () => {
      if (hideRafId !== null) {
        window.cancelAnimationFrame(hideRafId);
        hideRafId = null;
      }
      if (scrollRafId !== null) {
        window.cancelAnimationFrame(scrollRafId);
        scrollRafId = null;
      }
      if (fallbackTimerId !== null) {
        window.clearTimeout(fallbackTimerId);
        fallbackTimerId = null;
      }
      window.removeEventListener("scroll", handleScrollFallback);
      observer.unobserve(element);
      observer.disconnect();
    };

    const reveal = () => {
      if (revealed) return;
      revealed = true;
      cleanupTriggers();
      setPhase("visible");
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            reveal();
            break;
          }
        }
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    // Fallback for extra-tall elements whose 12% threshold may lag on compact viewports
    const handleScrollFallback = () => {
      if (revealed || scrollRafId !== null) return;
      scrollRafId = window.requestAnimationFrame(() => {
        scrollRafId = null;
        if (revealed) return;
        const currentRect = element.getBoundingClientRect();
        if (currentRect.top < window.innerHeight - 40 && currentRect.bottom > 0) {
          reveal();
        }
      });
    };

    hideRafId = window.requestAnimationFrame(() => {
      hideRafId = null;
      if (!revealed) {
        setPhase("hidden");
      }
    });

    observer.observe(element);
    window.addEventListener("scroll", handleScrollFallback, { passive: true });

    // Ultimate safety timeout so content can never remain hidden indefinitely
    fallbackTimerId = window.setTimeout(() => {
      reveal();
    }, 4500);

    return () => {
      revealed = true;
      cleanupTriggers();
    };
  }, []);

  const stateClass =
    phase === "hidden"
      ? "reveal-hidden"
      : phase === "visible"
        ? "reveal-visible"
        : "";

  const combinedClassName = [
    "reveal-item",
    `reveal-${variant}`,
    stateClass,
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const mergedStyle: React.CSSProperties | undefined =
    delay || style
      ? {
          ...style,
          transitionDelay: delay ? `${delay}ms` : style?.transitionDelay,
        }
      : undefined;

  return (
    <div
      ref={containerRef}
      data-reveal={variant}
      className={combinedClassName}
      style={mergedStyle}
    >
      {children}
    </div>
  );
}

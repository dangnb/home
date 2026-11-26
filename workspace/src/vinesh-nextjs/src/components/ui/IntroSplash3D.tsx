"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import "./IntroSplash3D.css";

const IntroSplash3DCanvas = dynamic(() => import("./IntroSplash3DCanvas"), {
  ssr: false,
});

const STORAGE_KEY = "webcare_intro_seen_v1";
const MIN_DISPLAY_MS = 1850;
const EXIT_DURATION_MS = 620;

interface IntroSplash3DProps {
  lang: string;
}

export default function IntroSplash3D({ lang }: IntroSplash3DProps) {
  const [phase, setPhase] = useState<"idle" | "active" | "exiting" | "done">("idle");
  const [progress, setProgress] = useState(0);
  const [canvasReady, setCanvasReady] = useState(false);

  const progressRef = useRef(0);
  const exitingRef = useRef(false);
  const dismissedRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);

  const isVi = lang === "vi";

  const triggerExit = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    exitingRef.current = true;
    progressRef.current = 100;
    setProgress(100);
    setPhase("exiting");

    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage restrictions (private mode, etc.)
    }

    document.documentElement.removeAttribute("data-webcare-intro");
    document.body.style.overflow = "";

    exitTimerRef.current = window.setTimeout(() => {
      setPhase("done");
    }, EXIT_DURATION_MS);
  }, []);

  const handleCanvasReady = useCallback(() => {
    setCanvasReady(true);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const ua = navigator.userAgent || "";
    const isBot = /bot|crawler|spider|googlebot|bingbot|yandex|baiduspider|lighthouse|pagespeed/i.test(ua);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const forceIntro = new URLSearchParams(window.location.search).get("intro") === "1";

    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      alreadySeen = false;
    }

    const pendingFromHead = document.documentElement.getAttribute("data-webcare-intro") === "pending";
    const shouldShow = forceIntro || (!isBot && !reducedMotion && (!alreadySeen || pendingFromHead));

    if (!shouldShow) {
      document.documentElement.removeAttribute("data-webcare-intro");
      return;
    }

    // Keep data-webcare-intro="pending" veil active until .intro-3d-overlay is actually painted on top
    document.body.style.overflow = "hidden";

    const startTime = performance.now();
    let rafId = 0;

    // Activate splash overlay on next frame; veil stays at z-index 99998 until overlay renders at 99999
    const startFrame = window.requestAnimationFrame(() => {
      setPhase("active");

      const tick = (now: number) => {
        if (dismissedRef.current) return;

        const elapsed = now - startTime;
        const normalized = Math.min(elapsed / MIN_DISPLAY_MS, 1);
        // Smooth ease-out-cubic progress curve with realistic industrial telemetry pacing
        const eased = 1 - Math.pow(1 - normalized, 2.75);
        const nextVal = Math.min(Math.round(eased * 100), 100);

        progressRef.current = nextVal;
        setProgress(nextVal);

        if (normalized >= 1) {
          triggerExit();
          return;
        }

        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        triggerExit();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(startFrame);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
      window.removeEventListener("keydown", handleKeyDown);
      if (dismissedRef.current) {
        document.documentElement.removeAttribute("data-webcare-intro");
        document.body.style.overflow = "";
      }
    };
  }, [triggerExit]);

  // Drop the pre-hydration veil strictly AFTER .intro-3d-overlay (z-index 99999) has painted
  useEffect(() => {
    if (phase !== "active") return;
    const raf = window.requestAnimationFrame(() => {
      document.documentElement.removeAttribute("data-webcare-intro");
    });
    return () => window.cancelAnimationFrame(raf);
  }, [phase]);

  if (phase === "idle" || phase === "done") {
    return null;
  }

  const statusText =
    progress < 38
      ? isVi
        ? "Khởi tạo không gian kỹ thuật 3D..."
        : "Initializing 3D precision workspace..."
      : progress < 78
      ? isVi
        ? "Đồng bộ hệ thống kiểm định & đào tạo..."
        : "Syncing inspection & training systems..."
      : isVi
      ? "Sẵn sàng trải nghiệm WebCare"
      : "Ready for WebCare experience";

  return (
    <div
      className={`intro-3d-overlay ${phase === "exiting" ? "is-exiting" : ""}`}
      role="status"
      aria-live="polite"
      aria-label={isVi ? "Đang tải trang WebCare" : "Loading WebCare"}
    >
      {/* Subtle architectural blueprint grid & luminous radial core glow */}
      <div className="intro-3d-grid" aria-hidden="true" />
      <div className="intro-3d-aura" aria-hidden="true" />

      {/* Instant pure-CSS 3D Gyroscope emblem (frame-1 visible before WebGL canvas fades in) */}
      <div className={`intro-3d-css-core ${canvasReady ? "is-subtle" : ""}`} aria-hidden="true">
        <div className="intro-3d-orbit intro-3d-orbit-1" />
        <div className="intro-3d-orbit intro-3d-orbit-2" />
        <div className="intro-3d-shield-badge">
          <svg viewBox="0 0 256 256" width="38" height="38" aria-hidden="true">
            <path
              d="M208,56H48A8,8,0,0,0,40,64V128c0,57.19,34.82,102.58,84.45,119.53a8,8,0,0,0,7.1,0C181.18,230.58,216,185.19,216,128V64A8,8,0,0,0,208,56Z"
              fill="rgba(16, 185, 129, 0.16)"
              stroke="#34d399"
              strokeWidth="12"
            />
            <path
              d="M128,92v72m-32-36h64"
              fill="none"
              stroke="#6ee7b7"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="20"
            />
          </svg>
        </div>
      </div>

      {/* Interactive Three.js WebGL 3D Core + Gyroscope + Particle Field */}
      <div className={`intro-3d-canvas-shell ${canvasReady ? "is-ready" : ""}`}>
        <IntroSplash3DCanvas
          progressRef={progressRef}
          exitingRef={exitingRef}
          onReady={handleCanvasReady}
        />
      </div>

      {/* Top Executive Technical Telemetry Bar */}
      <div className="intro-3d-topbar">
        <div className="intro-3d-chip">
          <span className="intro-3d-pulse-dot" />
          <span>WEBCARE · PRECISION 3D</span>
        </div>
        <button
          type="button"
          className="intro-3d-skip-btn"
          onClick={triggerExit}
        >
          <span>{isVi ? "Bỏ qua" : "Skip"}</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      {/* Bottom Brand Identity & Laser Progress HUD */}
      <div className="intro-3d-hud">
        <div className="intro-3d-brand-row">
          <span className="intro-3d-brand-title">WEBCARE</span>
          <span className="intro-3d-brand-dot" aria-hidden="true" />
          <span className="intro-3d-brand-tag">ISO · QCVN · HSE</span>
        </div>

        <p className="intro-3d-subtitle">
          {isVi
            ? "Giải pháp Kiểm định An toàn, Môi trường & Đào tạo Doanh nghiệp"
            : "Industrial Safety Inspection, Environment & Enterprise Training"}
        </p>

        <div className="intro-3d-progress-wrap">
          <div className="intro-3d-progress-meta">
            <span className="intro-3d-status-label">{statusText}</span>
            <span className="intro-3d-percent">{String(progress).padStart(2, "0")}%</span>
          </div>
          <div className="intro-3d-progress-track">
            <div
              className="intro-3d-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Architectural Corner Reticles */}
      <span className="intro-3d-corner corner-tl" aria-hidden="true" />
      <span className="intro-3d-corner corner-tr" aria-hidden="true" />
      <span className="intro-3d-corner corner-bl" aria-hidden="true" />
      <span className="intro-3d-corner corner-br" aria-hidden="true" />
    </div>
  );
}

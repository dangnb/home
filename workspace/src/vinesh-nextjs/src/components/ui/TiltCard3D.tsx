"use client";

import { useEffect, useRef } from "react";

interface TiltCard3DProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  dark?: boolean;
  style?: React.CSSProperties;
}

export default function TiltCard3D({
  children,
  className,
  maxTilt = 8,
  dark = false,
  style,
}: TiltCard3DProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const baseTransformRef = useRef<string>(style?.transform ?? "");

  useEffect(() => {
    baseTransformRef.current = style?.transform ?? "";
  }, [style?.transform]);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const noHoverQuery = window.matchMedia("(hover: none)");
    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const isDisabled = () =>
      noHoverQuery.matches || reducedMotionQuery.matches || maxTilt <= 0;

    let rafId: number | null = null;
    let isHovered = false;

    let targetRotateX = 0;
    let targetRotateY = 0;
    let currentRotateX = 0;
    let currentRotateY = 0;

    let targetGlareX = 50;
    let targetGlareY = 50;
    let currentGlareX = 50;
    let currentGlareY = 50;

    let lastTimestamp = performance.now();

    const resetStyles = () => {
      card.removeAttribute("data-tilt-active");
      card.style.transform = baseTransformRef.current;
      card.style.willChange = "";
      card.style.setProperty("--glare-x", "50%");
      card.style.setProperty("--glare-y", "50%");
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const tick = (timestamp: number) => {
      const dt = Math.min(Math.max((timestamp - lastTimestamp) / 1000, 0), 0.05);
      lastTimestamp = timestamp;

      // Smooth frame-rate independent spring-like damping
      const factor = 1 - Math.exp(-14 * dt);

      currentRotateX += (targetRotateX - currentRotateX) * factor;
      currentRotateY += (targetRotateY - currentRotateY) * factor;
      currentGlareX += (targetGlareX - currentGlareX) * factor;
      currentGlareY += (targetGlareY - currentGlareY) * factor;

      card.style.transform = `perspective(1000px) rotateX(${currentRotateX.toFixed(3)}deg) rotateY(${currentRotateY.toFixed(3)}deg) translateZ(0)`;
      card.style.setProperty("--glare-x", `${currentGlareX.toFixed(2)}%`);
      card.style.setProperty("--glare-y", `${currentGlareY.toFixed(2)}%`);

      const settled =
        !isHovered &&
        Math.abs(currentRotateX) < 0.02 &&
        Math.abs(currentRotateY) < 0.02 &&
        Math.abs(currentGlareX - 50) < 0.1 &&
        Math.abs(currentGlareY - 50) < 0.1;

      if (settled) {
        currentRotateX = 0;
        currentRotateY = 0;
        currentGlareX = 50;
        currentGlareY = 50;
        rafId = null;
        resetStyles();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const ensureRunning = () => {
      if (rafId === null) {
        lastTimestamp = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerEnter = (event: PointerEvent) => {
      if (event.pointerType === "touch" || isDisabled()) return;
      isHovered = true;
      card.setAttribute("data-tilt-active", "true");
      card.style.willChange = "transform";
      ensureRunning();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || isDisabled()) return;
      const rect = card.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
      const ny = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1);

      targetRotateX = (0.5 - ny) * 2 * maxTilt;
      targetRotateY = (nx - 0.5) * 2 * maxTilt;
      targetGlareX = nx * 100;
      targetGlareY = ny * 100;

      if (!isHovered) {
        isHovered = true;
        card.setAttribute("data-tilt-active", "true");
        card.style.willChange = "transform";
      }
      ensureRunning();
    };

    const handlePointerLeave = () => {
      isHovered = false;
      card.removeAttribute("data-tilt-active");
      targetRotateX = 0;
      targetRotateY = 0;
      targetGlareX = 50;
      targetGlareY = 50;
      if (rafId !== null) {
        ensureRunning();
      } else {
        resetStyles();
      }
    };

    const handleCapabilityChange = () => {
      if (isDisabled()) {
        isHovered = false;
        stopLoop();
        resetStyles();
      }
    };

    card.addEventListener("pointerenter", handlePointerEnter, { passive: true });
    card.addEventListener("pointermove", handlePointerMove, { passive: true });
    card.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    card.addEventListener("pointercancel", handlePointerLeave, { passive: true });
    noHoverQuery.addEventListener("change", handleCapabilityChange);
    reducedMotionQuery.addEventListener("change", handleCapabilityChange);

    return () => {
      stopLoop();
      card.removeEventListener("pointerenter", handlePointerEnter);
      card.removeEventListener("pointermove", handlePointerMove);
      card.removeEventListener("pointerleave", handlePointerLeave);
      card.removeEventListener("pointercancel", handlePointerLeave);
      noHoverQuery.removeEventListener("change", handleCapabilityChange);
      reducedMotionQuery.removeEventListener("change", handleCapabilityChange);
      resetStyles();
    };
  }, [maxTilt]);

  const combinedClassName = [
    "tilt-card-3d",
    dark ? "tilt-card-dark" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={cardRef} className={combinedClassName} style={style}>
      <div className="tilt-card-glare" aria-hidden="true" />
      {children}
    </div>
  );
}

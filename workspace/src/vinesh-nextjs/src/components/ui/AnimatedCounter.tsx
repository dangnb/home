"use client";

import { useEffect, useRef, useState } from "react";

interface AnimatedCounterProps {
  value: string;
  duration?: number;
}

interface ParsedMetric {
  animatable: boolean;
  prefix: string;
  target: number;
  decimals: number;
  useGrouping: boolean;
  suffix: string;
}

const METRIC_PATTERN = /^([+$€£~><]*)(\d+(?:,\d{3})*(?:\.\d+)?)([^0-9/:-]*)$/;

function parseMetricValue(raw: string): ParsedMetric {
  const trimmed = raw.trim();
  const match = METRIC_PATTERN.exec(trimmed);
  if (!match) {
    return {
      animatable: false,
      prefix: "",
      target: 0,
      decimals: 0,
      useGrouping: false,
      suffix: "",
    };
  }

  const [, prefix, numericPart, suffix] = match;
  const useGrouping = numericPart.includes(",");
  const normalized = numericPart.replace(/,/g, "");
  const dotIndex = normalized.indexOf(".");
  const decimals = dotIndex === -1 ? 0 : normalized.length - dotIndex - 1;
  const target = Number.parseFloat(normalized);

  if (!Number.isFinite(target) || target <= 0) {
    return {
      animatable: false,
      prefix: "",
      target: 0,
      decimals: 0,
      useGrouping: false,
      suffix: "",
    };
  }

  return {
    animatable: true,
    prefix,
    target,
    decimals,
    useGrouping,
    suffix,
  };
}

function formatMetricFrame(current: number, parsed: ParsedMetric): string {
  let formattedNumber: string;
  if (parsed.decimals > 0) {
    formattedNumber = current.toFixed(parsed.decimals);
  } else {
    const rounded = Math.round(current);
    formattedNumber = parsed.useGrouping
      ? rounded.toLocaleString("en-US")
      : String(rounded);
  }
  return `${parsed.prefix}${formattedNumber}${parsed.suffix}`;
}

export default function AnimatedCounter({
  value,
  duration = 1400,
}: AnimatedCounterProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const [counterState, setCounterState] = useState<{
    source: string;
    text: string;
  }>({ source: value, text: value });

  useEffect(() => {
    const element = spanRef.current;
    if (!element) return;

    const parsed = parseMetricValue(value);
    if (!parsed.animatable) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      return;
    }

    let rafId: number | null = null;
    let hasStarted = false;
    let lastRendered = "";

    const safeDuration = Math.max(duration, 200);

    const startCounting = () => {
      if (hasStarted) return;
      hasStarted = true;
      const startTime = performance.now();

      const step = (now: number) => {
        const progress = Math.min((now - startTime) / safeDuration, 1);
        // Ease-out cubic for crisp deceleration into the final metric
        const eased = 1 - Math.pow(1 - progress, 3);
        const nextText =
          progress >= 1
            ? value
            : formatMetricFrame(parsed.target * eased, parsed);

        if (nextText !== lastRendered) {
          lastRendered = nextText;
          setCounterState({ source: value, text: nextText });
        }

        if (progress < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          rafId = null;
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            observer.disconnect();
            startCounting();
            break;
          }
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [value, duration]);

  const displayedValue =
    counterState.source === value ? counterState.text : value;

  return (
    <span ref={spanRef} style={{ fontVariantNumeric: "tabular-nums" }}>
      {displayedValue}
    </span>
  );
}

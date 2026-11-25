"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying float vElevation;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float wave1 = sin(pos.x * 0.34 + uTime * 0.38) * cos(pos.y * 0.42 + uTime * 0.24) * 0.44;
    float wave2 = sin(pos.x * 0.17 - pos.y * 0.28 + uTime * 0.22) * 0.28;
    float elevation = wave1 + wave2;

    pos.z += elevation;
    vElevation = elevation;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying float vElevation;

  void main() {
    // Soft architectural grid lines (GPU-smooth, zero extra draw calls)
    vec2 gridUv = vec2(vUv.x * 32.0, vUv.y * 15.0 - uTime * 0.08);
    vec2 cell = abs(fract(gridUv - 0.5) - 0.5);
    float lineX = 1.0 - smoothstep(0.0, 0.032, cell.x);
    float lineY = 1.0 - smoothstep(0.0, 0.042, cell.y);
    float gridLine = max(lineX * 0.85, lineY);

    // Subtle elevation-driven color shift: deep emerald -> luminous mint
    float crest = smoothstep(-0.55, 0.65, vElevation);
    vec3 baseColor = vec3(0.02, 0.59, 0.41);   // #059669
    vec3 peakColor = vec3(0.20, 0.83, 0.60);   // #34d399
    vec3 color = mix(baseColor, peakColor, crest);

    // Soft vignette fade on all edges so horizon dissolves seamlessly
    float fadeX = smoothstep(0.0, 0.24, vUv.x) * smoothstep(1.0, 0.76, vUv.x);
    float fadeY = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.38, vUv.y);
    float edgeMask = fadeX * fadeY;

    // Gentle translucent silk surface + crisp fine lines
    float surfaceAlpha = (0.045 + crest * 0.055);
    float lineAlpha = gridLine * (0.20 + crest * 0.22);
    float finalAlpha = (surfaceAlpha + lineAlpha) * edgeMask;

    gl_FragColor = vec4(color, finalAlpha);
  }
`;

export default function Hero3DScene() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const canvas = renderer.domElement;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const initialWidth = container.clientWidth || window.innerWidth || 1280;
    const initialHeight = container.clientHeight || window.innerHeight || 720;

    const camera = new THREE.PerspectiveCamera(
      46,
      initialWidth / Math.max(initialHeight, 1),
      0.1,
      60
    );
    camera.position.set(0, 1.55, 7.6);
    camera.lookAt(0, -1.35, -1.6);

    const waveUniforms = {
      uTime: { value: 0 },
    };

    // Single minimal 3D architectural horizon ribbon wave
    const waveGeometry = new THREE.PlaneGeometry(26, 12, 64, 28);
    const waveMaterial = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: waveUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });

    const waveMesh = new THREE.Mesh(waveGeometry, waveMaterial);
    waveMesh.rotation.x = -Math.PI * 0.42;
    waveMesh.position.set(0, -2.05, -1.5);
    scene.add(waveMesh);

    const updateLayout = (width: number, height: number) => {
      const safeWidth = Math.max(width, 1);
      const safeHeight = Math.max(height, 1);

      camera.aspect = safeWidth / safeHeight;
      camera.position.z = safeWidth < 768 ? 8.8 : 7.6;
      camera.updateProjectionMatrix();

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(safeWidth, safeHeight, false);

      waveMesh.position.y = safeWidth < 768 ? -2.35 : -2.05;
    };

    updateLayout(initialWidth, initialHeight);

    const motionMediaQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    let prefersReducedMotion = motionMediaQuery.matches;
    let isInViewport = true;
    let isTabVisible = !document.hidden;
    let isContextLost = false;
    let isDisposed = false;
    let rafId: number | null = null;

    let targetPointerX = 0;
    let targetPointerY = 0;
    let currentPointerX = 0;
    let currentPointerY = 0;

    let lastTimestamp = performance.now();

    const renderStaticFrame = () => {
      if (isDisposed || isContextLost) return;
      renderer.render(scene, camera);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const animate = (timestamp: number) => {
      if (
        isDisposed ||
        isContextLost ||
        prefersReducedMotion ||
        !isInViewport ||
        !isTabVisible
      ) {
        rafId = null;
        return;
      }

      const rawDt = (timestamp - lastTimestamp) / 1000;
      lastTimestamp = timestamp;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      waveUniforms.uTime.value += dt;

      // Ultra-gentle pointer depth tilt (calm, executive feel)
      const lerpAlpha = 1 - Math.exp(-3.0 * dt);
      currentPointerX += (targetPointerX - currentPointerX) * lerpAlpha;
      currentPointerY += (targetPointerY - currentPointerY) * lerpAlpha;

      waveMesh.rotation.z = -currentPointerX * 0.045;
      waveMesh.rotation.x = -Math.PI * 0.42 + currentPointerY * 0.032;

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    const syncLoopState = () => {
      if (isDisposed || isContextLost) {
        stopLoop();
        return;
      }

      if (prefersReducedMotion) {
        stopLoop();
        renderStaticFrame();
        return;
      }

      if (isInViewport && isTabVisible) {
        if (rafId === null) {
          lastTimestamp = performance.now();
          rafId = window.requestAnimationFrame(animate);
        }
      } else {
        stopLoop();
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (prefersReducedMotion || event.pointerType === "touch") return;
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      targetPointerX = (event.clientX / vw) * 2 - 1;
      targetPointerY = -(event.clientY / vh) * 2 + 1;
    };

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      syncLoopState();
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
      syncLoopState();
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      isContextLost = true;
      stopLoop();
    };

    const handleContextRestored = () => {
      isContextLost = false;
      syncLoopState();
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    motionMediaQuery.addEventListener("change", handleMotionChange);
    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          updateLayout(width, height);
          if (prefersReducedMotion) {
            renderStaticFrame();
          }
        }
      }
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInViewport = entry.isIntersecting;
        syncLoopState();
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    syncLoopState();

    return () => {
      isDisposed = true;
      stopLoop();

      resizeObserver.disconnect();
      intersectionObserver.disconnect();

      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      motionMediaQuery.removeEventListener("change", handleMotionChange);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);

      waveGeometry.dispose();
      waveMaterial.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return <div ref={containerRef} className="hero-3d-canvas-wrap" aria-hidden="true" />;
}

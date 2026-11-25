"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const DESKTOP_PARTICLE_COUNT = 220;
const MOBILE_PARTICLE_COUNT = 90;

interface OrbitalRingConfig {
  radius: number;
  tube: number;
  color: number;
  opacity: number;
  tilt: readonly [number, number, number];
  spinSpeed: number;
  precessSpeed: number;
  nodeAngles: readonly [number, number];
  isAmber: boolean;
}

const ORBITAL_RINGS: readonly OrbitalRingConfig[] = [
  {
    radius: 2.25,
    tube: 0.018,
    color: 0x10b981,
    opacity: 0.72,
    tilt: [Math.PI * 0.36, Math.PI * 0.14, 0],
    spinSpeed: 0.34,
    precessSpeed: 0.04,
    nodeAngles: [0.35, 0.35 + Math.PI],
    isAmber: false,
  },
  {
    radius: 2.65,
    tube: 0.016,
    color: 0x34d399,
    opacity: 0.58,
    tilt: [-Math.PI * 0.28, Math.PI * 0.38, 0.22],
    spinSpeed: -0.24,
    precessSpeed: -0.03,
    nodeAngles: [1.35, 1.35 + Math.PI * 0.88],
    isAmber: false,
  },
  {
    radius: 3.05,
    tube: 0.014,
    color: 0xf59e0b,
    opacity: 0.45,
    tilt: [Math.PI * 0.22, -Math.PI * 0.4, 0.48],
    spinSpeed: 0.18,
    precessSpeed: 0.025,
    nodeAngles: [2.15, 2.15 + Math.PI],
    isAmber: true,
  },
];

/** Deterministic PRNG for consistent, well-balanced telemetry particle layout. */
function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Creates a lightweight radial glow sprite texture for ambient particles. */
function createParticleTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
  gradient.addColorStop(0.4, "rgba(255, 255, 255, 0.7)");
  gradient.addColorStop(1, "rgba(255, 255, 255, 0)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 32, 32);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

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
      // Gracefully fall back to empty container when WebGL is unavailable
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const canvas = renderer.domElement;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const initialWidth = container.clientWidth || window.innerWidth || 1280;
    const initialHeight = container.clientHeight || window.innerHeight || 720;

    const camera = new THREE.PerspectiveCamera(
      45,
      initialWidth / Math.max(initialHeight, 1),
      0.1,
      100
    );
    camera.position.set(0, 0, initialWidth < 768 ? 9.2 : 8.2);

    // Primary sculptural assembly
    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // Light rig tracks main assembly offset so facets stay evenly sculpted across breakpoints
    const lightRig = new THREE.Group();
    scene.add(lightRig);

    const ambientLight = new THREE.AmbientLight(0xd1fae5, 0.65);
    scene.add(ambientLight);

    const emeraldPointLight = new THREE.PointLight(0x10b981, 22, 24, 1.5);
    emeraldPointLight.position.set(-3.4, 2.4, 4.4);
    lightRig.add(emeraldPointLight);

    const coolKeyLight = new THREE.PointLight(0xe0f2fe, 26, 26, 1.5);
    coolKeyLight.position.set(4.2, 3.6, 5.0);
    lightRig.add(coolKeyLight);

    const amberRimLight = new THREE.PointLight(0xf59e0b, 14, 20, 1.5);
    amberRimLight.position.set(-4.0, -3.0, -2.6);
    lightRig.add(amberRimLight);

    // 1. Inner Emerald Core
    const coreGeometry = new THREE.IcosahedronGeometry(1.15, 1);
    const coreMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x059669,
      emissive: 0x10b981,
      emissiveIntensity: 0.45,
      roughness: 0.2,
      metalness: 0.65,
      clearcoat: 0.48,
      clearcoatRoughness: 0.22,
      flatShading: true,
    });
    const innerCore = new THREE.Mesh(coreGeometry, coreMaterial);
    innerCore.rotation.set(0.35, 0.6, 0.1);
    mainGroup.add(innerCore);

    // 2. Outer Geodesic Wireframe
    const outerBaseGeometry = new THREE.IcosahedronGeometry(1.75, 2);
    const outerEdgesGeometry = new THREE.EdgesGeometry(outerBaseGeometry, 1);
    outerBaseGeometry.dispose();

    const outerWireMaterial = new THREE.LineBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.38,
    });
    const outerWireframe = new THREE.LineSegments(
      outerEdgesGeometry,
      outerWireMaterial
    );
    outerWireframe.rotation.set(-0.2, 0.42, 0.14);
    mainGroup.add(outerWireframe);

    // 3. Precision Orbital Rings & 6 Orbital Sensor Nodes
    const sharedNodeGeometry = new THREE.SphereGeometry(0.055, 12, 12);
    const emeraldNodeMaterial = new THREE.MeshStandardMaterial({
      color: 0x6ee7b7,
      emissive: 0x34d399,
      emissiveIntensity: 1.15,
      roughness: 0.15,
      metalness: 0.3,
    });
    const amberNodeMaterial = new THREE.MeshStandardMaterial({
      color: 0xfcd34d,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.0,
      roughness: 0.2,
      metalness: 0.35,
      transparent: true,
      opacity: 0.88,
    });

    interface AnimatedRing {
      tiltGroup: THREE.Group;
      spinGroup: THREE.Group;
      spinSpeed: number;
      precessSpeed: number;
    }

    const animatedRings: AnimatedRing[] = ORBITAL_RINGS.map((config) => {
      const tiltGroup = new THREE.Group();
      tiltGroup.rotation.set(config.tilt[0], config.tilt[1], config.tilt[2]);

      const spinGroup = new THREE.Group();
      tiltGroup.add(spinGroup);

      const ringGeometry = new THREE.TorusGeometry(
        config.radius,
        config.tube,
        12,
        96
      );
      const ringMaterial = new THREE.MeshStandardMaterial({
        color: config.color,
        emissive: config.color,
        emissiveIntensity: config.isAmber ? 0.55 : 0.5,
        roughness: 0.25,
        metalness: 0.68,
        transparent: true,
        opacity: config.opacity,
      });
      const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
      spinGroup.add(ringMesh);

      const nodeMaterial = config.isAmber
        ? amberNodeMaterial
        : emeraldNodeMaterial;

      for (const angle of config.nodeAngles) {
        const node = new THREE.Mesh(sharedNodeGeometry, nodeMaterial);
        node.position.set(
          Math.cos(angle) * config.radius,
          Math.sin(angle) * config.radius,
          0
        );
        spinGroup.add(node);
      }

      mainGroup.add(tiltGroup);
      return {
        tiltGroup,
        spinGroup,
        spinSpeed: config.spinSpeed,
        precessSpeed: config.precessSpeed,
      };
    });

    // 4. Ambient Telemetry Particles
    const random = createSeededRandom(20260519);
    const positions = new Float32Array(DESKTOP_PARTICLE_COUNT * 3);
    const colors = new Float32Array(DESKTOP_PARTICLE_COUNT * 3);

    const emeraldColor = new THREE.Color(0x34d399);
    const slateWhiteColor = new THREE.Color(0xe2e8f0);
    const tempColor = new THREE.Color();

    for (let i = 0; i < DESKTOP_PARTICLE_COUNT; i++) {
      const u = random();
      const v = random();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const radius = 3.2 + random() * 5.2;

      const idx = i * 3;
      positions[idx] = radius * Math.sin(phi) * Math.cos(theta) * 1.35;
      positions[idx + 1] = radius * Math.cos(phi) * 0.9;
      positions[idx + 2] = radius * Math.sin(phi) * Math.sin(theta) - 0.8;

      const mixFactor = random() < 0.65 ? random() * 0.35 : 0.65 + random() * 0.35;
      tempColor.copy(emeraldColor).lerp(slateWhiteColor, mixFactor);
      colors[idx] = tempColor.r;
      colors[idx + 1] = tempColor.g;
      colors[idx + 2] = tempColor.b;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );
    particleGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    particleGeometry.setDrawRange(
      0,
      initialWidth < 768 ? MOBILE_PARTICLE_COUNT : DESKTOP_PARTICLE_COUNT
    );

    const particleTexture = createParticleTexture();
    const particleMaterial = new THREE.PointsMaterial({
      size: 0.085,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      map: particleTexture ?? undefined,
      alphaTest: 0.01,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    let baseGroupY = 0.04;

    // Responsive layout & resize handler
    const updateLayout = (width: number, height: number) => {
      const safeWidth = Math.max(width, 1);
      const safeHeight = Math.max(height, 1);
      const aspect = safeWidth / safeHeight;

      camera.aspect = aspect;
      camera.position.z = safeWidth < 768 ? 9.2 : 8.2;
      camera.updateProjectionMatrix();

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(safeWidth, safeHeight, false);

      if (safeWidth >= 1024) {
        const offsetX = aspect > 1.6 ? 2.05 : 1.9;
        const desktopScale = safeWidth >= 1400 ? 1.0 : 0.92;
        baseGroupY = 0.04;
        mainGroup.position.set(offsetX, baseGroupY, 0);
        mainGroup.scale.setScalar(desktopScale);
        lightRig.position.set(offsetX, baseGroupY, 0);
      } else if (safeWidth >= 768) {
        baseGroupY = 0.08;
        mainGroup.position.set(0, baseGroupY, 0);
        mainGroup.scale.setScalar(0.82);
        lightRig.position.set(0, baseGroupY, 0);
      } else {
        const mobileScale = safeWidth < 440 ? 0.6 : 0.68;
        baseGroupY = 0.12;
        mainGroup.position.set(0, baseGroupY, 0);
        mainGroup.scale.setScalar(mobileScale);
        lightRig.position.set(0, baseGroupY, 0);
      }

      particleGeometry.setDrawRange(
        0,
        safeWidth < 768 ? MOBILE_PARTICLE_COUNT : DESKTOP_PARTICLE_COUNT
      );
    };

    updateLayout(initialWidth, initialHeight);

    // Animation, pointer parallax & visibility state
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
    let elapsedTime = 0;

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
      // Cap delta time so tab resumes never cause large jumps
      const dt = Math.min(Math.max(rawDt, 0), 0.05);
      elapsedTime += dt;

      // Frame-rate independent smooth pointer interpolation
      const lerpAlpha = 1 - Math.exp(-4.5 * dt);
      currentPointerX += (targetPointerX - currentPointerX) * lerpAlpha;
      currentPointerY += (targetPointerY - currentPointerY) * lerpAlpha;

      // Inner emerald core rotation + gentle luminous pulse
      innerCore.rotation.y += 0.32 * dt;
      innerCore.rotation.x += 0.14 * dt;
      coreMaterial.emissiveIntensity = 0.45 + Math.sin(elapsedTime * 1.4) * 0.07;

      // Outer geodesic wireframe counter-rotation
      outerWireframe.rotation.y -= 0.14 * dt;
      outerWireframe.rotation.x += 0.07 * dt;

      // Orbital rings & sensor nodes revolution
      for (const ring of animatedRings) {
        ring.spinGroup.rotation.z += ring.spinSpeed * dt;
        ring.tiltGroup.rotation.y += ring.precessSpeed * dt;
      }

      // Main group subtle float + pointer parallax tilt
      mainGroup.rotation.y = currentPointerX * 0.32;
      mainGroup.rotation.x = -currentPointerY * 0.22;
      mainGroup.position.y = baseGroupY + Math.sin(elapsedTime * 0.9) * 0.08;

      // Ambient telemetry particles gentle drift + depth counter-parallax
      particles.rotation.y = elapsedTime * 0.032 - currentPointerX * 0.09;
      particles.rotation.x = elapsedTime * 0.012 + currentPointerY * 0.06;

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

    // Kick off initial static frame or 60fps loop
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

      // Traverse scene and dispose every unique geometry, material, and texture
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      const textures = new Set<THREE.Texture>();

      if (particleTexture) {
        textures.add(particleTexture);
      }

      scene.traverse((object) => {
        if (
          object instanceof THREE.Mesh ||
          object instanceof THREE.LineSegments ||
          object instanceof THREE.Points
        ) {
          geometries.add(object.geometry);
          const matList = Array.isArray(object.material)
            ? object.material
            : [object.material];
          for (const mat of matList) {
            materials.add(mat);
            if ("map" in mat && mat.map instanceof THREE.Texture) {
              textures.add(mat.map);
            }
          }
        }
      });

      geometries.forEach((geometry) => geometry.dispose());
      textures.forEach((texture) => texture.dispose());
      materials.forEach((material) => material.dispose());

      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return <div ref={containerRef} className="hero-3d-canvas-wrap" aria-hidden="true" />;
}

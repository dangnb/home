"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface IntroSplash3DCanvasProps {
  progressRef: React.MutableRefObject<number>;
  exitingRef: React.MutableRefObject<boolean>;
  onReady?: () => void;
}

export default function IntroSplash3DCanvas({
  progressRef,
  exitingRef,
  onReady,
}: IntroSplash3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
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

    const width = container.clientWidth || window.innerWidth || 1280;
    const height = container.clientHeight || window.innerHeight || 720;
    const camera = new THREE.PerspectiveCamera(44, width / Math.max(height, 1), 0.1, 80);
    camera.position.set(0, 0.2, width < 640 ? 9.4 : 7.6);
    camera.lookAt(0, 0, 0);

    // Lighting — Emerald Industrial Precision & Subtle Warm Amber Rim
    const ambientLight = new THREE.AmbientLight(0xd1fae5, 0.55);
    scene.add(ambientLight);

    const keyLight = new THREE.PointLight(0x10b981, 24, 24, 1.4);
    keyLight.position.set(3.2, 3.6, 5.2);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x34d399, 18, 22, 1.5);
    rimLight.position.set(-4.2, -2.5, 4.0);
    scene.add(rimLight);

    const accentLight = new THREE.PointLight(0xf59e0b, 10, 18, 1.6);
    accentLight.position.set(0, -4.0, -3.0);
    scene.add(accentLight);

    // Master rotating precision assembly
    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 0.25, 0);
    scene.add(coreGroup);

    // 1. Inner luminous energy octahedron core
    const innerCoreGeo = new THREE.OctahedronGeometry(0.68, 0);
    const innerCoreMat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x059669,
      emissiveIntensity: 1.55,
      roughness: 0.18,
      metalness: 0.72,
      flatShading: true,
    });
    const innerCoreMesh = new THREE.Mesh(innerCoreGeo, innerCoreMat);
    coreGroup.add(innerCoreMesh);

    // 2. Faceted crystalline icosahedron shield shell
    const outerCrystalGeo = new THREE.IcosahedronGeometry(1.28, 0);
    const outerCrystalMat = new THREE.MeshPhysicalMaterial({
      color: 0x064e3b,
      emissive: 0x047857,
      emissiveIntensity: 0.32,
      roughness: 0.14,
      metalness: 0.22,
      transparent: true,
      opacity: 0.42,
      flatShading: true,
      side: THREE.DoubleSide,
    });
    const outerCrystalMesh = new THREE.Mesh(outerCrystalGeo, outerCrystalMat);
    coreGroup.add(outerCrystalMesh);

    // 3. Crisp luminous wireframe edges around the crystal shell
    const crystalEdgesGeo = new THREE.EdgesGeometry(outerCrystalGeo);
    const crystalEdgesMat = new THREE.LineBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.88,
    });
    const crystalEdges = new THREE.LineSegments(crystalEdgesGeo, crystalEdgesMat);
    outerCrystalMesh.add(crystalEdges);

    // 4. Primary Gyroscope Precision Ring (Emerald)
    const ring1Geo = new THREE.TorusGeometry(2.05, 0.022, 16, 96);
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 0.9,
      roughness: 0.25,
      metalness: 0.85,
      transparent: true,
      opacity: 0.9,
    });
    const ring1Mesh = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1Mesh.rotation.set(Math.PI * 0.32, Math.PI * 0.12, 0);
    coreGroup.add(ring1Mesh);

    // 5. Secondary Counter-Rotating Gyroscope Ring (Mint + calibration ticks)
    const ring2Geo = new THREE.TorusGeometry(2.42, 0.014, 12, 96);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0x6ee7b7,
      transparent: true,
      opacity: 0.48,
    });
    const ring2Mesh = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2Mesh.rotation.set(-Math.PI * 0.36, -Math.PI * 0.18, Math.PI * 0.15);
    coreGroup.add(ring2Mesh);

    // 6. Outer Precision Calibration Dashed Ring (Amber + Emerald nodes)
    const ring3Geo = new THREE.TorusGeometry(2.85, 0.009, 8, 120);
    const ring3Mat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.34,
    });
    const ring3Mesh = new THREE.Mesh(ring3Geo, ring3Mat);
    ring3Mesh.rotation.set(Math.PI * 0.48, 0.05, 0);
    coreGroup.add(ring3Mesh);

    // 7. Orbital Telemetry Nodes on Rings
    const nodeGeo = new THREE.SphereGeometry(0.055, 12, 12);
    const nodeEmeraldMat = new THREE.MeshBasicMaterial({ color: 0x6ee7b7 });
    const nodeAmberMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });

    const orbitalNodes: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const isAmber = i % 3 === 0;
      const node = new THREE.Mesh(nodeGeo, isAmber ? nodeAmberMat : nodeEmeraldMat);
      const radius = i % 2 === 0 ? 2.05 : 2.42;
      node.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
      if (i % 2 === 0) {
        ring1Mesh.add(node);
      } else {
        ring2Mesh.add(node);
      }
      orbitalNodes.push(node);
    }

    // 8. 3D Spherical Particle Constellation Field
    const particleCount = width < 640 ? 110 : 185;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);

    const colorMint = new THREE.Color(0x6ee7b7);
    const colorEmerald = new THREE.Color(0x10b981);
    const colorAmber = new THREE.Color(0xfbbf24);

    for (let i = 0; i < particleCount; i++) {
      const r = 2.6 + Math.random() * 4.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      particlePositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      particlePositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.72;
      particlePositions[i * 3 + 2] = r * Math.cos(phi);

      const pick = Math.random();
      const c = pick > 0.88 ? colorAmber : pick > 0.45 ? colorMint : colorEmerald;
      particleColors[i * 3] = c.r;
      particleColors[i * 3 + 1] = c.g;
      particleColors[i * 3 + 2] = c.b;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    particlesGeo.setAttribute("color", new THREE.BufferAttribute(particleColors, 3));

    const particlesMat = new THREE.PointsMaterial({
      size: width < 640 ? 0.06 : 0.052,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particlesGeo, particlesMat);
    particles.position.set(0, 0.25, 0);
    scene.add(particles);

    const updateSize = (w: number, h: number) => {
      const safeW = Math.max(w, 1);
      const safeH = Math.max(h, 1);
      camera.aspect = safeW / safeH;
      camera.position.z = safeW < 640 ? 9.4 : 7.6;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(safeW, safeH, false);
    };

    updateSize(width, height);

    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      pointerX = (e.clientX / vw) * 2 - 1;
      pointerY = -(e.clientY / vh) * 2 + 1;
    };

    const handleResize = () => {
      if (!container) return;
      updateSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    let isDisposed = false;
    let rafId: number | null = null;
    let elapsed = 0;
    let exitBlend = 0;
    let lastTime = performance.now();
    let readyNotified = false;

    const animate = (now: number) => {
      if (isDisposed) return;

      const dt = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05);
      lastTime = now;
      elapsed += dt;

      const progress = Math.min(Math.max(progressRef.current / 100, 0), 1);
      const isExiting = exitingRef.current;

      if (isExiting) {
        exitBlend = Math.min(exitBlend + dt * 2.6, 1);
      }

      // Smooth pointer tilt
      const lerp = 1 - Math.exp(-5.0 * dt);
      smoothPointerX += (pointerX - smoothPointerX) * lerp;
      smoothPointerY += (pointerY - smoothPointerY) * lerp;

      // Speed gently builds with loading energy
      const spinBoost = 1 + progress * 0.75 + exitBlend * 2.2;

      innerCoreMesh.rotation.y += dt * 1.15 * spinBoost;
      innerCoreMesh.rotation.x += dt * 0.72 * spinBoost;

      outerCrystalMesh.rotation.y -= dt * 0.52 * spinBoost;
      outerCrystalMesh.rotation.z += dt * 0.35 * spinBoost;

      ring1Mesh.rotation.z += dt * 0.78 * spinBoost;
      ring1Mesh.rotation.x = Math.PI * 0.32 + Math.sin(elapsed * 1.1) * 0.08;

      ring2Mesh.rotation.z -= dt * 0.62 * spinBoost;
      ring2Mesh.rotation.y = -Math.PI * 0.18 + Math.cos(elapsed * 0.9) * 0.12;

      ring3Mesh.rotation.z += dt * 0.34 * spinBoost;

      // Organic breathing scale + entrance bloom + exit zoom-through
      const introScale = Math.min(0.65 + elapsed * 0.9, 1);
      const pulse = 1 + Math.sin(elapsed * 3.4) * 0.032;
      const exitExpand = 1 + exitBlend * 0.65;
      coreGroup.scale.setScalar(introScale * pulse * exitExpand);

      // Subtle floating levitation + pointer depth response
      coreGroup.position.y = 0.25 + Math.sin(elapsed * 2.1) * 0.08 + smoothPointerY * 0.18;
      coreGroup.position.x = smoothPointerX * 0.24;
      coreGroup.rotation.y = smoothPointerX * 0.22;
      coreGroup.rotation.x = -smoothPointerY * 0.16;

      // Particles orbit & gently expand during reveal
      particles.rotation.y += dt * (0.14 + exitBlend * 0.55);
      particles.rotation.x = Math.sin(elapsed * 0.4) * 0.12;
      particles.scale.setScalar(1 + exitBlend * 0.9);
      particlesMat.opacity = 0.78 * (1 - exitBlend * 0.85);

      // Dynamic inner glow intensity
      innerCoreMat.emissiveIntensity = 1.3 + progress * 0.9 + Math.sin(elapsed * 4.5) * 0.25;
      crystalEdgesMat.opacity = 0.88 * (1 - exitBlend * 0.7);
      ring1Mat.opacity = 0.9 * (1 - exitBlend * 0.75);
      ring2Mat.opacity = 0.48 * (1 - exitBlend * 0.8);
      ring3Mat.opacity = 0.34 * (1 - exitBlend * 0.85);

      // Smooth camera push on exit
      const baseZ = (container.clientWidth || window.innerWidth) < 640 ? 9.4 : 7.6;
      camera.position.z = baseZ - exitBlend * 2.8;
      camera.position.x = smoothPointerX * 0.35;
      camera.position.y = 0.2 + smoothPointerY * 0.22;
      camera.lookAt(0, 0.2, 0);

      renderer.render(scene, camera);

      if (!readyNotified) {
        readyNotified = true;
        onReady?.();
      }

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      isDisposed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);

      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);

      orbitalNodes.length = 0;
      innerCoreGeo.dispose();
      innerCoreMat.dispose();
      outerCrystalGeo.dispose();
      outerCrystalMat.dispose();
      crystalEdgesGeo.dispose();
      crystalEdgesMat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      ring3Geo.dispose();
      ring3Mat.dispose();
      nodeGeo.dispose();
      nodeEmeraldMat.dispose();
      nodeAmberMat.dispose();
      particlesGeo.dispose();
      particlesMat.dispose();
      renderer.dispose();

      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [progressRef, exitingRef, onReady]);

  return <div ref={mountRef} className="intro-3d-canvas" aria-hidden="true" />;
}

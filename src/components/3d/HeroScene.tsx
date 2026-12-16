"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Billboard,
  Environment,
  Lightformer,
  RoundedBox,
  Text,
} from "@react-three/drei";
import * as THREE from "three";
import { useGrowthScrollRef } from "@/components/home/GrowthScrollContext";

interface EdgeTransform {
  position: [number, number, number];
  rotation: [number, number, number];
}

interface OrbitConfig {
  id: "attract" | "convert" | "automate";
  label: string;
  description: string;
  radius: number;
  speed: number;
  phaseOffset: number;
  tilt: [number, number, number];
  color: string;
}

const CUBE_SIZE = 1.64;
const HALF = CUBE_SIZE / 2;
const EDGE_THICKNESS = 0.036;

const NOOP_RAYCAST = () => {};

function WakeRenderLoop({ active }: { active: boolean }) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (active) invalidate();
  }, [active, invalidate]);

  return null;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

const EDGE_TRANSFORMS: EdgeTransform[] = [
  // 4 vertical edges
  { position: [HALF, 0, HALF], rotation: [0, 0, 0] },
  { position: [-HALF, 0, HALF], rotation: [0, 0, 0] },
  { position: [HALF, 0, -HALF], rotation: [0, 0, 0] },
  { position: [-HALF, 0, -HALF], rotation: [0, 0, 0] },
  // 4 horizontal X edges
  { position: [0, HALF, HALF], rotation: [0, 0, Math.PI / 2] },
  { position: [0, -HALF, HALF], rotation: [0, 0, Math.PI / 2] },
  { position: [0, HALF, -HALF], rotation: [0, 0, Math.PI / 2] },
  { position: [0, -HALF, -HALF], rotation: [0, 0, Math.PI / 2] },
  // 4 horizontal Z edges
  { position: [HALF, HALF, 0], rotation: [Math.PI / 2, 0, 0] },
  { position: [-HALF, HALF, 0], rotation: [Math.PI / 2, 0, 0] },
  { position: [HALF, -HALF, 0], rotation: [Math.PI / 2, 0, 0] },
  { position: [-HALF, -HALF, 0], rotation: [Math.PI / 2, 0, 0] },
];

const CORNER_POSITIONS: [number, number, number][] = [
  [HALF, HALF, HALF],
  [-HALF, HALF, HALF],
  [HALF, -HALF, HALF],
  [-HALF, -HALF, HALF],
  [HALF, HALF, -HALF],
  [-HALF, HALF, -HALF],
  [HALF, -HALF, -HALF],
  [-HALF, -HALF, -HALF],
];

const ORBITS: OrbitConfig[] = [
  {
    id: "attract",
    label: "ATTRACT",
    description: "3D Web & Digital Presence",
    radius: 2.34,
    speed: 0.42,
    phaseOffset: 0.2,
    tilt: [0.48, 0.25, -0.35],
    color: "#22d3ee",
  },
  {
    id: "convert",
    label: "CONVERT",
    description: "Lead Generation",
    radius: 2.74,
    speed: -0.34,
    phaseOffset: 2.3,
    tilt: [-0.62, 0.4, 0.52],
    color: "#8b5cf6",
  },
  {
    id: "automate",
    label: "AUTOMATE",
    description: "AI + CRM Automation",
    radius: 3.12,
    speed: 0.27,
    phaseOffset: 4.1,
    tilt: [0.22, -0.55, 0.78],
    color: "#e879f9",
  },
];

const TRAIL_DOTS_PER_ORBIT = 12;
const TOTAL_ORBIT_TRAIL_DOTS = ORBITS.length * TRAIL_DOTS_PER_ORBIT;
const FIBER_CURVE_COUNT = 28;
const FIBER_SEGMENTS_PER_CURVE = 24;

interface SceneScratch {
  dummy: THREE.Object3D;
  vec: THREE.Vector3;
  quat: THREE.Quaternion;
  euler: THREE.Euler;
  color: THREE.Color;
  sceneFocus: [number, number, number];
  scrollState: {
    cubeX: number;
    cubeY: number;
    rotX: number;
    rotY: number;
    rotZ: number;
    scale: number;
  };
}

function createSceneScratch(): SceneScratch {
  return {
    dummy: new THREE.Object3D(),
    vec: new THREE.Vector3(),
    quat: new THREE.Quaternion(),
    euler: new THREE.Euler(),
    color: new THREE.Color(),
    sceneFocus: [0, 0, 0],
    scrollState: {
      cubeX: 0,
      cubeY: 0,
      rotX: 0,
      rotY: 0,
      rotZ: 0,
      scale: 1,
    },
  };
}

function createCircuitTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#03010a";
    ctx.fillRect(0, 0, size, size);

    const centerGlow = ctx.createRadialGradient(
      size / 2,
      size / 2,
      12,
      size / 2,
      size / 2,
      size * 0.52,
    );
    centerGlow.addColorStop(0, "rgba(168, 85, 247, 0.65)");
    centerGlow.addColorStop(0.45, "rgba(56, 189, 248, 0.28)");
    centerGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = centerGlow;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = "rgba(99, 102, 241, 0.14)";
    ctx.lineWidth = 1;
    const step = 32;
    for (let i = 0; i <= size; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }

    const traceColors = ["#22d3ee", "#3b82f6", "#a855f7", "#e879f9"];
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < 64; i++) {
      const color = traceColors[i % traceColors.length];
      ctx.strokeStyle = color;
      ctx.lineWidth = rand() > 0.7 ? 2.2 : 1.15;
      ctx.globalAlpha = 0.45 + rand() * 0.45;

      let x = Math.floor(rand() * 16) * step;
      let y = Math.floor(rand() * 16) * step;
      ctx.beginPath();
      ctx.moveTo(x, y);

      const segments = 3 + Math.floor(rand() * 4);
      for (let s = 0; s < segments; s++) {
        const dir = Math.floor(rand() * 4);
        const len = (1 + Math.floor(rand() * 3)) * step * 0.5;
        if (dir === 0) x += len;
        else if (dir === 1) x -= len;
        else if (dir === 2) y += len;
        else y -= len;
        ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 0.85;
    const borderGrad = ctx.createLinearGradient(0, 0, size, size);
    borderGrad.addColorStop(0, "#22d3ee");
    borderGrad.addColorStop(0.5, "#a855f7");
    borderGrad.addColorStop(1, "#e879f9");
    ctx.strokeStyle = borderGrad;
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, size - 16, size - 16);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function createFloorGlowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      4,
      size / 2,
      size / 2,
      size / 2,
    );
    grad.addColorStop(0, "rgba(56, 189, 248, 0.42)");
    grad.addColorStop(0.32, "rgba(139, 92, 246, 0.24)");
    grad.addColorStop(0.65, "rgba(232, 121, 249, 0.08)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function GrowthEngineScene() {
  const viewport = useThree((state) => state.viewport);
  const pixelWidth = useThree((state) => state.size.width);
  const isCompact = pixelWidth < 640;
  const isTablet = pixelWidth >= 640 && pixelWidth < 1024;

  const scrollStateRef = useGrowthScrollRef();

  // Responsive framing so central cube, orbits, and 3D labels stay unclipped on 375px / 768px / 1280px
  const responsiveScale = Math.min(
    1,
    viewport.width / (isCompact ? 7.6 : 8.6),
    viewport.height / 7.8,
  );

  const cardWidth = isCompact ? 0.96 : 1.56;
  const cardHeight = isCompact ? 0.26 : 0.44;

  const hoveredIndexRef = useRef<number | null>(null);

  const scrollScaleGroupRef = useRef<THREE.Group>(null);
  const rootRigRef = useRef<THREE.Group>(null);
  const coreGroupRef = useRef<THREE.Group>(null);
  const innerHeartRef = useRef<THREE.Mesh>(null);
  const innerHaloRef = useRef<THREE.Mesh>(null);
  const floorGlowRef = useRef<THREE.Mesh>(null);

  const cyanLightRef = useRef<THREE.PointLight>(null);
  const violetLightRef = useRef<THREE.PointLight>(null);
  const magentaLightRef = useRef<THREE.PointLight>(null);

  const orbitContainerRefs = useRef<(THREE.Group | null)[]>([null, null, null]);
  const orbitNodeCarrierRefs = useRef<(THREE.Group | null)[]>([
    null,
    null,
    null,
  ]);
  const orbitNodeSpinRefs = useRef<(THREE.Group | null)[]>([null, null, null]);
  const labelAnchorRefs = useRef<(THREE.Group | null)[]>([null, null, null]);
  const labelScaleRefs = useRef<(THREE.Group | null)[]>([null, null, null]);

  const orbitTrailInstancedRef = useRef<THREE.InstancedMesh>(null);
  const fiberPulseInstancedRef = useRef<THREE.InstancedMesh>(null);

  const reducedMotionRef = useRef(false);
  const elapsedRef = useRef(0);

  const handleHoverStart = useCallback((index: number) => {
    hoveredIndexRef.current = index;
    if (typeof document !== "undefined") {
      document.body.style.cursor = "pointer";
    }
  }, []);

  const handleHoverEnd = useCallback((index: number) => {
    if (hoveredIndexRef.current === index) {
      hoveredIndexRef.current = null;
      if (typeof document !== "undefined") {
        document.body.style.cursor = "";
      }
    }
  }, []);

  // Pre-allocated scratch objects to avoid per-frame garbage collection
  const scratchRef = useRef<SceneScratch | null>(null);
  if (scratchRef.current === null) {
    scratchRef.current = createSceneScratch();
  }

  const textures = useMemo(
    () => ({
      circuit: createCircuitTexture(),
      floorGlow: createFloorGlowTexture(),
    }),
    [],
  );

  const geometries = useMemo(
    () => ({
      glassCube: new THREE.BoxGeometry(CUBE_SIZE, CUBE_SIZE, CUBE_SIZE),
      innerCircuitCube: new THREE.BoxGeometry(
        CUBE_SIZE * 0.91,
        CUBE_SIZE * 0.91,
        CUBE_SIZE * 0.91,
      ),
      frameEdge: new THREE.BoxGeometry(
        EDGE_THICKNESS,
        CUBE_SIZE + EDGE_THICKNESS,
        EDGE_THICKNESS,
      ),
      frameCorner: new THREE.BoxGeometry(
        EDGE_THICKNESS * 1.45,
        EDGE_THICKNESS * 1.45,
        EDGE_THICKNESS * 1.45,
      ),
      innerHeart: new THREE.OctahedronGeometry(0.35, 1),
      innerHalo: new THREE.SphereGeometry(0.56, 20, 20),
      attractNode: new THREE.OctahedronGeometry(0.16, 0),
      attractCollar: new THREE.TorusGeometry(0.24, 0.014, 10, 32),
      convertNode: new THREE.TorusKnotGeometry(0.12, 0.036, 48, 8, 2, 3),
      convertRing: new THREE.TorusGeometry(0.24, 0.012, 10, 32),
      automateNode: new THREE.IcosahedronGeometry(0.15, 0),
      automateRing: new THREE.TorusGeometry(0.25, 0.012, 10, 32),
      orbitRings: ORBITS.map(
        (o) => new THREE.TorusGeometry(o.radius, 0.0085, 8, 96),
      ),
      trailDot: new THREE.SphereGeometry(0.026, 8, 8),
      fiberPulse: new THREE.SphereGeometry(0.022, 6, 6),
      labelDot: new THREE.SphereGeometry(0.026, 10, 10),
      floorPlane: new THREE.PlaneGeometry(6.2, 4.0),
    }),
    [],
  );

  const materials = useMemo(
    () => ({
      glassCube: new THREE.MeshPhysicalMaterial({
        color: "#b9d6ff",
        transparent: true,
        opacity: 0.24,
        roughness: 0.06,
        metalness: 0.08,
        iridescence: 1.0,
        iridescenceIOR: 1.42,
        iridescenceThicknessMinimum: 180,
        iridescenceThicknessMaximum: 680,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        envMapIntensity: 2.3,
        depthWrite: false,
      }),
      chromeFrame: new THREE.MeshStandardMaterial({
        color: "#eef4ff",
        metalness: 0.96,
        roughness: 0.12,
        envMapIntensity: 2.1,
      }),
      innerCircuit: new THREE.MeshBasicMaterial({
        map: textures.circuit,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      innerHeart: new THREE.MeshStandardMaterial({
        color: "#ffffff",
        emissive: "#7c3aed",
        emissiveIntensity: 2.4,
        roughness: 0.2,
        metalness: 0.3,
      }),
      innerHalo: new THREE.MeshBasicMaterial({
        color: "#38bdf8",
        transparent: true,
        opacity: 0.2,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
      attractNode: new THREE.MeshStandardMaterial({
        color: "#67e8f9",
        emissive: "#22d3ee",
        emissiveIntensity: 1.75,
        metalness: 0.45,
        roughness: 0.15,
      }),
      convertNode: new THREE.MeshStandardMaterial({
        color: "#c4b5fd",
        emissive: "#8b5cf6",
        emissiveIntensity: 1.75,
        metalness: 0.45,
        roughness: 0.15,
      }),
      automateNode: new THREE.MeshStandardMaterial({
        color: "#f5d0fe",
        emissive: "#e879f9",
        emissiveIntensity: 1.75,
        metalness: 0.45,
        roughness: 0.15,
      }),
      orbitRings: ORBITS.map(
        (o) =>
          new THREE.MeshBasicMaterial({
            color: o.color,
            transparent: true,
            opacity: 0.26,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
      ),
      labelCards: ORBITS.map(
        () =>
          new THREE.MeshBasicMaterial({
            color: "#080b18",
            transparent: true,
            opacity: 0.8,
            depthWrite: false,
          }),
      ),
      labelBorders: ORBITS.map(
        (o) =>
          new THREE.MeshBasicMaterial({
            color: o.color,
            transparent: true,
            opacity: 0.52,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
      ),
      labelDots: ORBITS.map(
        (o) =>
          new THREE.MeshBasicMaterial({
            color: o.color,
            toneMapped: false,
          }),
      ),
      fiberLines: new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
      trailDots: new THREE.MeshBasicMaterial({
        color: "#ffffff",
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
      fiberPulses: new THREE.MeshBasicMaterial({
        color: "#ffffff",
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
      floorGlow: new THREE.MeshBasicMaterial({
        map: textures.floorGlow,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    }),
    [textures],
  );

  const animatedMaterialsRef = useRef(materials);

  const fiberData = useMemo(() => {
    const curves: THREE.CubicBezierCurve3[] = [];
    const curveColors: THREE.Color[] = [];

    let seed = 1337;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    const leftPalette = [
      new THREE.Color("#a855f7"),
      new THREE.Color("#e879f9"),
      new THREE.Color("#7c3aed"),
    ];
    const rightPalette = [
      new THREE.Color("#22d3ee"),
      new THREE.Color("#3b82f6"),
      new THREE.Color("#818cf8"),
    ];

    for (let i = 0; i < FIBER_CURVE_COUNT; i++) {
      const isRight = i % 2 === 0;
      const dir = isRight ? 1 : -1;
      const spreadY = (rand() - 0.5) * 1.5;
      const spreadZ = (rand() - 0.5) * 1.25;
      const reach = 2.25 + rand() * 1.25;

      const p0 = new THREE.Vector3(
        dir * (0.28 + rand() * 0.36),
        (rand() - 0.5) * 0.5,
        (rand() - 0.5) * 0.5,
      );
      const p1 = new THREE.Vector3(
        dir * (0.95 + rand() * 0.4),
        spreadY * 0.35 + (rand() - 0.5) * 0.25,
        spreadZ * 0.35,
      );
      const p2 = new THREE.Vector3(
        dir * (reach * 0.68),
        spreadY * 0.85,
        spreadZ * 0.75,
      );
      const p3 = new THREE.Vector3(
        dir * reach,
        spreadY + (rand() - 0.5) * 0.4,
        spreadZ,
      );

      curves.push(new THREE.CubicBezierCurve3(p0, p1, p2, p3));
      const palette = isRight ? rightPalette : leftPalette;
      curveColors.push(palette[i % palette.length]);
    }

    const totalSegments = FIBER_CURVE_COUNT * FIBER_SEGMENTS_PER_CURVE;
    const positions = new Float32Array(totalSegments * 2 * 3);
    const colors = new Float32Array(totalSegments * 2 * 3);

    let offset = 0;
    for (let c = 0; c < curves.length; c++) {
      const curve = curves[c];
      const baseColor = curveColors[c];
      const pts = curve.getPoints(FIBER_SEGMENTS_PER_CURVE);

      for (let s = 0; s < FIBER_SEGMENTS_PER_CURVE; s++) {
        const a = pts[s];
        const b = pts[s + 1];

        const tA = s / FIBER_SEGMENTS_PER_CURVE;
        const tB = (s + 1) / FIBER_SEGMENTS_PER_CURVE;
        const fadeA =
          Math.sin(Math.min(tA * 1.4, 1) * (Math.PI / 2)) * (1 - tA * 0.92);
        const fadeB =
          Math.sin(Math.min(tB * 1.4, 1) * (Math.PI / 2)) * (1 - tB * 0.92);

        positions[offset] = a.x;
        positions[offset + 1] = a.y;
        positions[offset + 2] = a.z;

        colors[offset] = baseColor.r * fadeA;
        colors[offset + 1] = baseColor.g * fadeA;
        colors[offset + 2] = baseColor.b * fadeA;

        positions[offset + 3] = b.x;
        positions[offset + 4] = b.y;
        positions[offset + 5] = b.z;

        colors[offset + 3] = baseColor.r * fadeB;
        colors[offset + 4] = baseColor.g * fadeB;
        colors[offset + 5] = baseColor.b * fadeB;

        offset += 6;
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    return { curves, curveColors, geometry };
  }, []);

  // Initialize instance colors once
  useEffect(() => {
    const scratch = scratchRef.current;
    if (!scratch) return;

    const trailMesh = orbitTrailInstancedRef.current;
    if (trailMesh) {
      let idx = 0;
      for (let o = 0; o < ORBITS.length; o++) {
        const baseColor = new THREE.Color(ORBITS[o].color);
        for (let d = 0; d < TRAIL_DOTS_PER_ORBIT; d++) {
          const intensity = 1 - d / TRAIL_DOTS_PER_ORBIT;
          scratch.color.copy(baseColor).multiplyScalar(0.35 + intensity * 0.9);
          trailMesh.setColorAt(idx, scratch.color);
          idx++;
        }
      }
      if (trailMesh.instanceColor) {
        trailMesh.instanceColor.needsUpdate = true;
      }
    }

    const pulseMesh = fiberPulseInstancedRef.current;
    if (pulseMesh) {
      for (let i = 0; i < FIBER_CURVE_COUNT; i++) {
        pulseMesh.setColorAt(i, fiberData.curveColors[i]);
      }
      if (pulseMesh.instanceColor) {
        pulseMesh.instanceColor.needsUpdate = true;
      }
    }
  }, [fiberData]);

  // Respect and synchronize prefers-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncReducedMotion = (matches: boolean) => {
      reducedMotionRef.current = matches;

      // Keep the shared scroll context synchronized
      scrollStateRef.current.reducedMotion = matches;

      // Reset scroll progress when reduced motion is enabled
      if (matches) {
        scrollStateRef.current.progress = 0;
      }
    };

    syncReducedMotion(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      syncReducedMotion(event.matches);
    };

    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, [scrollStateRef]);

  // Explicit manual ownership of all useMemo-allocated GPU resources (consumers use dispose={null})
  useEffect(() => {
    return () => {
      if (typeof document !== "undefined") {
        document.body.style.cursor = "";
      }

      textures.circuit.dispose();
      textures.floorGlow.dispose();
      fiberData.geometry.dispose();

      geometries.glassCube.dispose();
      geometries.innerCircuitCube.dispose();
      geometries.frameEdge.dispose();
      geometries.frameCorner.dispose();
      geometries.innerHeart.dispose();
      geometries.innerHalo.dispose();
      geometries.attractNode.dispose();
      geometries.attractCollar.dispose();
      geometries.convertNode.dispose();
      geometries.convertRing.dispose();
      geometries.automateNode.dispose();
      geometries.automateRing.dispose();
      geometries.orbitRings.forEach((g) => g.dispose());
      geometries.trailDot.dispose();
      geometries.fiberPulse.dispose();
      geometries.labelDot.dispose();
      geometries.floorPlane.dispose();

      materials.glassCube.dispose();
      materials.chromeFrame.dispose();
      materials.innerCircuit.dispose();
      materials.innerHeart.dispose();
      materials.innerHalo.dispose();
      materials.attractNode.dispose();
      materials.convertNode.dispose();
      materials.automateNode.dispose();
      materials.orbitRings.forEach((m) => m.dispose());
      materials.labelCards.forEach((m) => m.dispose());
      materials.labelBorders.forEach((m) => m.dispose());
      materials.labelDots.forEach((m) => m.dispose());
      materials.fiberLines.dispose();
      materials.trailDots.dispose();
      materials.fiberPulses.dispose();
      materials.floorGlow.dispose();
    };
  }, [textures, fiberData, geometries, materials]);

  useFrame((state, rawDelta) => {
    const scratch = scratchRef.current;
    if (!scratch) return;

    const animatedMaterials = animatedMaterialsRef.current;
    const delta = Math.min(rawDelta, 0.05);

    const reducedMotion =
      scrollStateRef.current.reducedMotion ?? reducedMotionRef.current;

    // No continuous time-based animation when reduced motion is enabled.
    if (!reducedMotion) {
      elapsedRef.current += delta;
    }

    const t = elapsedRef.current;

    const p = reducedMotion
      ? 0
      : THREE.MathUtils.clamp(scrollStateRef.current.progress, 0, 1);

    const moveScale = isCompact ? 0.28 : isTablet ? 0.55 : 1.0;
    const rotScale = isCompact ? 0.55 : isTablet ? 0.78 : 1.0;

    // Smooth scene weights across 5 scroll chapters
    const w2 = smoothstep(0.14, 0.24, p) * (1 - smoothstep(0.36, 0.45, p)); // ATTRACT
    const w3 = smoothstep(0.37, 0.47, p) * (1 - smoothstep(0.58, 0.67, p)); // CONVERT
    const w4 = smoothstep(0.59, 0.69, p) * (1 - smoothstep(0.79, 0.87, p)); // AUTOMATE
    const w5 = smoothstep(0.8, 0.9, p); // FINAL COMPOSITION
    const focusedMode = Math.min(1, w2 + w3 + w4);

    scratch.sceneFocus[0] = w2;
    scratch.sceneFocus[1] = w3;
    scratch.sceneFocus[2] = w4;

    // Target cube composition offsets blended by scene weights
    const targetCubeX = (-0.28 * w2 + 0.22 * w3 - 0.14 * w4) * moveScale;
    const targetCubeY = (0.08 * w2 - 0.1 * w3 + 0.14 * w4) * moveScale;
    const targetRotX =
      (0.22 * w2 - 0.26 * w3 + 0.34 * w4 + 0.08 * w5) * rotScale;
    const targetRotY =
      (1.05 * w2 + 2.15 * w3 + 3.35 * w4 + 4.25 * w5) * rotScale;
    const targetRotZ = (-0.14 * w2 + 0.2 * w3 - 0.18 * w4) * rotScale;
    const targetScrollScale = 1 + 0.05 * w2 + 0.02 * w3 + 0.06 * w4;

    const ss = scratch.scrollState;
    ss.cubeX = THREE.MathUtils.damp(ss.cubeX, targetCubeX, 6, delta);
    ss.cubeY = THREE.MathUtils.damp(ss.cubeY, targetCubeY, 6, delta);
    ss.rotX = THREE.MathUtils.damp(ss.rotX, targetRotX, 6, delta);
    ss.rotY = THREE.MathUtils.damp(ss.rotY, targetRotY, 6, delta);
    ss.rotZ = THREE.MathUtils.damp(ss.rotZ, targetRotZ, 6, delta);
    ss.scale = THREE.MathUtils.damp(ss.scale, targetScrollScale, 6, delta);

    if (scrollScaleGroupRef.current) {
      scrollScaleGroupRef.current.scale.setScalar(responsiveScale * ss.scale);
    }

    if (rootRigRef.current) {
      const pointerFactor = reducedMotion ? 0 : 0.18;
      const targetPointerY = state.pointer.x * pointerFactor;
      const targetPointerX = -state.pointer.y * (pointerFactor * 0.65);

      rootRigRef.current.rotation.y = THREE.MathUtils.damp(
        rootRigRef.current.rotation.y,
        targetPointerY,
        4.5,
        delta,
      );
      rootRigRef.current.rotation.x = THREE.MathUtils.damp(
        rootRigRef.current.rotation.x,
        targetPointerX,
        4.5,
        delta,
      );
    }

    if (coreGroupRef.current) {
      const floatY = Math.sin(t * 1.15) * 0.12;
      coreGroupRef.current.position.set(ss.cubeX, floatY + ss.cubeY, 0);
      coreGroupRef.current.rotation.y = 0.68 + t * 0.16 + ss.rotY;
      coreGroupRef.current.rotation.x =
        0.42 + Math.sin(t * 0.6) * 0.08 + ss.rotX;
      coreGroupRef.current.rotation.z =
        0.18 + Math.cos(t * 0.5) * 0.06 + ss.rotZ;
    }

    if (innerHeartRef.current) {
      innerHeartRef.current.rotation.y = -t * 0.75;
      innerHeartRef.current.rotation.x = t * 0.45;
      const pulse = 1 + Math.sin(t * 2.6) * 0.08 + focusedMode * 0.04;
      innerHeartRef.current.scale.setScalar(pulse);
    }

    if (innerHaloRef.current) {
      const haloScale = 1 + Math.sin(t * 2.2) * 0.1 + w5 * 0.06;
      innerHaloRef.current.scale.setScalar(haloScale);
    }

    if (floorGlowRef.current) {
      const floorScale = 1 + Math.sin(t * 1.15) * 0.05;
      floorGlowRef.current.scale.set(floorScale, floorScale, 1);
    }

    // Coordinated studio point lighting across chapters
    const balancedFactor = Math.max(0, 1 - focusedMode);
    if (cyanLightRef.current) {
      cyanLightRef.current.intensity = THREE.MathUtils.damp(
        cyanLightRef.current.intensity,
        18 * (0.55 + 0.45 * balancedFactor + 0.75 * w2),
        6,
        delta,
      );
    }
    if (violetLightRef.current) {
      violetLightRef.current.intensity = THREE.MathUtils.damp(
        violetLightRef.current.intensity,
        18 * (0.55 + 0.45 * balancedFactor + 0.75 * w3),
        6,
        delta,
      );
    }
    if (magentaLightRef.current) {
      magentaLightRef.current.intensity = THREE.MathUtils.damp(
        magentaLightRef.current.intensity,
        14 * (0.55 + 0.45 * balancedFactor + 0.85 * w4),
        6,
        delta,
      );
    }

    // Subtle fiber boost during AUTOMATE chapter
    animatedMaterials.fiberLines.opacity = THREE.MathUtils.damp(
      animatedMaterials.fiberLines.opacity,
      0.78 + w4 * 0.18,
      6,
      delta,
    );

    const trailMesh = orbitTrailInstancedRef.current;
    let trailIdx = 0;

    for (let o = 0; o < ORBITS.length; o++) {
      const orbit = ORBITS[o];
      const orbitContainer = orbitContainerRefs.current[o];
      const carrierGroup = orbitNodeCarrierRefs.current[o];
      const spinGroup = orbitNodeSpinRefs.current[o];
      const labelAnchor = labelAnchorRefs.current[o];
      const labelScaleGroup = labelScaleRefs.current[o];
      const isHovered = hoveredIndexRef.current === o;
      const sceneFocus = scratch.sceneFocus[o];
      const orbitEmphasis =
        (1 - focusedMode) * 1.0 + focusedMode * (0.32 + sceneFocus * 1.03);

      const angle = t * orbit.speed + orbit.phaseOffset;
      const localX = Math.cos(angle) * orbit.radius;
      const localY = Math.sin(angle) * orbit.radius;

      // Gently open active orbit plane toward the camera during its chapter
      const tiltX = orbit.tilt[0] * (1 - 0.35 * sceneFocus);
      const tiltY = orbit.tilt[1] * (1 - 0.35 * sceneFocus);
      const tiltZ = orbit.tilt[2];

      if (orbitContainer) {
        orbitContainer.rotation.x = THREE.MathUtils.damp(
          orbitContainer.rotation.x,
          tiltX,
          5,
          delta,
        );
        orbitContainer.rotation.y = THREE.MathUtils.damp(
          orbitContainer.rotation.y,
          tiltY,
          5,
          delta,
        );
        orbitContainer.rotation.z = tiltZ;
      }

      if (carrierGroup) {
        carrierGroup.position.set(localX, localY, 0);
      }

      if (spinGroup) {
        spinGroup.rotation.x = t * 0.8;
        spinGroup.rotation.y = t * 1.1;
        const targetNodeScale = isHovered ? 1.3 : 0.78 + orbitEmphasis * 0.22;
        const nextNodeScale = THREE.MathUtils.damp(
          spinGroup.scale.x,
          targetNodeScale,
          8,
          delta,
        );
        spinGroup.scale.setScalar(nextNodeScale);
      }

      // Combined scroll chapter + hover highlighting
      const nodeMaterial =
        o === 0
          ? animatedMaterials.attractNode
          : o === 1
            ? animatedMaterials.convertNode
            : animatedMaterials.automateNode;
      nodeMaterial.emissiveIntensity = THREE.MathUtils.damp(
        nodeMaterial.emissiveIntensity,
        isHovered ? 3.2 : 0.65 + orbitEmphasis * 1.25,
        8,
        delta,
      );
      animatedMaterials.orbitRings[o].opacity = THREE.MathUtils.damp(
        animatedMaterials.orbitRings[o].opacity,
        isHovered ? 0.65 : 0.07 + orbitEmphasis * 0.24 + sceneFocus * 0.18,
        8,
        delta,
      );
      animatedMaterials.labelCards[o].opacity = THREE.MathUtils.damp(
        animatedMaterials.labelCards[o].opacity,
        isHovered ? 0.94 : 0.38 + Math.min(1, orbitEmphasis) * 0.44,
        8,
        delta,
      );
      animatedMaterials.labelBorders[o].opacity = THREE.MathUtils.damp(
        animatedMaterials.labelBorders[o].opacity,
        isHovered ? 0.96 : 0.2 + Math.min(1.2, orbitEmphasis) * 0.35,
        8,
        delta,
      );

      if (labelScaleGroup) {
        const targetLabelScale = isHovered
          ? 1.08
          : 0.9 + Math.min(1.35, orbitEmphasis) * 0.1;
        const nextLabelScale = THREE.MathUtils.damp(
          labelScaleGroup.scale.x,
          targetLabelScale,
          8,
          delta,
        );
        labelScaleGroup.scale.setScalar(nextLabelScale);
      }

      // Use current container tilt (or smooth target) so labels and trail dots stay locked to the ring
      if (orbitContainer) {
        scratch.euler.copy(orbitContainer.rotation);
      } else {
        scratch.euler.set(tiltX, tiltY, tiltZ);
      }
      scratch.quat.setFromEuler(scratch.euler);

      if (labelAnchor) {
        scratch.vec.set(localX, localY, 0).applyQuaternion(scratch.quat);
        const lenXY = Math.hypot(scratch.vec.x, scratch.vec.y) || 1;
        const nx = scratch.vec.x / lenXY;
        const ny = scratch.vec.y / lenXY;
        const offsetX = nx * (isCompact ? 0.22 : 0.34);
        const offsetY = ny * (isCompact ? 0.26 : 0.38);

        labelAnchor.position.set(
          scratch.vec.x + offsetX,
          scratch.vec.y + offsetY,
          scratch.vec.z + 0.25,
        );
      }

      if (trailMesh) {
        const direction = orbit.speed >= 0 ? 1 : -1;

        for (let d = 0; d < TRAIL_DOTS_PER_ORBIT; d++) {
          const trailLag = (d + 1) * 0.085 * direction;
          const dotAngle = angle - trailLag;
          scratch.vec
            .set(
              Math.cos(dotAngle) * orbit.radius,
              Math.sin(dotAngle) * orbit.radius,
              0,
            )
            .applyQuaternion(scratch.quat);

          const fadeScale =
            Math.max(0.18, 1 - d / TRAIL_DOTS_PER_ORBIT) *
            (0.65 + Math.min(1.2, orbitEmphasis) * 0.35);
          scratch.dummy.position.copy(scratch.vec);
          scratch.dummy.scale.setScalar(fadeScale);
          scratch.dummy.updateMatrix();
          trailMesh.setMatrixAt(trailIdx, scratch.dummy.matrix);
          trailIdx++;
        }
      }
    }

    if (trailMesh) {
      trailMesh.instanceMatrix.needsUpdate = true;
    }

    const pulseMesh = fiberPulseInstancedRef.current;
    if (pulseMesh) {
      const pulseSpeedMult = 1 + w4 * 0.65;
      for (let i = 0; i < FIBER_CURVE_COUNT; i++) {
        const speed = (0.28 + (i % 5) * 0.05) * pulseSpeedMult;
        const progress = (t * speed + i * 0.17) % 1;
        fiberData.curves[i].getPoint(progress, scratch.vec);

        const sizeEnvelope = Math.sin(progress * Math.PI) * (0.95 + w4 * 0.2);
        scratch.dummy.position.copy(scratch.vec);
        scratch.dummy.scale.setScalar(Math.max(0.01, sizeEnvelope));
        scratch.dummy.updateMatrix();
        pulseMesh.setMatrixAt(i, scratch.dummy.matrix);
      }
      pulseMesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      {/* Controlled studio lighting */}
      <ambientLight intensity={0.28} color="#1e1b4b" />
      <pointLight
        ref={cyanLightRef}
        position={[3.2, 2.4, 3.0]}
        intensity={18}
        distance={12}
        decay={2}
        color="#38bdf8"
      />
      <pointLight
        ref={violetLightRef}
        position={[-3.4, -1.2, 2.5]}
        intensity={18}
        distance={12}
        decay={2}
        color="#c084fc"
      />
      <pointLight
        ref={magentaLightRef}
        position={[0, 3.5, -2.5]}
        intensity={14}
        distance={12}
        decay={2}
        color="#e879f9"
      />

      {/* Baked 1-frame studio reflection environment */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#22d3ee"
          position={[4, 2.5, 3]}
          scale={[4, 1.5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={3.0}
          color="#a855f7"
          position={[-4, 1.5, 2]}
          scale={[4, 1.5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#e879f9"
          position={[0, 4, -2]}
          scale={[5, 1.2, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.8}
          color="#ffffff"
          position={[0, -3.5, 2]}
          scale={3}
          target={[0, 0, 0]}
        />
      </Environment>

      {/* Responsive + scroll-scaled core rig */}
      <group
        ref={scrollScaleGroupRef}
        position={[0, 0.08, 0]}
        scale={responsiveScale}
      >
        <group ref={rootRigRef}>
          {/* Central Glass Cube + Chrome Frame + Internal Circuit Core */}
          <group ref={coreGroupRef}>
            <mesh
              geometry={geometries.glassCube}
              material={materials.glassCube}
              dispose={null}
              renderOrder={3}
            />

            <mesh
              geometry={geometries.innerCircuitCube}
              material={materials.innerCircuit}
              dispose={null}
              renderOrder={2}
            />

            <mesh
              ref={innerHeartRef}
              geometry={geometries.innerHeart}
              material={materials.innerHeart}
              dispose={null}
              renderOrder={1}
            />

            <mesh
              ref={innerHaloRef}
              geometry={geometries.innerHalo}
              material={materials.innerHalo}
              dispose={null}
              renderOrder={1}
            />

            {EDGE_TRANSFORMS.map((edge, index) => (
              <mesh
                key={`edge-${index}`}
                geometry={geometries.frameEdge}
                material={materials.chromeFrame}
                dispose={null}
                position={edge.position}
                rotation={edge.rotation}
              />
            ))}

            {CORNER_POSITIONS.map((pos, index) => (
              <mesh
                key={`corner-${index}`}
                geometry={geometries.frameCorner}
                material={materials.chromeFrame}
                dispose={null}
                position={pos}
              />
            ))}
          </group>

          {/* Radiating cyber-optic fiber tendrils (1 draw call) */}
          <lineSegments
            geometry={fiberData.geometry}
            material={materials.fiberLines}
            dispose={null}
            renderOrder={1}
          />

          {/* Flowing pulses along fiber tendrils (1 draw call) */}
          <instancedMesh
            ref={fiberPulseInstancedRef}
            args={[
              geometries.fiberPulse,
              materials.fiberPulses,
              FIBER_CURVE_COUNT,
            ]}
            dispose={null}
            frustumCulled={false}
            renderOrder={2}
          />

          {/* Three interconnected orbital systems: ATTRACT, CONVERT, AUTOMATE */}
          {ORBITS.map((orbit, index) => (
            <group
              key={orbit.id}
              ref={(el) => {
                orbitContainerRefs.current[index] = el;
              }}
              rotation={orbit.tilt}
            >
              <mesh
                geometry={geometries.orbitRings[index]}
                material={materials.orbitRings[index]}
                dispose={null}
              />

              <group
                ref={(el) => {
                  orbitNodeCarrierRefs.current[index] = el;
                }}
              >
                <group
                  ref={(el) => {
                    orbitNodeSpinRefs.current[index] = el;
                  }}
                  onPointerOver={(e) => {
                    e.stopPropagation();
                    handleHoverStart(index);
                  }}
                  onPointerOut={() => handleHoverEnd(index)}
                >
                  {orbit.id === "attract" && (
                    <>
                      <mesh
                        geometry={geometries.attractNode}
                        material={materials.attractNode}
                        dispose={null}
                      />
                      <mesh
                        geometry={geometries.attractCollar}
                        material={materials.chromeFrame}
                        dispose={null}
                        rotation={[Math.PI / 3, 0.4, 0]}
                      />
                    </>
                  )}

                  {orbit.id === "convert" && (
                    <>
                      <mesh
                        geometry={geometries.convertNode}
                        material={materials.convertNode}
                        dispose={null}
                      />
                      <mesh
                        geometry={geometries.convertRing}
                        material={materials.chromeFrame}
                        dispose={null}
                        rotation={[0.4, Math.PI / 3, 0]}
                      />
                    </>
                  )}

                  {orbit.id === "automate" && (
                    <>
                      <mesh
                        geometry={geometries.automateNode}
                        material={materials.automateNode}
                        dispose={null}
                      />
                      <mesh
                        geometry={geometries.automateRing}
                        material={materials.chromeFrame}
                        dispose={null}
                        rotation={[Math.PI / 4, Math.PI / 4, 0]}
                      />
                      <mesh
                        geometry={geometries.automateRing}
                        material={materials.chromeFrame}
                        dispose={null}
                        rotation={[-Math.PI / 4, Math.PI / 4, 0]}
                        scale={0.82}
                      />
                    </>
                  )}
                </group>
              </group>
            </group>
          ))}

          {/* Native 3D glassmorphism Billboard labels following each orbital node */}
          {ORBITS.map((orbit, index) => (
            <group
              key={`label-${orbit.id}`}
              ref={(el) => {
                labelAnchorRefs.current[index] = el;
              }}
            >
              <Billboard follow>
                <group
                  ref={(el) => {
                    labelScaleRefs.current[index] = el;
                  }}
                >
                  {/* Primary frosted glass pill/card */}
                  <RoundedBox
                    args={[cardWidth, cardHeight, 0.032]}
                    radius={isCompact ? 0.12 : 0.11}
                    smoothness={3}
                    renderOrder={5}
                    onPointerOver={(e) => {
                      e.stopPropagation();
                      handleHoverStart(index);
                    }}
                    onPointerOut={() => handleHoverEnd(index)}
                  >
                    <primitive
                      object={materials.labelCards[index]}
                      attach="material"
                      dispose={null}
                    />
                  </RoundedBox>

                  {/* Thin neon border rim */}
                  <RoundedBox
                    args={[cardWidth + 0.026, cardHeight + 0.026, 0.016]}
                    radius={isCompact ? 0.13 : 0.12}
                    smoothness={3}
                    position={[0, 0, -0.01]}
                    renderOrder={4}
                    raycast={NOOP_RAYCAST}
                  >
                    <primitive
                      object={materials.labelBorders[index]}
                      attach="material"
                      dispose={null}
                    />
                  </RoundedBox>

                  {/* Glowing accent indicator dot */}
                  <mesh
                    geometry={geometries.labelDot}
                    material={materials.labelDots[index]}
                    dispose={null}
                    position={[
                      -cardWidth / 2 + (isCompact ? 0.12 : 0.16),
                      isCompact ? 0 : 0.072,
                      0.024,
                    ]}
                    renderOrder={6}
                    raycast={NOOP_RAYCAST}
                  />

                  {/* Title text */}
                  <Text
                    position={[
                      -cardWidth / 2 + (isCompact ? 0.21 : 0.26),
                      isCompact ? 0 : 0.072,
                      0.026,
                    ]}
                    anchorX="left"
                    anchorY="middle"
                    fontSize={isCompact ? 0.092 : 0.102}
                    letterSpacing={isCompact ? 0.08 : 0.09}
                    color="#f8fafc"
                    outlineWidth={0.004}
                    outlineColor="#020617"
                    renderOrder={6}
                    raycast={NOOP_RAYCAST}
                  >
                    {orbit.label}
                  </Text>

                  {/* Description text (desktop/tablet only) */}
                  {!isCompact && (
                    <Text
                      position={[-cardWidth / 2 + 0.14, -0.088, 0.026]}
                      anchorX="left"
                      anchorY="middle"
                      fontSize={0.068}
                      letterSpacing={0.015}
                      color="#cbd5e1"
                      maxWidth={cardWidth - 0.24}
                      renderOrder={6}
                      raycast={NOOP_RAYCAST}
                    >
                      {orbit.description}
                    </Text>
                  )}
                </group>
              </Billboard>
            </group>
          ))}

          {/* Flowing orbital data trails across all 3 rings (1 draw call) */}
          <instancedMesh
            ref={orbitTrailInstancedRef}
            args={[
              geometries.trailDot,
              materials.trailDots,
              TOTAL_ORBIT_TRAIL_DOTS,
            ]}
            dispose={null}
            frustumCulled={false}
            renderOrder={2}
          />
        </group>

        {/* Subtle dark surface reflection glow underneath the cube */}
        <mesh
          ref={floorGlowRef}
          geometry={geometries.floorPlane}
          material={materials.floorGlow}
          dispose={null}
          position={[0, -2.05, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </group>
    </>
  );
}

export default function HeroScene() {
  const [isVisible, setIsVisible] = useState(false);
  const visibilityTargetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = visibilityTargetRef.current;
    if (!target) return;

    const rootMargin = 160;
    const rect = target.getBoundingClientRect();
    const isNearViewport =
      rect.bottom > -rootMargin &&
      rect.top < window.innerHeight + rootMargin &&
      rect.right > 0 &&
      rect.left < window.innerWidth;
    const updateVisibility = (visible: boolean) => {
      setIsVisible((current) => (current === visible ? current : visible));
    };

    updateVisibility(isNearViewport);

    if (!("IntersectionObserver" in window)) {
      updateVisibility(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) updateVisibility(entry.isIntersecting);
      },
      { rootMargin: `${rootMargin}px 0px`, threshold: 0 },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={visibilityTargetRef} style={{ width: "100%", height: "100%" }}>
      <Canvas
        frameloop={isVisible ? "always" : "never"}
        dpr={[1, 1.25]}
        camera={{ position: [0, 0.1, 10.6], fov: 42, near: 0.1, far: 50 }}
        gl={{
          antialias: false,
          alpha: true,
          powerPreference: "low-power",
        }}
        style={{ width: "100%", height: "100%" }}
      >
        <WakeRenderLoop active={isVisible} />
        <GrowthEngineScene />
      </Canvas>
    </div>
  );
}

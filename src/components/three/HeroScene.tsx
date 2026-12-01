"use client";

import { Float, Sparkles } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { FLAVORS, type FlavorId } from "@/lib/catalog";
import { Gummy, type GummyHandle } from "./Gummy";
import type { GummyShape } from "./geometry";
import { Studio } from "./Studio";

const flavor = (id: FlavorId) => FLAVORS.find((f) => f.id === id)!;

type Extra = {
  shape: GummyShape;
  flavor: FlavorId;
  /** x/y as a fraction of the half-viewport, z in world units */
  pos: [number, number, number];
  scale: number;
  rot: [number, number, number];
};

const DESKTOP_EXTRAS: Extra[] = [
  { shape: "bolt", flavor: "mango", pos: [0.84, 0.42, -1.6], scale: 0.62, rot: [0.2, -0.4, -0.3] },
  { shape: "ring", flavor: "apple", pos: [0.86, -0.32, -0.8], scale: 0.5, rot: [0.6, 0.4, 0] },
  { shape: "bear", flavor: "razz", pos: [0.3, -0.72, 1], scale: 0.42, rot: [0.2, 0.5, 0.3] },
  { shape: "bolt", flavor: "cherry", pos: [0.04, 0.52, -2.4], scale: 0.5, rot: [0, 0.3, 0.5] },
  { shape: "bear", flavor: "mango", pos: [-0.8, -0.72, -1.2], scale: 0.5, rot: [0.3, 0.6, -0.4] },
  { shape: "bear", flavor: "apple", pos: [0.97, 0.78, -3.6], scale: 0.5, rot: [0, -0.6, 0.2] },
  { shape: "ring", flavor: "razz", pos: [0.12, -0.66, -2.4], scale: 0.42, rot: [0.4, 0, -0.8] },
];

// On phones the copy fills the top of the hero, so gummies live in the band
// below it. Here pos[1] is a 0..1 position inside that band (0 = bottom).
const MOBILE_EXTRAS: Extra[] = [
  { shape: "bolt", flavor: "mango", pos: [0.74, 0.78, -0.8], scale: 0.42, rot: [0.2, -0.4, -0.3] },
  { shape: "ring", flavor: "apple", pos: [-0.74, 0.6, -1.2], scale: 0.38, rot: [0.6, 0.4, 0] },
  { shape: "bear", flavor: "razz", pos: [0.62, 0.14, 0.4], scale: 0.32, rot: [0.2, 0.5, 0.3] },
  { shape: "bolt", flavor: "cherry", pos: [-0.66, 0.16, -0.6], scale: 0.36, rot: [0, 0.3, 0.5] },
  { shape: "ring", flavor: "cherry", pos: [0.84, 0.36, -2.6], scale: 0.32, rot: [0.9, -0.3, 0] },
  { shape: "bear", flavor: "mango", pos: [-0.86, 0.98, -2.6], scale: 0.36, rot: [0.3, 0.6, -0.4] },
];

/** Height of the mobile gummy band, as a fraction of the window height. Keep in sync with Hero.tsx. */
export const MOBILE_BAND = 0.44;

function createBackdropTexture() {
  {
    const size = 1024;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    const base = ctx.createLinearGradient(0, 0, size, size);
    base.addColorStop(0, "#ffc9da");
    base.addColorStop(0.55, "#ffe2e6");
    base.addColorStop(1, "#ffd9b8");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
    const blob = (x: number, y: number, r: number, color: string) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
    };
    // sunrise glow behind the hero bear
    blob(size * 0.7, size * 0.45, size * 0.46, "rgba(255,238,178,0.95)");
    blob(size * 0.7, size * 0.45, size * 0.22, "rgba(255,250,232,0.9)");
    blob(size * 0.95, size * 0.05, size * 0.4, "rgba(255,150,190,0.55)");
    blob(size * 0.05, size * 0.98, size * 0.45, "rgba(255,196,120,0.55)");
    // dither to avoid banding
    const img = ctx.getImageData(0, 0, size, size);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = (Math.random() - 0.5) * 4;
      img.data[i] += n;
      img.data[i + 1] += n;
      img.data[i + 2] += n;
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
}

const easeOutBack = (t: number) => {
  const c1 = 1.9;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

function HeroGummies({ reducedMotion }: { reducedMotion: boolean }) {
  const { viewport, pointer, size } = useThree();
  const isWide = viewport.aspect > 1.05;
  const rig = useRef<THREE.Group>(null);
  const hero = useRef<GummyHandle>(null);
  const heroHolder = useRef<THREE.Group>(null);
  const extrasRef = useRef<THREE.Group>(null);
  const start = useRef<number | null>(null);
  const landed = useRef(false);

  const extras = isWide ? DESKTOP_EXTRAS : MOBILE_EXTRAS;
  // the visible area grows with depth, so spread far-away gummies further
  const depth = (z: number) => (8 - z) / 8;
  const unitsPerPx = viewport.height / Math.max(size.height, 1);
  const windowH = typeof window !== "undefined" ? window.innerHeight : size.height;
  const bandPx = windowH * MOBILE_BAND;
  const bandY = (f: number) => -viewport.height / 2 + (28 + f * bandPx) * unitsPerPx;

  const heroScale = isWide
    ? Math.min(1.7, viewport.height * 0.4)
    : Math.min(1.15, viewport.width * 0.42, (bandPx * 0.8 * unitsPerPx) / 1.5);
  const heroPos: [number, number, number] = isWide ? [viewport.width * 0.21, -0.02, 0] : [0, bandY(0.5), 0];

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (start.current === null) start.current = t;
    const intro = Math.min((t - start.current) / 1.1, 1);

    // drop-in entrance
    if (heroHolder.current) {
      const p = reducedMotion ? 1 : easeOutBack(intro);
      heroHolder.current.position.y = heroPos[1] + (1 - p) * 3.5;
      if (!landed.current && intro > 0.62) {
        landed.current = true;
        hero.current?.squish(7);
      }
    }
    if (extrasRef.current) {
      const s = reducedMotion ? 1 : easeOutBack(Math.min(Math.max((t - start.current - 0.25) / 0.9, 0), 1));
      extrasRef.current.scale.setScalar(Math.max(s, 0.0001));
    }

    // follow the pointer + drift away as you scroll
    if (rig.current) {
      const scrollY = typeof window !== "undefined" ? window.scrollY : 0;
      const progress = Math.min(scrollY / Math.max(state.size.height, 1), 1.5);
      const k = 1 - Math.exp(-delta * 3);
      rig.current.rotation.y = THREE.MathUtils.lerp(rig.current.rotation.y, pointer.x * 0.18, k);
      rig.current.rotation.x = THREE.MathUtils.lerp(rig.current.rotation.x, -pointer.y * 0.1, k);
      // on phones the hero is taller than the screen, so skip the drift
      rig.current.position.y = isWide ? progress * 1.6 : 0;
    }
    const g = hero.current?.group;
    if (g) {
      const sway = reducedMotion ? 0 : Math.sin(t * 0.7) * 0.35;
      const k = 1 - Math.exp(-delta * 4);
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, -0.35 + sway + pointer.x * 0.5, k);
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, 0.08 - pointer.y * 0.25, k);
    }
  });

  return (
    <group ref={rig}>
      <group ref={heroHolder} position={heroPos}>
        <Float speed={reducedMotion ? 0 : 1.6} rotationIntensity={0.25} floatIntensity={0.8} floatingRange={[-0.08, 0.08]}>
          <Gummy ref={hero} shape="bear" color={flavor("cherry").color} scale={heroScale} rotation={[0.08, -0.35, 0.08]} squishable />
        </Float>
      </group>
      <group ref={extrasRef}>
        {extras.map((e, i) => (
          <Float
            key={i}
            speed={reducedMotion ? 0 : 1 + (i % 4) * 0.35}
            rotationIntensity={1.4}
            floatIntensity={1.6}
            position={[
              ((e.pos[0] * viewport.width) / 2) * depth(e.pos[2]),
              (isWide ? (e.pos[1] * viewport.height) / 2 : bandY(e.pos[1])) * depth(e.pos[2]),
              e.pos[2],
            ]}
          >
            <Gummy
              shape={e.shape}
              color={flavor(e.flavor).color}
              sour={flavor(e.flavor).sour}
              grain={1.6}
              scale={e.scale}
              rotation={e.rot}
              squishable
            />
          </Float>
        ))}
      </group>
      <Sparkles
        count={isWide ? 70 : 40}
        scale={[viewport.width * 1.1, viewport.height, 4]}
        size={3}
        speed={reducedMotion ? 0 : 0.35}
        opacity={0.9}
        color="#ffffff"
      />
    </group>
  );
}

function Backdrop() {
  const texture = useMemo(() => createBackdropTexture(), []);
  return <primitive attach="background" object={texture} />;
}

export default function HeroScene({
  eventSource,
  active,
  reducedMotion,
  onReady,
}: {
  eventSource: RefObject<HTMLElement | null>;
  active: boolean;
  reducedMotion: boolean;
  onReady?: () => void;
}) {
  return (
    <Canvas
      eventSource={eventSource as RefObject<HTMLElement>}
      eventPrefix="client"
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 8], fov: 30 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.toneMappingExposure = 1.05;
        requestAnimationFrame(() => onReady?.());
      }}
    >
      <Backdrop />
      <Studio accent="#ffb8d0" />
      <HeroGummies reducedMotion={reducedMotion} />
    </Canvas>
  );
}

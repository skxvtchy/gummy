"use client";

import { Float } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import type { Flavor } from "@/lib/catalog";
import { Gummy, createGummyMaterial, tintGummyMaterial, type GummyHandle } from "./Gummy";
import { Studio } from "./Studio";

function FlavorGummies({ flavor, reducedMotion }: { flavor: Flavor; reducedMotion: boolean }) {
  const { viewport, size } = useThree();
  const isWide = viewport.aspect > 1.05;

  const bearMat = useMemo(() => createGummyMaterial(flavor.color), []); // eslint-disable-line react-hooks/exhaustive-deps
  const boltMat = useMemo(() => createGummyMaterial(flavor.color), []); // eslint-disable-line react-hooks/exhaustive-deps
  const bg = useRef<THREE.Color>(null);
  const target = useRef({ color: new THREE.Color(flavor.color), bg: new THREE.Color(flavor.bg) });
  const current = useRef(new THREE.Color(flavor.color));

  const bear = useRef<GummyHandle>(null);
  const orbit = useRef<THREE.Group>(null);
  const spinner = useRef<THREE.Group>(null);
  const spin = useRef({ angle: -0.4, velocity: 0, dragging: false, lastX: 0 });

  useEffect(() => () => {
    bearMat.dispose();
    boltMat.dispose();
  }, [bearMat, boltMat]);

  // new flavor → retarget colors, squish and spin
  const first = useRef(true);
  useEffect(() => {
    target.current.color.set(flavor.color);
    target.current.bg.set(flavor.bg);
    if (first.current) {
      first.current = false;
      return;
    }
    bear.current?.squish(8);
    spin.current.velocity += 0.25;
  }, [flavor]);

  // drag to spin (listeners on window so it keeps working off the mesh)
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const s = spin.current;
      if (!s.dragging) return;
      const dx = e.clientX - s.lastX;
      s.lastX = e.clientX;
      s.angle += dx * 0.012;
      s.velocity = dx * 0.012;
    };
    const up = () => {
      spin.current.dragging = false;
      document.body.style.cursor = "";
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  useFrame((state, delta) => {
    const k = 1 - Math.exp(-delta * 5);
    current.current.lerp(target.current.color, k);
    tintGummyMaterial(bearMat, current.current);
    tintGummyMaterial(boltMat, current.current);
    bg.current?.lerp(target.current.bg, k);

    const s = spin.current;
    if (!s.dragging) {
      s.angle += s.velocity;
      s.velocity *= Math.pow(0.04, delta); // inertia
      if (!reducedMotion) s.angle += delta * 0.45;
    }
    if (spinner.current) {
      spinner.current.rotation.y = s.angle;
      spinner.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.8) * 0.06;
    }
    if (orbit.current && !reducedMotion) orbit.current.rotation.y += delta * 0.6;
  });

  // on phones the bear sits in the top band of the section (see Flavors.tsx)
  const unitsPerPx = viewport.height / Math.max(size.height, 1);
  const windowH = typeof window !== "undefined" ? window.innerHeight : size.height;
  const center: [number, number, number] = isWide
    ? [-viewport.width * 0.22, -0.05, 0]
    : [0, viewport.height / 2 - (64 + windowH * 0.23) * unitsPerPx, 0];
  const scale = isWide
    ? Math.min(1.9, viewport.height * 0.42)
    : Math.min(1.2, viewport.width * 0.38, (windowH * 0.34 * unitsPerPx) / 1.5);

  return (
    <group position={center}>
      <color ref={bg} attach="background" args={[flavor.bg]} />
      <Float speed={reducedMotion ? 0 : 1.4} rotationIntensity={0.15} floatIntensity={0.6} floatingRange={[-0.06, 0.06]}>
        <group
          onPointerDown={(e) => {
            e.stopPropagation();
            const s = spin.current;
            s.dragging = true;
            s.lastX = e.clientX;
            s.velocity = 0;
            bear.current?.squish(5);
            document.body.style.cursor = "grabbing";
          }}
          onPointerOver={() => (document.body.style.cursor = "grab")}
          onPointerOut={() => {
            if (!spin.current.dragging) document.body.style.cursor = "";
          }}
        >
          <group ref={spinner}>
            <Gummy ref={bear} shape="bear" color={flavor.color} material={bearMat} sour={flavor.sour} grain={0.6} scale={scale} />
          </group>
        </group>
      </Float>
      <group ref={orbit} rotation={[0.25, 0, 0.12]}>
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2;
          const r = scale * 1.2;
          return (
            <Float key={i} speed={reducedMotion ? 0 : 2} rotationIntensity={2} floatIntensity={1}>
              <Gummy
                shape={i === 1 ? "ring" : "bolt"}
                color={flavor.color}
                material={boltMat}
                position={[Math.cos(a) * r * 0.72, (i - 1) * 0.35, Math.sin(a) * r]}
                rotation={[0.3 * i, a, 0.4]}
                scale={scale * 0.22}
              />
            </Float>
          );
        })}
      </group>
    </group>
  );
}

export default function FlavorScene({
  flavor,
  eventSource,
  active,
  reducedMotion,
}: {
  flavor: Flavor;
  eventSource: RefObject<HTMLElement | null>;
  active: boolean;
  reducedMotion: boolean;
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
      }}
    >
      <Studio accent={flavor.bg} />
      <FlavorGummies flavor={flavor} reducedMotion={reducedMotion} />
    </Canvas>
  );
}

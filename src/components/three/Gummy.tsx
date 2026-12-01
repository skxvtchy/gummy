"use client";

import { useFrame, type ThreeElements } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { getGummyGeometry, type GummyShape } from "./geometry";

const WHITE = new THREE.Color("#ffffff");

/** Glossy, translucent, jelly-like material. */
export function createGummyMaterial(color: string) {
  const c = new THREE.Color(color);
  return new THREE.MeshPhysicalMaterial({
    color: c.clone().lerp(WHITE, 0.05),
    roughness: 0.12,
    metalness: 0,
    transmission: 0.6,
    thickness: 1.2,
    ior: 1.4,
    attenuationColor: c,
    attenuationDistance: 0.7,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    specularIntensity: 1,
    emissive: c,
    emissiveIntensity: 0.04,
  });
}

/** Retint an existing gummy material (used for smooth flavor transitions). */
export function tintGummyMaterial(mat: THREE.MeshPhysicalMaterial, color: THREE.Color) {
  mat.color.copy(color).lerp(WHITE, 0.05);
  mat.attenuationColor.copy(color);
  mat.emissive.copy(color);
}

const sugarMaterial = () =>
  new THREE.MeshStandardMaterial({
    color: "#fffaf2",
    roughness: 0.25,
    metalness: 0,
    emissive: "#ffffff",
    emissiveIntensity: 0.12,
  });

/** Sour sugar crystals scattered over a gummy's surface. */
export function SugarCoat({ shape, count = 900, grain = 1 }: { shape: GummyShape; count?: number; grain?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const material = useMemo(() => sugarMaterial(), []);

  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const source = new THREE.Mesh(getGummyGeometry(shape));
    const sampler = new MeshSurfaceSampler(source).build();
    const p = new THREE.Vector3();
    const n = new THREE.Vector3();
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const s = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      sampler.sample(p, n);
      p.addScaledVector(n, 0.004);
      e.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      q.setFromEuler(e);
      const k = (0.008 + Math.random() * 0.009) * grain;
      s.set(k, k * (0.8 + Math.random() * 0.4), k);
      m.compose(p, q, s);
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [shape, count, grain, geometry, material]);

  return <instancedMesh ref={ref} args={[geometry, material, count]} frustumCulled={false} />;
}

export type GummyHandle = {
  /** Jelly wobble! */
  squish: (amount?: number) => void;
  group: THREE.Group | null;
};

type GummyProps = Omit<ThreeElements["group"], "ref"> & {
  shape: GummyShape;
  color: string;
  sour?: boolean;
  /** Provide an external material (e.g. one that animates its color). */
  material?: THREE.MeshPhysicalMaterial;
  /** Squish when clicked */
  squishable?: boolean;
  /** Sugar crystal size multiplier (bigger for small, far-away gummies) */
  grain?: number;
};

export const Gummy = forwardRef<GummyHandle, GummyProps>(function Gummy(
  { shape, color, sour = false, material: externalMaterial, squishable = false, grain = 1, ...props },
  ref,
) {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const spring = useRef({ x: 0, v: 0 });
  const geometry = useMemo(() => getGummyGeometry(shape), [shape]);
  const ownMaterial = useMemo(
    () => (externalMaterial ? null : createGummyMaterial(color)),
    [color, externalMaterial],
  );
  const material = externalMaterial ?? ownMaterial!;

  useEffect(() => () => ownMaterial?.dispose(), [ownMaterial]);

  useImperativeHandle(ref, () => ({
    squish: (amount = 5) => {
      spring.current.v += amount;
    },
    get group() {
      return group.current;
    },
  }));

  useFrame((_, delta) => {
    const s = spring.current;
    if (Math.abs(s.x) < 1e-4 && Math.abs(s.v) < 1e-4) return;
    const dt = Math.min(delta, 1 / 30);
    // damped spring: squash & stretch
    const a = -220 * s.x - 7 * s.v;
    s.v += a * dt;
    s.x += s.v * dt;
    const k = THREE.MathUtils.clamp(s.x * 0.12, -0.35, 0.35);
    inner.current?.scale.set(1 + k * 0.6, 1 - k, 1 + k * 0.6);
  });

  return (
    <group ref={group} {...props}>
      <group
        ref={inner}
        onPointerDown={
          squishable
            ? (e) => {
                e.stopPropagation();
                spring.current.v += 6;
              }
            : undefined
        }
        onPointerOver={squishable ? () => (document.body.style.cursor = "grab") : undefined}
        onPointerOut={squishable ? () => (document.body.style.cursor = "") : undefined}
      >
        <mesh geometry={geometry} material={material} />
        {sour ? <SugarCoat shape={shape} grain={grain} count={grain < 1 ? 1800 : 700} /> : null}
      </group>
    </group>
  );
});

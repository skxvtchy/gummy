"use client";

import { Environment, Lightformer } from "@react-three/drei";

/** Candy-shop studio lighting: big soft boxes for juicy highlights. */
export function Studio({ accent = "#ffd1e0" }: { accent?: string }) {
  return (
    <>
      <ambientLight intensity={0.2} />
      <directionalLight position={[3, 6, 5]} intensity={2.2} color="#fff4e8" />
      <directionalLight position={[-4, -2, -3]} intensity={1.4} color={accent} />
      <Environment resolution={256} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer form="rect" intensity={5} position={[0, 5, -9]} scale={[12, 4, 1]} />
          <Lightformer form="rect" intensity={2.5} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={[20, 0.6, 1]} />
          <Lightformer form="rect" intensity={2.5} rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={[20, 1, 1]} />
          <Lightformer form="rect" intensity={3} rotation-y={Math.PI} position={[0, 2, 9]} scale={[8, 3, 1]} />
        </group>
        <Lightformer form="ring" color={accent} intensity={4} position={[4, 3, 6]} scale={3} />
        <Lightformer form="circle" color="#ffffff" intensity={6} position={[-3, 4, 5]} scale={1.5} />
      </Environment>
    </>
  );
}

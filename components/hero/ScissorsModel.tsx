"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { heroState } from "@/lib/heroState";

/* ------------------------------------------------------------------ *
 *  Premium rose-gold metal — the polished salon-scissor finish.
 * ------------------------------------------------------------------ */
function useMetalMaterial() {
  return useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#e6b784"),
        metalness: 1,
        roughness: 0.22,
        envMapIntensity: 1.35,
      }),
    []
  );
}

/* A single tapered, flattened blade that rises from the pivot. */
function makeBladeGeometry() {
  const geo = new THREE.CylinderGeometry(0.012, 0.13, 2.35, 24, 1);
  geo.translate(0, 2.35 / 2, 0); // base sits on the pivot, tip points up
  geo.scale(1, 1, 0.32); // flatten into a blade
  geo.computeVertexNormals();
  return geo;
}

/* ------------------------------------------------------------------ *
 *  One half of the scissors: blade + shank + finger ring, all sharing
 *  the pivot at the local origin so it can swing open/closed.
 * ------------------------------------------------------------------ */
function ScissorHalf({
  dir,
  material,
  innerRef,
}: {
  dir: 1 | -1;
  material: THREE.Material;
  innerRef: React.RefObject<THREE.Group | null>;
}) {
  const blade = useMemo(makeBladeGeometry, []);

  return (
    <group ref={innerRef}>
      {/* Blade — slight z offset so the two halves cross cleanly */}
      <mesh
        geometry={blade}
        material={material}
        position={[dir * 0.04, 0, dir * 0.06]}
        rotation={[0, 0, dir * 0.015]}
      />

      {/* Shank connecting the pivot down to the finger ring */}
      <mesh
        material={material}
        position={[dir * 0.2, -0.85, 0]}
        rotation={[0, 0, dir * -0.16]}
      >
        <boxGeometry args={[0.085, 1.55, 0.11]} />
      </mesh>

      {/* Finger ring (hole faces the camera) */}
      <mesh material={material} position={[dir * 0.48, -1.72, 0]}>
        <torusGeometry args={[0.33, 0.052, 22, 52]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ *
 *  Animated scissors — scroll opens/closes the blades (a soft "snip")
 *  and slowly turns the whole tool; a gentle idle keeps it alive.
 * ------------------------------------------------------------------ */
export default function ScissorsModel() {
  const group = useRef<THREE.Group>(null);
  const halfA = useRef<THREE.Group>(null);
  const halfB = useRef<THREE.Group>(null);
  const material = useMetalMaterial();

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;

    const dt = Math.min(delta, 1 / 30);
    const t = performance.now() * 0.001;
    const s = heroState.scissors; // 0 → 1 section progress
    const px = heroState.pointerEnabled ? heroState.pointerX : 0;
    const py = heroState.pointerEnabled ? heroState.pointerY : 0;

    const isMobile = state.viewport.aspect < 0.95;
    const SCISSORS_WORLD = 4.4;
    const marginFactor = isMobile ? 0.78 : 0.92;
    const fitScale = (state.viewport.height * marginFactor) / SCISSORS_WORLD;
    const targetScale = Math.min(isMobile ? 0.68 : 0.92, fitScale);

    // Snip: a couple of open/close beats over the scroll, plus a soft idle.
    const openAngle =
      0.05 +
      Math.abs(Math.sin(s * Math.PI * 1.5)) * 0.5 +
      Math.sin(t * 1.6) * 0.02 * (1 - s * 0.5);

    if (halfA.current) halfA.current.rotation.z = openAngle;
    if (halfB.current) halfB.current.rotation.z = -openAngle;

    // The whole tool turns as we scroll, with a gentle floating idle.
    const idleY = Math.sin(t * 0.5) * 0.12;
    const targetRotZ = THREE.MathUtils.lerp(-0.55, 0.5, s) + px * 0.05;
    const targetRotY = idleY + s * Math.PI * 0.6 + px * 0.15;
    const targetRotX = -0.06 + py * 0.08;
    const restPosY = isMobile ? -1.55 : -1.35;
    const targetPosY = restPosY + Math.sin(t * 0.7) * 0.05;

    const k = 5;
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, targetRotZ, k, dt);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetRotY, k, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetRotX, k, dt);
    g.position.y = THREE.MathUtils.damp(g.position.y, targetPosY, k, dt);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, targetScale, k, dt));
  });

  return (
    <group ref={group} dispose={null} scale={0.9}>
      <ScissorHalf dir={1} material={material} innerRef={halfA} />
      <ScissorHalf dir={-1} material={material} innerRef={halfB} />

      {/* Pivot screw */}
      <mesh material={material} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.08]}>
        <cylinderGeometry args={[0.11, 0.11, 0.16, 24]} />
      </mesh>
    </group>
  );
}

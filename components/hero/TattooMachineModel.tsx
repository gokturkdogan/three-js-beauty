"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { heroState } from "@/lib/heroState";

function useBodyMaterial() {
  return useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#141214"),
        roughness: 0.28,
        metalness: 0.55,
        clearcoat: 0.9,
        clearcoatRoughness: 0.15,
        envMapIntensity: 1.1,
      }),
    []
  );
}

function useAccentMaterial() {
  return useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#e6b784"),
        metalness: 1,
        roughness: 0.2,
        envMapIntensity: 1.3,
      }),
    []
  );
}

function useNeedleMaterial() {
  return useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#c8c4c6"),
        metalness: 0.95,
        roughness: 0.12,
      }),
    []
  );
}

/* Rotary PMU pen — grip, motor housing, needle cartridge. */
function TattooMachineMesh({
  body,
  accent,
  needle,
}: {
  body: THREE.Material;
  accent: THREE.Material;
  needle: THREE.Material;
}) {
  return (
    <group>
      {/* Motor housing */}
      <mesh material={body} position={[0, 1.05, 0]}>
        <cylinderGeometry args={[0.34, 0.38, 0.72, 32]} />
      </mesh>

      {/* Accent ring */}
      <mesh material={accent} position={[0, 0.62, 0]}>
        <torusGeometry args={[0.36, 0.028, 16, 48]} />
      </mesh>

      {/* Grip */}
      <mesh material={body} position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.3, 0.34, 1.15, 32]} />
      </mesh>

      {/* Lower accent band */}
      <mesh material={accent} position={[0, -0.42, 0]}>
        <torusGeometry args={[0.31, 0.022, 16, 48]} />
      </mesh>

      {/* Needle cartridge */}
      <mesh material={body} position={[0, -0.72, 0]}>
        <cylinderGeometry args={[0.14, 0.16, 0.42, 24]} />
      </mesh>

      {/* Needle tip */}
      <mesh material={needle} position={[0, -1.08, 0]}>
        <coneGeometry args={[0.035, 0.28, 16]} />
      </mesh>

      {/* Side grip texture lines */}
      <mesh material={accent} position={[0.32, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.55, 12]} />
      </mesh>
      <mesh material={accent} position={[-0.32, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.55, 12]} />
      </mesh>
    </group>
  );
}

export default function TattooMachineModel() {
  const group = useRef<THREE.Group>(null);
  const body = useBodyMaterial();
  const accent = useAccentMaterial();
  const needle = useNeedleMaterial();

  useFrame((state) => {
    const g = group.current;
    if (!g) return;

    const t = performance.now() * 0.001;
    const s = heroState.permanentMakeup;
    const px = heroState.pointerEnabled ? heroState.pointerX : 0;
    const py = heroState.pointerEnabled ? heroState.pointerY : 0;
    const floatY = Math.sin(t * 0.6) * 0.04 * (1 - s);

    const isMobile = state.viewport.aspect < 0.95;
    const MACHINE_WORLD = 3.2;
    const marginFactor = isMobile ? 0.62 : 0.82;
    const fitScale = (state.viewport.width * marginFactor) / MACHINE_WORLD;
    const targetScale = Math.min(isMobile ? 0.58 : 0.88, fitScale);

    const targetRotY = heroState.permanentMakeupSpin * Math.PI * 2.8 + px * 0.08;
    const restPosY = isMobile ? -0.28 : -0.18;
    const targetPosY = restPosY + floatY;
    const targetPosX = px * 0.05;
    const targetPosZ = 0;

    // Only spin on Y — the fixed inner tilt makes the rotation read clearly.
    g.rotation.y = targetRotY;
    g.rotation.z = 0;
    g.rotation.x = 0;
    g.position.y = targetPosY;
    g.position.x = targetPosX;
    g.position.z = targetPosZ;
    g.scale.setScalar(targetScale);
  });

  return (
    <group ref={group} dispose={null}>
      {/* Angled rest pose — rotation on the parent reads as a clear axis spin */}
      <group rotation={[-0.52, 0.14, 0.32]}>
        <TattooMachineMesh body={body} accent={accent} needle={needle} />
      </group>
    </group>
  );
}

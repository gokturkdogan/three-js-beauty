"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { heroState } from "@/lib/heroState";
import { mergeGeometries } from "@/lib/mergeGeometries";

/* Glossy black plastic — the mascara bottle, cap and wand. */
function useGlossyBlack() {
  return useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#0a0a0b"),
        roughness: 0.12,
        metalness: 0.1,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        reflectivity: 0.6,
        envMapIntensity: 1.2,
      }),
    []
  );
}

/* Soft matte bristle black. */
function useBristleMaterial() {
  return useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#151515"),
        roughness: 0.62,
        metalness: 0.15,
      }),
    []
  );
}

/* ------------------------------------------------------------------ *
 *  Spiral bristle brush — many tapered bristles wound around a core,
 *  fuller in the middle and rounded at the tips, like a real wand.
 * ------------------------------------------------------------------ */
function makeBrushGeometry() {
  const geometries: THREE.BufferGeometry[] = [];

  const yBottom = 1.0;
  const yTop = 1.92;
  const span = yTop - yBottom;
  const coreR = 0.055;
  const count = 260;
  const turns = 7;
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const y = yBottom + t * span;

    // Fuller in the middle, tapering to rounded ends.
    const profile = Math.pow(Math.sin(Math.PI * t), 0.35);
    const len = 0.13 + profile * 0.19;

    const a = t * turns * Math.PI * 2 + (i % 2) * Math.PI; // dense helix
    const tilt = 0.22; // slight upward sweep

    const dir = new THREE.Vector3(
      Math.cos(a) * Math.cos(tilt),
      Math.sin(tilt),
      Math.sin(a) * Math.cos(tilt)
    ).normalize();

    const bristle = new THREE.ConeGeometry(0.014, len, 5, 1);
    bristle.translate(0, len / 2, 0); // base at origin, tip up

    const quat = new THREE.Quaternion().setFromUnitVectors(up, dir);
    const m = new THREE.Matrix4().makeRotationFromQuaternion(quat);
    m.setPosition(
      Math.cos(a) * coreR,
      y,
      Math.sin(a) * coreR
    );
    bristle.applyMatrix4(m);
    geometries.push(bristle);
  }

  return mergeGeometries(geometries);
}

function MascaraMesh({
  gloss,
  bristle,
}: {
  gloss: THREE.Material;
  bristle: THREE.Material;
}) {
  const brush = useMemo(makeBrushGeometry, []);

  return (
    <group>
      {/* Bottle / cap — glossy rounded cylinder at the base */}
      <mesh material={gloss} position={[0, -1.18, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 1.5, 48]} />
      </mesh>
      {/* Rounded bottom cap */}
      <mesh material={gloss} position={[0, -1.93, 0]}>
        <sphereGeometry args={[0.5, 40, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
      </mesh>
      {/* Rounded shoulder */}
      <mesh material={gloss} position={[0, -0.43, 0]}>
        <sphereGeometry args={[0.5, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>

      {/* Neck step down to the wand */}
      <mesh material={gloss} position={[0, -0.3, 0]}>
        <cylinderGeometry args={[0.14, 0.2, 0.16, 24]} />
      </mesh>

      {/* Wand — long thin rod */}
      <mesh material={gloss} position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.05, 0.055, 1.32, 20]} />
      </mesh>

      {/* Brush core */}
      <mesh material={bristle} position={[0, 1.46, 0]}>
        <cylinderGeometry args={[0.055, 0.05, 0.98, 16]} />
      </mesh>

      {/* Bristles */}
      <mesh geometry={brush} material={bristle} />
    </group>
  );
}

export default function LaminationToolModel() {
  const group = useRef<THREE.Group>(null);
  const gloss = useGlossyBlack();
  const bristle = useBristleMaterial();

  useFrame((state) => {
    const g = group.current;
    if (!g) return;

    const t = performance.now() * 0.001;
    const s = heroState.lamination;
    const px = heroState.pointerEnabled ? heroState.pointerX : 0;
    const floatY = Math.sin(t * 0.6) * 0.04 * (1 - s);

    const isMobile = state.viewport.aspect < 0.95;
    const TOOL_HEIGHT = 3.9;
    const marginFactor = isMobile ? 0.82 : 0.92;
    const fitScale = (state.viewport.height * marginFactor) / TOOL_HEIGHT;
    const targetScale = Math.min(isMobile ? 0.62 : 0.9, fitScale);

    const targetRotY = heroState.laminationSpin * Math.PI * 2.8 + px * 0.08;
    const restPosY = isMobile ? -0.28 : -0.18;
    const targetPosY = restPosY + floatY;
    const targetPosX = px * 0.05;

    g.rotation.y = targetRotY;
    g.rotation.z = 0;
    g.rotation.x = 0;
    g.position.y = targetPosY;
    g.position.x = targetPosX;
    g.position.z = 0;
    g.scale.setScalar(targetScale);
  });

  return (
    <group ref={group} dispose={null}>
      {/* Diagonal rest pose so the axis spin reads clearly */}
      <group rotation={[-0.22, 0, 0.42]}>
        <MascaraMesh gloss={gloss} bristle={bristle} />
      </group>
    </group>
  );
}

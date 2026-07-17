"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { heroState } from "@/lib/heroState";

/* Polished surgical stainless steel. */
function useSteelMaterial() {
  return useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#c9cdd2"),
        metalness: 1,
        roughness: 0.24,
        envMapIntensity: 1.35,
      }),
    []
  );
}

/* Ribbed knurled grip — a stack of thin rings around the rod. */
function GripRings({
  material,
  from,
  to,
  radius,
}: {
  material: THREE.Material;
  from: number;
  to: number;
  radius: number;
}) {
  const ys = useMemo(() => {
    const step = 0.052;
    const out: number[] = [];
    for (let y = from; y <= to; y += step) out.push(y);
    return out;
  }, [from, to]);

  return (
    <>
      {ys.map((y, i) => (
        <mesh
          key={i}
          material={material}
          position={[0, y, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[radius, 0.02, 10, 28]} />
        </mesh>
      ))}
    </>
  );
}

function ToolMesh({ steel }: { steel: THREE.Material }) {
  const rodR = 0.11;

  return (
    <group>
      {/* Main body rod */}
      <mesh material={steel} position={[0, 0, 0]}>
        <cylinderGeometry args={[rodR, rodR, 3.0, 28]} />
      </mesh>

      {/* Smooth mid collar */}
      <mesh material={steel} position={[0, 0, 0]}>
        <cylinderGeometry args={[rodR + 0.012, rodR + 0.012, 0.6, 28]} />
      </mesh>

      {/* Upper + lower knurled grips */}
      <GripRings material={steel} from={0.4} to={1.15} radius={rodR + 0.018} />
      <GripRings material={steel} from={-1.15} to={-0.4} radius={rodR + 0.018} />

      {/* Upper neck taper */}
      <mesh material={steel} position={[0, 1.62, 0]}>
        <cylinderGeometry args={[0.03, rodR * 0.7, 0.34, 20]} />
      </mesh>
      {/* Lower neck taper */}
      <mesh material={steel} position={[0, -1.62, 0]}>
        <cylinderGeometry args={[rodR * 0.7, 0.03, 0.34, 20]} />
      </mesh>

      {/* Top loop — small teardrop */}
      <mesh
        material={steel}
        position={[0, 1.92, 0]}
        scale={[0.85, 1.15, 1]}
      >
        <torusGeometry args={[0.12, 0.018, 12, 40]} />
      </mesh>

      {/* Bottom loop — larger elongated wire loop */}
      <mesh
        material={steel}
        position={[0, -1.98, 0]}
        scale={[0.8, 1.55, 1]}
      >
        <torusGeometry args={[0.13, 0.02, 12, 44]} />
      </mesh>
    </group>
  );
}

export default function CosmetologyToolModel() {
  const group = useRef<THREE.Group>(null);
  const steel = useSteelMaterial();

  useFrame((state) => {
    const g = group.current;
    if (!g) return;

    const t = performance.now() * 0.001;
    const s = heroState.aesthetics;
    const px = heroState.pointerEnabled ? heroState.pointerX : 0;
    const floatY = Math.sin(t * 0.6) * 0.04 * (1 - s);

    const isMobile = state.viewport.aspect < 0.95;
    const TOOL_HEIGHT = 4.4;
    const marginFactor = isMobile ? 0.84 : 0.94;
    const fitScale = (state.viewport.height * marginFactor) / TOOL_HEIGHT;
    const targetScale = Math.min(isMobile ? 0.66 : 0.94, fitScale);

    // Spin only while this section's pinned scroll is active — stops at end.
    const targetRotY = s * Math.PI * 2.8 + px * 0.08;
    const restPosY = isMobile ? -0.18 : -0.1;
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
      <group rotation={[-0.15, 0, 0.32]}>
        <ToolMesh steel={steel} />
      </group>
    </group>
  );
}

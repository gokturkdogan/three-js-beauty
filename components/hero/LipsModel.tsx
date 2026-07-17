"use client";

import {
  Component,
  ReactNode,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { heroState } from "@/lib/heroState";

const MODEL_URL = "/models/lips.glb";

/* ------------------------------------------------------------------ *
 *  Shared premium glossy-lipstick material
 * ------------------------------------------------------------------ */
function useLipMaterial() {
  return useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#9d1f38"),
        roughness: 0.16,
        metalness: 0.0,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        reflectivity: 0.7,
        sheen: 0.6,
        sheenColor: new THREE.Color("#e8a0ad"),
        sheenRoughness: 0.4,
        envMapIntensity: 1.15,
      }),
    []
  );
}

/* ------------------------------------------------------------------ *
 *  Builds one lip as a lens-tapered, sculpted ellipsoid.
 * ------------------------------------------------------------------ */
function makeLipGeometry(kind: "upper" | "lower") {
  const geo = new THREE.SphereGeometry(1, 96, 64);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  const width = kind === "upper" ? 1.35 : 1.2;
  const height = kind === "upper" ? 0.34 : 0.46;
  const depth = kind === "upper" ? 0.44 : 0.52;

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const x = v.x; // -1 → 1

    // Lens taper: lips narrow to points at the corners.
    const taper = Math.pow(Math.max(0, 1 - x * x), 0.62);

    let y = v.y * height * taper;
    const z = v.z * depth * taper;
    const nx = x * width;

    if (kind === "upper") {
      // Cupid's bow: two soft peaks with a central dip on the top edge.
      const top = Math.max(0, v.y); // only sculpt the upper edge
      const bow =
        (0.18 * Math.cos(nx * 4.2) - 0.06) * Math.exp(-(nx * nx) / 0.24);
      y += bow * top * taper;
      y += 0.02; // rest just above the mouth line
    } else {
      // Fuller, pillowy lower lip.
      const bottom = Math.max(0, -v.y);
      y -= 0.08 * bottom * Math.exp(-(nx * nx) / 0.9);
      y -= 0.02;
    }

    pos.setXYZ(i, nx, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/* ------------------------------------------------------------------ *
 *  Procedural lips — used when no .glb is supplied.
 * ------------------------------------------------------------------ */
function ProceduralLips({
  upperRef,
  lowerRef,
}: {
  upperRef: React.RefObject<THREE.Mesh | null>;
  lowerRef: React.RefObject<THREE.Mesh | null>;
}) {
  const material = useLipMaterial();
  const upperGeo = useMemo(() => makeLipGeometry("upper"), []);
  const lowerGeo = useMemo(() => makeLipGeometry("lower"), []);

  const interiorMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#1a0407"),
        roughness: 0.9,
        metalness: 0,
      }),
    []
  );

  return (
    <group>
      {/* Dark mouth interior — what you fall "into" on zoom */}
      <mesh position={[0, 0, -0.35]} scale={[1.15, 0.45, 0.5]}>
        <sphereGeometry args={[1, 32, 24]} />
        <primitive object={interiorMat} attach="material" />
      </mesh>

      <mesh
        ref={upperRef}
        geometry={upperGeo}
        material={material}
        position={[0, 0.16, 0]}
        castShadow
        receiveShadow
      />
      <mesh
        ref={lowerRef}
        geometry={lowerGeo}
        material={material}
        position={[0, -0.2, 0]}
        castShadow
        receiveShadow
      />
    </group>
  );
}

/* ------------------------------------------------------------------ *
 *  GLTF loader — centres + normalises + applies the lip material.
 * ------------------------------------------------------------------ */
function LoadedLips() {
  const { scene } = useGLTF(MODEL_URL);
  const material = useLipMaterial();

  const prepared = useMemo(() => {
    const root = scene.clone(true);
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxAxis = Math.max(size.x, size.y, size.z) || 1;
    root.position.sub(center);
    root.scale.setScalar(2.6 / maxAxis);
    root.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.material = material;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    return root;
  }, [scene, material]);

  return <primitive object={prepared} />;
}

class ModelErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function useModelAvailable() {
  const [available, setAvailable] = useState<boolean | null>(null);
  useEffect(() => {
    let active = true;
    fetch(MODEL_URL, { method: "HEAD" })
      .then((res) => {
        if (!active) return;
        setAvailable(res.ok);
        if (res.ok) useGLTF.preload(MODEL_URL);
      })
      .catch(() => active && setAvailable(false));
    return () => {
      active = false;
    };
  }, []);
  return available;
}

/* ------------------------------------------------------------------ *
 *  Animated wrapper — idle float, pointer tilt and the pinned
 *  "zoom into the mouth" choreography, all damped.
 * ------------------------------------------------------------------ */
export default function LipsModel() {
  const group = useRef<THREE.Group>(null);
  const upperRef = useRef<THREE.Mesh>(null);
  const lowerRef = useRef<THREE.Mesh>(null);
  const modelAvailable = useModelAvailable();

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;

    const dt = Math.min(delta, 1 / 30);
    const t = performance.now() * 0.001;
    const s = heroState.scroll; // 0 → 1 pinned hero progress
    const px = heroState.pointerEnabled ? heroState.pointerX : 0;
    const py = heroState.pointerEnabled ? heroState.pointerY : 0;

    const floatY = Math.sin(t * 0.7) * 0.05 * (1 - s);
    const floatRot = Math.sin(t * 0.5) * 0.03 * (1 - s);

    // Lips rest centred behind the content. Fit them to the actual viewport
    // width so they never spill off the sides — especially on narrow phones.
    const isMobile = state.viewport.aspect < 0.95;
    // The lips span roughly 2.8 world units wide at scale 1; leave side margins.
    const LIP_WORLD_WIDTH = 2.8;
    const marginFactor = isMobile ? 0.78 : 0.9;
    const fitScale = (state.viewport.width * marginFactor) / LIP_WORLD_WIDTH;
    const restScale = Math.min(isMobile ? 0.9 : 1.1, fitScale);

    // Zoom in + push toward the camera; a gentle tilt so we peer inside.
    const targetScale = THREE.MathUtils.lerp(restScale, 2.9, s);
    const targetPosX = px * 0.12;
    const targetPosZ = s * 2.6;
    const restPosY = isMobile ? -0.18 : -0.32;
    const targetPosY = restPosY + floatY - s * 0.15;

    const targetRotY = floatRot + px * 0.2 - s * 0.05;
    const targetRotX = -py * 0.14 + s * 0.12;
    const targetRotZ = py * 0.04;

    const k = 5.8;
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, targetScale, k, dt));
    g.position.x = THREE.MathUtils.damp(g.position.x, targetPosX, k, dt);
    g.position.z = THREE.MathUtils.damp(g.position.z, targetPosZ, k, dt);
    g.position.y = THREE.MathUtils.damp(g.position.y, targetPosY, k, dt);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetRotY, k, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetRotX, k, dt);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, targetRotZ, k, dt);

    // Lips part as we approach — revealing the dark interior.
    const open = s * 0.5;
    if (upperRef.current) {
      upperRef.current.position.y = THREE.MathUtils.damp(
        upperRef.current.position.y,
        0.16 + open,
        k,
        dt
      );
    }
    if (lowerRef.current) {
      lowerRef.current.position.y = THREE.MathUtils.damp(
        lowerRef.current.position.y,
        -0.2 - open,
        k,
        dt
      );
    }
  });

  return (
    <group ref={group} dispose={null}>
      {modelAvailable ? (
        <ModelErrorBoundary
          fallback={<ProceduralLips upperRef={upperRef} lowerRef={lowerRef} />}
        >
          <Suspense
            fallback={
              <ProceduralLips upperRef={upperRef} lowerRef={lowerRef} />
            }
          >
            <LoadedLips />
          </Suspense>
        </ModelErrorBoundary>
      ) : (
        <ProceduralLips upperRef={upperRef} lowerRef={lowerRef} />
      )}
    </group>
  );
}

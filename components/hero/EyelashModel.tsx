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
import { mergeGeometries } from "@/lib/mergeGeometries";

const MODEL_URL = "/models/eyelash.glb";

/* ------------------------------------------------------------------ *
 *  Shared premium glossy-black material
 * ------------------------------------------------------------------ */
function useLashMaterial() {
  return useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#0b0a0a"),
        roughness: 0.18,
        metalness: 0.35,
        clearcoat: 1,
        clearcoatRoughness: 0.12,
        reflectivity: 0.6,
        sheen: 0.4,
        sheenColor: new THREE.Color("#b88991"),
        envMapIntensity: 1.1,
      }),
    []
  );
}

/* ------------------------------------------------------------------ *
 *  Procedural fallback — a bespoke lash fan built from tapered curves.
 *  Used whenever the .glb asset is missing or fails to load.
 * ------------------------------------------------------------------ */
function ProceduralEyelash() {
  const material = useLashMaterial();

  const geometry = useMemo(() => {
    const geometries: THREE.BufferGeometry[] = [];
    const count = 26;

    for (let i = 0; i < count; i++) {
      const t = i / (count - 1); // 0 → 1 along the lash line
      const centered = t - 0.5; // -0.5 → 0.5

      // Base point sits on a gentle arc (the lash line).
      const baseX = centered * 3.2;
      const baseY = -Math.cos(centered * Math.PI) * 0.35;

      // Outer lashes are longer and sweep further — the classic lash flare.
      const length = 0.7 + Math.pow(Math.abs(centered) * 2, 1.4) * 0.75;
      const sweep = centered * 1.1;

      const start = new THREE.Vector3(baseX, baseY, 0);
      const ctrl = new THREE.Vector3(
        baseX + sweep * 0.25,
        baseY + length * 0.55,
        0.05
      );
      const end = new THREE.Vector3(
        baseX + sweep * 0.6,
        baseY + length,
        0.12
      );

      const curve = new THREE.QuadraticBezierCurve3(start, ctrl, end);
      const tube = new THREE.TubeGeometry(curve, 20, 0.035, 8, false);

      // Taper each strand toward its tip for an elegant, hair-like finish.
      const pos = tube.attributes.position;
      const tmp = new THREE.Vector3();
      const segments = 21;
      for (let v = 0; v < pos.count; v++) {
        tmp.fromBufferAttribute(pos, v);
        const ring = Math.floor(v / 9) / segments;
        const taper = 1 - ring * 0.85;
        const cx = curve.getPoint(ring).x;
        const cy = curve.getPoint(ring).y;
        tmp.x = cx + (tmp.x - cx) * taper;
        tmp.y = cy + (tmp.y - cy) * taper;
        pos.setXYZ(v, tmp.x, tmp.y, tmp.z);
      }
      pos.needsUpdate = true;
      tube.computeVertexNormals();
      geometries.push(tube);
    }

    // Slim base band that grounds the strands.
    const bandCurve = new THREE.CatmullRomCurve3(
      Array.from({ length: 12 }, (_, i) => {
        const c = i / 11 - 0.5;
        return new THREE.Vector3(c * 3.2, -Math.cos(c * Math.PI) * 0.35, 0);
      })
    );
    geometries.push(new THREE.TubeGeometry(bandCurve, 40, 0.05, 8, false));

    return mergeGeometries(geometries);
  }, []);

  return (
    <mesh geometry={geometry} material={material} castShadow receiveShadow />
  );
}

/* ------------------------------------------------------------------ *
 *  GLTF loader — centres + normalises the model and applies the material.
 * ------------------------------------------------------------------ */
function LoadedEyelash() {
  const { scene } = useGLTF(MODEL_URL);
  const material = useLashMaterial();

  const prepared = useMemo(() => {
    const root = scene.clone(true);

    // Normalise: centre at origin and scale to a consistent footprint.
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxAxis = Math.max(size.x, size.y, size.z) || 1;
    const scale = 3.4 / maxAxis;

    root.position.sub(center);
    root.scale.setScalar(scale);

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

/* ------------------------------------------------------------------ *
 *  Error boundary → gracefully swaps to the procedural lash on failure.
 * ------------------------------------------------------------------ */
class ModelErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/* ------------------------------------------------------------------ *
 *  Availability probe — avoids a guaranteed 404 (and noisy console error)
 *  when the optional .glb asset hasn't been supplied yet.
 * ------------------------------------------------------------------ */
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
 *  The animated wrapper — one group, all motion driven by damping.
 * ------------------------------------------------------------------ */
export default function EyelashModel() {
  const group = useRef<THREE.Group>(null);
  const modelAvailable = useModelAvailable();

  useFrame((state) => {
    const g = group.current;
    if (!g) return;

    const t = performance.now() * 0.001;
    const s = heroState.showcase;
    const px = heroState.pointerEnabled ? heroState.pointerX : 0;
    const py = heroState.pointerEnabled ? heroState.pointerY : 0;
    const floatY = Math.sin(t * 0.6) * 0.04 * (1 - s);

    const isMobile = state.viewport.aspect < 0.95;
    const LASH_WORLD_WIDTH = 3.4;
    const marginFactor = isMobile ? 0.62 : 0.82;
    const fitScale = (state.viewport.width * marginFactor) / LASH_WORLD_WIDTH;
    const targetScale = Math.min(isMobile ? 0.58 : 0.88, fitScale);

    // Rotation is bound to a scroll progress that spans the full entry→exit
    // pass, so the lash keeps turning with the scroll as it drifts away.
    const targetRotY = heroState.showcaseSpin * Math.PI * 2.6 + px * 0.06;
    const targetRotZ = Math.sin(t * 0.4) * 0.03 * (1 - s) + py * 0.04 * (1 - s);
    const targetRotX = -py * 0.08 * (1 - s) + Math.sin(t * 0.5) * 0.012 * (1 - s);
    const restPosY = isMobile ? -0.28 : -0.18;
    const targetPosY = restPosY + floatY;
    const targetPosX = px * 0.04;
    const targetPosZ = 0;

    g.rotation.y = targetRotY;
    g.rotation.z = targetRotZ;
    g.rotation.x = targetRotX;
    g.position.y = targetPosY;
    g.position.x = targetPosX;
    g.position.z = targetPosZ;
    g.scale.setScalar(targetScale);
  });

  return (
    <group ref={group} dispose={null}>
      {modelAvailable ? (
        <ModelErrorBoundary fallback={<ProceduralEyelash />}>
          <Suspense fallback={<ProceduralEyelash />}>
            <LoadedEyelash />
          </Suspense>
        </ModelErrorBoundary>
      ) : (
        <ProceduralEyelash />
      )}
    </group>
  );
}

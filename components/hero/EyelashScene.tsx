"use client";

import { useFrame, useThree } from "@react-three/fiber";
import SceneCanvas from "@/components/three/SceneCanvas";
import {
  Environment,
  Lightformer,
  ContactShadows,
  Preload,
  AdaptiveDpr,
  AdaptiveEvents,
} from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import * as THREE from "three";
import { useMemo } from "react";
import EyelashModel from "./EyelashModel";

// Required once before any <rectAreaLight> can be rendered.
RectAreaLightUniformsLib.init();

function ShowcaseCamera() {
  const { camera, viewport } = useThree();
  const isMobile = viewport.aspect < 0.95;

  useFrame(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;

    camera.position.set(0, isMobile ? -0.12 : -0.05, isMobile ? 7.1 : 6.4);
    camera.fov = isMobile ? 42 : 36;
    camera.updateProjectionMatrix();
    camera.lookAt(0, isMobile ? -0.42 : -0.28, 0);
  });

  return null;
}

function SceneEffects() {
  const { viewport } = useThree();
  const isMobile = viewport.aspect < 0.95;

  return (
    <>
      {!isMobile && (
        <ContactShadows
          position={[0, -1.6, 0]}
          opacity={0.35}
          scale={9}
          blur={3}
          far={4}
          resolution={512}
          color="#2b1f1d"
        />
      )}

      <EffectComposer enableNormalPass={false}>
        <Bloom
          intensity={0.55}
          luminanceThreshold={0.72}
          luminanceSmoothing={0.9}
          mipmapBlur
          radius={0.6}
        />
        <Vignette
          eskil={false}
          offset={0.25}
          darkness={isMobile ? 0.32 : 0.55}
        />
      </EffectComposer>
    </>
  );
}

/* ------------------------------------------------------------------ *
 *  Studio lighting — soft, warm and feminine.
 * ------------------------------------------------------------------ */
function StudioLighting() {
  const beige = useMemo(() => new THREE.Color("#f3e4d8"), []);
  const pink = useMemo(() => new THREE.Color("#e8d5d8"), []);

  return (
    <>
      {/* Soft global fill */}
      <ambientLight intensity={0.55} color={"#fff6ef"} />

      {/* Warm beige area light from the upper right */}
      <rectAreaLight
        color={beige}
        intensity={4.5}
        width={6}
        height={6}
        position={[4, 3, 4]}
        rotation={[-0.4, 0.6, 0]}
      />

      {/* Soft pink area light from the left for a gentle blush reflection */}
      <rectAreaLight
        color={pink}
        intensity={3.2}
        width={5}
        height={5}
        position={[-4, 1, 3]}
        rotation={[-0.2, -0.7, 0]}
      />

      {/* Key spotlight — the only shadow caster, kept soft */}
      <spotLight
        position={[3, 6, 4]}
        angle={0.5}
        penumbra={1}
        intensity={2.4}
        color={"#fff4ec"}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0002}
        shadow-radius={8}
      />

      {/* Cool rim light to sculpt the glossy black edge */}
      <spotLight
        position={[-3, 2, -4]}
        angle={0.6}
        penumbra={1}
        intensity={1.4}
        color={"#d8b7bd"}
      />
    </>
  );
}

/* ------------------------------------------------------------------ *
 *  Procedural studio environment (no network HDR needed) — drives the
 *  glossy reflections on the lash material.
 * ------------------------------------------------------------------ */
function StudioEnvironment() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={["#0a0a0a"]} />
      <Lightformer
        intensity={2.2}
        color="#fff4ec"
        position={[0, 3, 2]}
        scale={[6, 3, 1]}
        form="rect"
      />
      <Lightformer
        intensity={1.4}
        color="#e8d5d8"
        position={[-4, 1, 1]}
        scale={[3, 4, 1]}
        form="rect"
      />
      <Lightformer
        intensity={1.2}
        color="#f3e4d8"
        position={[4, 0, 2]}
        scale={[3, 4, 1]}
        form="rect"
      />
      <Lightformer
        intensity={0.8}
        color="#b88991"
        position={[0, -3, 1]}
        scale={[6, 2, 1]}
        form="rect"
      />
    </Environment>
  );
}

export default function EyelashScene() {
  return (
    <SceneCanvas
      shadows
      dpr={[1, 1.8]}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
      }}
      camera={{ position: [0, -0.05, 6.4], fov: 36, near: 0.1, far: 50 }}
      style={{ width: "100%", height: "100%" }}
    >
      <ShowcaseCamera />
      <StudioLighting />
      <StudioEnvironment />

      <EyelashModel />

      <SceneEffects />

      <AdaptiveDpr pixelated={false} />
      <AdaptiveEvents />
      <Preload all />
    </SceneCanvas>
  );
}

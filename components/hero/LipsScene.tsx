"use client";

import { useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  ContactShadows,
  Preload,
  AdaptiveDpr,
  AdaptiveEvents,
} from "@react-three/drei";
import SceneCanvas from "@/components/three/SceneCanvas";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import * as THREE from "three";
import { useMemo } from "react";
import LipsModel from "./LipsModel";
import { heroState } from "@/lib/heroState";

RectAreaLightUniformsLib.init();

function SceneBackdrop() {
  const { viewport } = useThree();
  const isMobile = viewport.aspect < 0.95;

  return (
    <>
      {!isMobile && (
        <ContactShadows
          position={[0, -1.4, 0]}
          opacity={0.3}
          scale={9}
          blur={3}
          far={4}
          resolution={512}
          color="#2b1013"
        />
      )}

      <EffectComposer enableNormalPass={false}>
        <Bloom
          intensity={0.6}
          luminanceThreshold={0.7}
          luminanceSmoothing={0.9}
          mipmapBlur
          radius={0.65}
        />
        <Vignette
          eskil={false}
          offset={0.22}
          darkness={isMobile ? 0.28 : 0.6}
        />
      </EffectComposer>
    </>
  );
}

/* Camera slowly dollies in as the hero scrolls — the "entering" feeling. */
function CameraRig() {
  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30);
    const s = heroState.scroll;
    const cam = state.camera;
    const targetZ = THREE.MathUtils.lerp(6, 3.1, s);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, targetZ, 5, dt);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, s * 0.15, 5, dt);
    cam.lookAt(0, 0, 0);
  });
  return null;
}

function StudioLighting() {
  const beige = useMemo(() => new THREE.Color("#f5e6da"), []);
  const pink = useMemo(() => new THREE.Color("#efc2c9"), []);

  return (
    <>
      <ambientLight intensity={0.6} color={"#fff6ef"} />
      <rectAreaLight
        color={beige}
        intensity={5}
        width={6}
        height={6}
        position={[4, 3, 4]}
        rotation={[-0.4, 0.6, 0]}
      />
      <rectAreaLight
        color={pink}
        intensity={3.6}
        width={5}
        height={5}
        position={[-4, 1, 3]}
        rotation={[-0.2, -0.7, 0]}
      />
      <spotLight
        position={[3, 6, 5]}
        angle={0.5}
        penumbra={1}
        intensity={2.6}
        color={"#fff4ec"}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0002}
        shadow-radius={8}
      />
      <spotLight
        position={[-3, 2, -4]}
        angle={0.6}
        penumbra={1}
        intensity={1.6}
        color={"#e8b7bd"}
      />
    </>
  );
}

function StudioEnvironment() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={["#0a0a0a"]} />
      <Lightformer intensity={2.4} color="#fff4ec" position={[0, 3, 2]} scale={[6, 3, 1]} form="rect" />
      <Lightformer intensity={1.6} color="#efc2c9" position={[-4, 1, 1]} scale={[3, 4, 1]} form="rect" />
      <Lightformer intensity={1.3} color="#f5e6da" position={[4, 0, 2]} scale={[3, 4, 1]} form="rect" />
      <Lightformer intensity={1} color="#b88991" position={[0, -3, 1]} scale={[6, 2, 1]} form="rect" />
    </Environment>
  );
}

export default function LipsScene() {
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
      camera={{ position: [0, 0, 6], fov: 35, near: 0.1, far: 50 }}
      style={{ width: "100%", height: "100%" }}
    >
      <CameraRig />
      <StudioLighting />
      <StudioEnvironment />

      <LipsModel />

      <SceneBackdrop />

      <AdaptiveDpr pixelated={false} />
      <AdaptiveEvents />
      <Preload all />
    </SceneCanvas>
  );
}

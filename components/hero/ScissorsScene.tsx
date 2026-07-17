"use client";

import { useFrame, useThree } from "@react-three/fiber";
import SceneCanvas from "@/components/three/SceneCanvas";
import {
  Environment,
  Lightformer,
  Preload,
  AdaptiveDpr,
  AdaptiveEvents,
} from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import * as THREE from "three";
import { useMemo } from "react";
import ScissorsModel from "./ScissorsModel";

RectAreaLightUniformsLib.init();

function ScissorsCamera() {
  const { camera, viewport } = useThree();
  const isMobile = viewport.aspect < 0.95;

  useFrame(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;

    camera.position.set(0, isMobile ? 0.35 : 0.25, isMobile ? 6.4 : 5.8);
    camera.fov = isMobile ? 38 : 34;
    camera.updateProjectionMatrix();
    camera.lookAt(0, isMobile ? -1.35 : -1.15, 0);
  });

  return null;
}

function StudioLighting() {
  const gold = useMemo(() => new THREE.Color("#f6e2c8"), []);
  const pink = useMemo(() => new THREE.Color("#e8c4c9"), []);

  return (
    <>
      <ambientLight intensity={0.5} color={"#fff6ef"} />
      <rectAreaLight
        color={gold}
        intensity={5}
        width={6}
        height={6}
        position={[4, 3, 4]}
        rotation={[-0.4, 0.6, 0]}
      />
      <rectAreaLight
        color={pink}
        intensity={3.4}
        width={5}
        height={5}
        position={[-4, 1, 3]}
        rotation={[-0.2, -0.7, 0]}
      />
      <spotLight
        position={[2, 6, 5]}
        angle={0.5}
        penumbra={1}
        intensity={2.4}
        color={"#fff4ec"}
      />
      <spotLight
        position={[-3, -2, 2]}
        angle={0.6}
        penumbra={1}
        intensity={1.4}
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
      <Lightformer intensity={1.6} color="#f6e2c8" position={[-4, 1, 1]} scale={[3, 4, 1]} form="rect" />
      <Lightformer intensity={1.3} color="#e8c4c9" position={[4, 0, 2]} scale={[3, 4, 1]} form="rect" />
      <Lightformer intensity={1} color="#b88991" position={[0, -3, 1]} scale={[6, 2, 1]} form="rect" />
    </Environment>
  );
}

export default function ScissorsScene() {
  return (
    <SceneCanvas
      dpr={[1, 1.8]}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
      }}
      camera={{ position: [0, 0.25, 5.8], fov: 34, near: 0.1, far: 50 }}
      style={{ width: "100%", height: "100%" }}
    >
      <ScissorsCamera />
      <StudioLighting />
      <StudioEnvironment />

      <ScissorsModel />

      <EffectComposer enableNormalPass={false}>
        <Bloom
          intensity={0.5}
          luminanceThreshold={0.75}
          luminanceSmoothing={0.9}
          mipmapBlur
          radius={0.6}
        />
      </EffectComposer>

      <AdaptiveDpr pixelated={false} />
      <AdaptiveEvents />
      <Preload all />
    </SceneCanvas>
  );
}

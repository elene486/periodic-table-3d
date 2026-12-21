"use client";

import { Suspense, useLayoutEffect, useRef } from "react";
import type { DirectionalLight } from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls } from "@react-three/drei";
import CopperNugget from "./CopperNugget";

function Controls() {
  const get = useThree((state) => state.get);
  const aspect = useThree((state) => state.size.width / state.size.height);
  // Stand further back on narrow screens so the whole nugget fits.
  const distance = Math.max(5, 5 / aspect);

  useLayoutEffect(() => {
    const { camera, invalidate } = get();
    camera.position.setLength(distance);
    invalidate();
  }, [get, distance]);

  return <OrbitControls enablePan={false} minDistance={2.6} maxDistance={distance * 1.5} />;
}

// The lights turn with the viewer, as if you were turning the nugget in your
// hand under fixed lamps. Otherwise the back only reflects a plain wall of the
// HDR room and looks flat.
function StudioLights() {
  const light = useRef<DirectionalLight>(null);

  useFrame(({ camera, scene }) => {
    scene.environmentRotation.y = Math.atan2(camera.position.x, camera.position.z);
    light.current?.position.set(-2.5, 3.5, 0).applyQuaternion(camera.quaternion).add(camera.position);
  });

  return <directionalLight ref={light} intensity={1.5} />;
}

export default function CopperScene() {
  return (
    <Canvas
      // Only redraw when something moves, to save battery.
      frameloop="demand"
      dpr={[1, 2]}
      camera={{ position: [0, 0.5, 5], fov: 35 }}
      fallback={<p>Your browser can&apos;t show 3D graphics.</p>}
    >
      <Suspense fallback={null}>
        <Environment files="/hdri/studio.hdr" environmentIntensity={0.85} />
        <CopperNugget />
        <ContactShadows position={[0, -1.3, 0]} scale={6} far={2.6} blur={2.4} opacity={0.55} frames={1} />
      </Suspense>
      <StudioLights />
      <Controls />
    </Canvas>
  );
}

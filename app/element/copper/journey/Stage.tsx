"use client";

import { lazy, Suspense, useEffect, useRef, useSyncExternalStore } from "react";
import type { DirectionalLight, PerspectiveCamera } from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import { FIELD_OF_VIEW, scaleBar, type View } from "./view";

// Each level's 3D code is a separate download, fetched when you get close.
const SampleLevel = lazy(() => import("./SampleLevel"));
const CrystalLevel = lazy(() => import("./CrystalLevel"));
const AtomLevel = lazy(() => import("./AtomLevel"));
const NucleusLevel = lazy(() => import("./NucleusLevel"));

type OnScale = (scale: { label: string; pixels: number }) => void;

// Big, sharp screens have far more dots than the 3D needs. Drawing them all is
// slow and can overload the graphics card, so we cap the total.
const MAX_DOTS = 2_600_000;

function useSharpness() {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener("resize", onChange);
      return () => window.removeEventListener("resize", onChange);
    },
    () => {
      const most = Math.sqrt(MAX_DOTS / (window.innerWidth * window.innerHeight));
      return Math.round(Math.min(window.devicePixelRatio, 2, Math.max(0.75, most)) * 20) / 20;
    },
  );
}

/** Tells the page when the graphics card drops our 3D, and when it is back. */
function ConnectionWatch({ onLost, onRestored }: { onLost: () => void; onRestored: () => void }) {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    return () => {
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
    };
  }, [canvas, onLost, onRestored]);
  return null;
}

/** Moves the camera, the lights that follow it, and the scale bar. */
function Rig({ view, wide, onScale }: { view: View; wide: boolean; onScale: OnScale }) {
  const light = useRef<DirectionalLight>(null);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => view.connect(invalidate), [view, invalidate]);

  useFrame(({ camera, scene, size }, delta) => {
    const { yaw, pitch, zoom } = view.step(delta);
    // On laptops the facts cover the right side, so center the 3D in the rest.
    const free = wide ? 0.58 : 1;
    (camera as PerspectiveCamera).setViewOffset(
      size.width, size.height, wide ? size.width * 0.2 : 0, 0, size.width, size.height,
    );
    const distance = Math.max(5, (5 * size.height) / (size.width * free)) / zoom;
    camera.position.set(
      distance * Math.sin(-yaw) * Math.cos(pitch),
      distance * Math.sin(pitch),
      distance * Math.cos(-yaw) * Math.cos(pitch),
    );
    camera.lookAt(0, 0, 0);

    // The lights turn with the viewer, as if you were turning the nugget in
    // your hand under fixed lamps.
    scene.environmentRotation.y = Math.atan2(camera.position.x, camera.position.z);
    light.current?.position.set(-2.5, 3.5, 0).applyQuaternion(camera.quaternion).add(camera.position);

    const level = Math.min(3, Math.max(0, Math.round(view.depth())));
    const unitsPerPixel = (2 * distance * Math.tan((FIELD_OF_VIEW * Math.PI) / 360)) / size.height;
    onScale(scaleBar(view.metersPerUnit(level) * unitsPerPixel, wide ? 130 : 90));
  }, -1);

  return <directionalLight ref={light} intensity={1.5} />;
}

export default function Stage({
  view,
  wide,
  near,
  bent,
  play,
  heavy,
  onScale,
  onReady,
  onStep,
  onLost,
  onRestored,
}: {
  view: View;
  wide: boolean;
  /** Which levels we have been close to. */
  near: readonly boolean[];
  bent: boolean;
  play: number;
  heavy: boolean;
  onScale: OnScale;
  onReady: (level: number) => void;
  onStep: (step: number) => void;
  onLost: () => void;
  onRestored: () => void;
}) {
  const sharpness = useSharpness();
  return (
    <Canvas
      // Only redraw when something moves, to save battery.
      frameloop="demand"
      dpr={sharpness}
      camera={{ position: [0, 0.5, 5], fov: FIELD_OF_VIEW }}
      style={{ pointerEvents: "none" }}
    >
      <ConnectionWatch onLost={onLost} onRestored={onRestored} />
      <Rig view={view} wide={wide} onScale={onScale} />
      <Suspense fallback={null}>
        <Environment files="/hdri/studio.hdr" environmentIntensity={0.85} />
        <Suspense fallback={null}>{near[0] && <SampleLevel view={view} onReady={onReady} />}</Suspense>
        <Suspense fallback={null}>{near[1] && <CrystalLevel view={view} bent={bent} onReady={onReady} />}</Suspense>
        <Suspense fallback={null}>{near[2] && <AtomLevel view={view} play={play} onStep={onStep} onReady={onReady} />}</Suspense>
        <Suspense fallback={null}>{near[3] && <NucleusLevel view={view} extraNeutrons={heavy} onReady={onReady} />}</Suspense>
      </Suspense>
    </Canvas>
  );
}

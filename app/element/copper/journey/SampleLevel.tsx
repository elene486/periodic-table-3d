"use client";

import { useCallback, useRef } from "react";
import type { Group } from "three";
import { useFrame } from "@react-three/fiber";
import CopperNugget from "../CopperNugget";
import type { View } from "./view";

export default function SampleLevel({ view, onReady }: { view: View; onReady: (level: number) => void }) {
  const group = useRef<Group>(null);
  const nuggetReady = useCallback(() => onReady(0), [onReady]);
  useFrame(() => {
    group.current!.visible = view.depth() < 0.5;
    group.current!.scale.setScalar(view.scaleOf(0));
  });
  return (
    <group ref={group}>
      <CopperNugget age={view.age} onReady={nuggetReady} />
    </group>
  );
}

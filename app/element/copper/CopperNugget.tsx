"use client";

import { useEffect, useMemo } from "react";
import { createCopperMaterial } from "./copperMaterial";
import { createNuggetGeometry } from "./copperShape";

export default function CopperNugget() {
  const geometry = useMemo(() => createNuggetGeometry(), []);
  const material = useMemo(() => createCopperMaterial(), []);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  return <mesh geometry={geometry} material={material} rotation={[-0.15, 0.2, 0]} />;
}

"use client";

import { use, useEffect, useMemo } from "react";
import { BufferAttribute, BufferGeometry } from "three";
import { createCopperMaterial } from "./copperMaterial";
import { buildNuggetMesh, type NuggetMesh } from "./copperShape";

// Building the shape takes about a second, or many on a slow computer, so it
// happens in a background worker, and only once per visit.
let mesh: Promise<NuggetMesh> | undefined;

function loadMesh() {
  mesh ??= new Promise<NuggetMesh>((resolve, reject) => {
    const worker = new Worker(new URL("./nuggetWorker.ts", import.meta.url), { type: "module" });
    worker.onmessage = (event: MessageEvent<NuggetMesh>) => {
      resolve(event.data);
      worker.terminate();
    };
    worker.onerror = reject;
  }).catch(buildNuggetMesh); // If workers are blocked, build it here instead.
  return mesh;
}

export default function CopperNugget({ age, onReady }: { age: { value: number }; onReady: () => void }) {
  const { positions, normals, cavity, triangles } = use(loadMesh());
  const geometry = useMemo(() => {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(positions, 3));
    geometry.setAttribute("normal", new BufferAttribute(normals, 3));
    geometry.setAttribute("cavity", new BufferAttribute(cavity, 1));
    geometry.setIndex(new BufferAttribute(triangles, 1));
    geometry.computeBoundingSphere();
    return geometry;
  }, [positions, normals, cavity, triangles]);
  const material = useMemo(() => createCopperMaterial(age), [age]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useEffect(onReady, [onReady]);

  return <mesh geometry={geometry} material={material} rotation={[-0.15, 0.2, 0]} />;
}

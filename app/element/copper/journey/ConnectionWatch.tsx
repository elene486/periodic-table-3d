"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

/** Tells the page when the graphics card drops our 3D. */
export default function ConnectionWatch({ onLost }: { onLost: () => void }) {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onLost);
    return () => canvas.removeEventListener("webglcontextlost", onLost);
  }, [canvas, onLost]);
  return null;
}

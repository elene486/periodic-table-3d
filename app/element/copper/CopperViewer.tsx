"use client";

import dynamic from "next/dynamic";

// The 3D code needs the browser's graphics card, so it never runs on the server.
const CopperScene = dynamic(() => import("./CopperScene"), {
  ssr: false,
  loading: () => (
    <p className="flex h-full items-center justify-center text-neutral-600">Loading copper…</p>
  ),
});

export default function CopperViewer() {
  return (
    <div
      role="img"
      aria-label="3D copper nugget. Drag to rotate, scroll or pinch to zoom."
      className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
    >
      <CopperScene />
    </div>
  );
}

"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { NuggetControls } from "./CopperScene";

// The 3D code needs the browser's graphics card, so it never runs on the server.
const CopperScene = dynamic(() => import("./CopperScene"), { ssr: false });

const TURN = Math.PI / 12;

function Message({ children }: { children: ReactNode }) {
  return (
    <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-neutral-700">
      {children}
    </p>
  );
}

/** Shows a message instead of breaking the page when 3D isn't available. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <Message>Your browser can&apos;t show the 3D nugget.</Message> : this.props.children;
  }
}

export default function CopperViewer() {
  const controls = useRef<NuggetControls>(null);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  function moveWithKeys(event: KeyboardEvent) {
    const orbit = controls.current;
    if (!orbit || event.ctrlKey || event.metaKey || event.altKey) return;
    const tilt = (angle: number) =>
      orbit.setPolarAngle(Math.min(Math.PI - 0.01, Math.max(0.01, orbit.getPolarAngle() + angle)));
    switch (event.key) {
      case "ArrowLeft": orbit.setAzimuthalAngle(orbit.getAzimuthalAngle() - TURN); break;
      case "ArrowRight": orbit.setAzimuthalAngle(orbit.getAzimuthalAngle() + TURN); break;
      case "ArrowUp": tilt(-TURN); break;
      case "ArrowDown": tilt(TURN); break;
      case "+": case "=": orbit.dollyIn(); break;
      case "-": case "_": orbit.dollyOut(); break;
      default: return;
    }
    event.preventDefault();
  }

  return (
    <>
      <p id="nugget-description" className="sr-only">
        A lumpy, rounded copper nugget, wider than it is tall. It is shiny orange-brown metal with
        darker tarnish in the creases and small pits across its surface. It floats above a soft
        shadow on a plain gray background.
      </p>
      <div
        role="application"
        aria-roledescription="3D model"
        aria-label="Copper nugget. Use the arrow keys to rotate, plus and minus to zoom."
        aria-describedby="nugget-description"
        tabIndex={0}
        onKeyDown={moveWithKeys}
        // On touch screens, swiping up or down scrolls the page. The controls
        // library turns that off on its own elements, so we turn it back on.
        className="absolute inset-0 cursor-grab touch-pan-y -outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#8a3f18] active:cursor-grabbing **:touch-pan-y!"
      >
        <SceneBoundary>
          {!ready && <Message>Loading 3D nugget…</Message>}
          <CopperScene controls={controls} onReady={onReady} />
        </SceneBoundary>
      </div>
    </>
  );
}

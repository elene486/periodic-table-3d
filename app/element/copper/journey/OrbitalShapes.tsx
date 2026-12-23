"use client";

import { lazy, Suspense, useRef, useState } from "react";
import { ORBITALS } from "../copperFacts";
import { BUTTON, FactLine, MONO } from "../FactParts";
import WhenSeen from "../WhenSeen";
import FlatOrbital from "./FlatOrbital";
import { ORBITAL_SHAPES, type Kind } from "./orbitals";
import StageBoundary from "./StageBoundary";

const OrbitalCanvas = lazy(() => import("./OrbitalCanvas"));

const PRESSED = "aria-pressed:border-[#f6c9a4] aria-pressed:bg-[#d98a5b]/25";

/** "d_xy" becomes d with a small xy below. */
function Name({ text }: { text: string }) {
  const [letter, below] = text.split("_");
  return <>{letter}{below && <sub className="text-[0.75em] leading-none">{below}</sub>}</>;
}

export default function OrbitalShapes({ still }: { still: boolean }) {
  const [kind, setKind] = useState<Kind>("d");
  const [index, setIndex] = useState(0);
  const [all, setAll] = useState(false);
  const [lost, setLost] = useState(false);
  const [turn, setTurn] = useState({ yaw: -0.6, pitch: 0.35 });
  const last = useRef<{ x: number; y: number } | null>(null);
  const shapes = ORBITAL_SHAPES[kind];

  const rotate = (yaw: number, pitch: number) =>
    setTurn((before) => ({ yaw: before.yaw + yaw, pitch: Math.min(1.5, Math.max(-1.5, before.pitch + pitch)) }));
  const pick = (nextKind: Kind, nextIndex: number, nextAll: boolean) => {
    setKind(nextKind);
    setIndex(nextIndex);
    setAll(nextAll);
  };

  return (
    <>
      <div role="group" aria-label="Subshell" className="flex gap-2">
        {(["s", "p", "d"] as const).map((name) => (
          <button key={name} type="button" aria-pressed={kind === name} onClick={() => pick(name, 0, false)} className={`${BUTTON} ${MONO} min-w-12 ${PRESSED}`}>
            {name}
          </button>
        ))}
      </div>
      <div
        tabIndex={0}
        role="img"
        aria-label={`3D shape: ${all ? `all ${shapes.length} ${kind} orbitals added together, a round ball` : `the ${shapes[index].name.replace("_", " ")} orbital`}. Arrow keys turn it.`}
        className="cursor-grab touch-pan-y rounded-xl bg-[radial-gradient(circle,#4a3127,#17110f_75%)] select-none focus-visible:outline-2 focus-visible:outline-[#f6c9a4] active:cursor-grabbing"
        onPointerDown={(e) => {
          last.current = { x: e.clientX, y: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!last.current) return;
          rotate((e.clientX - last.current.x) * 0.01, (e.clientY - last.current.y) * 0.01);
          last.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={() => (last.current = null)}
        onPointerCancel={() => (last.current = null)}
        onKeyDown={(e) => {
          const move = { ArrowLeft: [-0.26, 0], ArrowRight: [0.26, 0], ArrowUp: [0, -0.26], ArrowDown: [0, 0.26] }[e.key];
          if (!move) return;
          e.preventDefault();
          rotate(move[0], move[1]);
        }}
      >
        <WhenSeen className="h-56 lg:h-[min(17rem,36dvh)]">
          {lost ? (
            <FlatOrbital kind={kind} index={index} all={all} turn={turn} />
          ) : (
            <StageBoundary onFailed={() => setLost(true)}>
              <Suspense fallback={null}>
                <OrbitalCanvas kind={kind} index={index} all={all} still={still} turn={turn} onLost={() => setLost(true)} />
              </Suspense>
            </StageBoundary>
          )}
        </WhenSeen>
      </div>
      <p className="text-xs text-[#cbbcb2]">Shape only, not real size. It sticks out farther where the electron is more likely to be.</p>
      {shapes.length > 1 && (
        <div role="group" aria-label={`${kind} orbitals`} className="flex flex-wrap gap-2">
          {shapes.map(({ name }, i) => (
            <button key={name} type="button" aria-pressed={!all && index === i} onClick={() => pick(kind, i, false)} className={`${BUTTON} ${MONO} max-lg:px-3 ${PRESSED}`}>
              <Name text={name} />
            </button>
          ))}
          <button type="button" aria-pressed={all} onClick={() => pick(kind, index, true)} className={`${BUTTON} ${PRESSED}`}>
            Add all {shapes.length === 5 ? "five" : "three"}
          </button>
        </div>
      )}
      <div className="space-y-1.5">
        <FactLine line={ORBITALS[kind]} />
        <FactLine line={ORBITALS.phase} />
        <FactLine line={ORBITALS.round} />
      </div>
    </>
  );
}

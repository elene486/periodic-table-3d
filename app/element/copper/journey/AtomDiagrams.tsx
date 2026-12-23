"use client";

import { useState, type ReactNode } from "react";
import { ATOM, DIAGRAMS, SHELLS, type Line } from "../copperFacts";
import { BUTTON, Lines, MONO, TITLE } from "../FactParts";
import { Rich, Sourced } from "../SourcedValue";
import { usePlay } from "./usePlay";

const FONT = { fontFamily: "var(--font-plex-mono)" };

function Picture({ label, purpose, lines, children }: { label: string; purpose: string; lines: Line[]; children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center gap-2 lg:gap-4">
      <svg role="img" aria-label={label} viewBox="0 0 400 300" className="min-h-0 w-full flex-1">{children}</svg>
      <p className="text-center text-xs text-[#73c7b5] lg:text-sm">{purpose}</p>
      <div className="hidden max-w-lg space-y-1 text-sm leading-snug lg:block"><Lines lines={lines} /></div>
    </div>
  );
}

// --- Shells ---

const RINGS = [42, 70, 104, 136];
const DROPS = SHELLS.flatMap((count, ring) =>
  Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * 2 * Math.PI - Math.PI / 2;
    return { ring, x: Math.cos(angle), y: Math.sin(angle) };
  }),
);
const dropPace = () => 95;

function Shells() {
  const step = usePlay(DROPS.length, dropPace);
  return (
    <Picture
      label="Shell diagram: a nucleus with 29 protons, and rings holding 2, 8, 18 and 1 electrons."
      purpose="Counting model, not where electrons really are."
      lines={[DIAGRAMS.shells]}
    >
      <g transform="translate(200 150)">
        {RINGS.map((radius, i) => (
          <g key={radius}>
            <circle r={radius} fill="none" stroke="#d98a5b" strokeOpacity="0.45" />
            {/* How many electrons this ring holds. */}
            <text x={(radius + 11) * 0.39} y={(radius + 11) * 0.92 + 4} textAnchor="middle" fontSize="13" fill="#f6c9a4" stroke="#17110f" strokeWidth="4" paintOrder="stroke" style={FONT}>{SHELLS[i]}</text>
          </g>
        ))}
        <circle r="25" fill="#d0713f" />
        <text textAnchor="middle" y="1" fontSize="15" fontWeight="500" fill="#17110f" style={FONT}>29</text>
        <text textAnchor="middle" y="12" fontSize="8.5" fill="#17110f">protons</text>
        {DROPS.map(({ ring, x, y }, i) => (
          <circle
            key={i}
            r="4.6"
            fill={ring === 3 ? "#73c7b5" : "#f6c9a4"}
            className="transition-[transform,opacity] duration-400 ease-out motion-reduce:transition-none"
            style={{
              opacity: step > i ? 1 : 0,
              transform: `translate(${x * (RINGS[ring] + (step > i ? 0 : 34))}px, ${y * (RINGS[ring] + (step > i ? 0 : 34))}px)`,
            }}
          />
        ))}
      </g>
    </Picture>
  );
}

// --- Orbital boxes ---

const BOX = 26;
/** In the order they fill. `row` is the shell. */
const FILLING = [
  { name: "1s", boxes: 1, electrons: 2, x: 48, row: 0 },
  { name: "2s", boxes: 1, electrons: 2, x: 48, row: 1 },
  { name: "2p", boxes: 3, electrons: 6, x: 102, row: 1 },
  { name: "3s", boxes: 1, electrons: 2, x: 48, row: 2 },
  { name: "3p", boxes: 3, electrons: 6, x: 102, row: 2 },
  { name: "4s", boxes: 1, electrons: 2, x: 48, row: 3 },
  { name: "3d", boxes: 5, electrons: 9, x: 208, row: 2 },
];
const top = (row: number) => 24 + row * 68;
/** One electron per box first, all pointing up. Then the second ones, pointing down. */
const ARROWS = FILLING.flatMap(({ boxes, electrons, x, row, name }) =>
  Array.from({ length: electrons }, (_, i) => {
    const down = i >= boxes;
    return { x: x + (i % boxes) * BOX + (down ? 18 : 8), y: top(row), down, moves: name === "4s" && down };
  }),
);
const MOVED = { x: 208 + 4 * BOX + 18, y: top(2) };
const LAST = ARROWS.length + 1;
// Fill quickly, then stop to look before the last electron moves.
const arrowPace = (step: number) => (step === ARROWS.length ? 1500 : 110);

function Boxes() {
  const step = usePlay(LAST, arrowPace);
  const moved = step === LAST;
  return (
    <Picture
      label="Orbital box diagram. The boxes fill from 1s to 4s, then 3d, which gives 3d9 4s2. Then one electron moves from 4s to 3d, which gives copper's real configuration, 3d10 4s1."
      purpose="Shows which orbitals are full, and which way each electron spins."
      lines={[DIAGRAMS.boxes, DIAGRAMS.order]}
    >
      {FILLING.map(({ name, boxes, x, row }) => (
        <g key={name}>
          <text x={x} y={top(row) - 6} fontSize="12" fill="#cbbcb2" style={FONT}>{name}</text>
          {Array.from({ length: boxes }, (_, i) => (
            <rect key={i} x={x + i * BOX} y={top(row)} width={BOX} height={BOX} fill="#2a1f1b" stroke="#d98a5b" strokeOpacity="0.7" />
          ))}
        </g>
      ))}
      {ARROWS.map((arrow, i) => {
        const at = arrow.moves && moved ? MOVED : arrow;
        return (
          <path
            key={i}
            d={arrow.down ? "M0 5V21M-3.5 17L0 21L3.5 17" : "M0 21V5M-3.5 9L0 5L3.5 9"}
            fill="none"
            stroke={arrow.moves && step >= ARROWS.length ? "#73c7b5" : "#f6c9a4"}
            strokeWidth="1.8"
            className="transition-[transform,opacity,stroke] duration-1000 ease-in-out motion-reduce:transition-none"
            style={{ opacity: step > i ? 1 : 0, transform: `translate(${at.x}px, ${at.y}px)`, transitionDuration: arrow.moves && moved ? "1000ms" : "200ms" }}
          />
        );
      })}
      <foreignObject x="118" y={top(3) - 10} width="280" height="54">
        <p className="text-[13px] leading-snug text-[#f3ebe5]">
          {moved ? "Real copper: " : "Expected: "}
          <Sourced source="configurations" className={MONO}><Rich text={moved ? ATOM.actual : ATOM.expected} /></Sourced>
          <span className="block text-[11px] text-[#cbbcb2]">{moved ? "One electron moved from 4s, so 3d is full." : "3d is one electron short of full."}</span>
        </p>
      </foreignObject>
    </Picture>
  );
}

// --- Lewis symbol ---

function Lewis() {
  return (
    <Picture
      label="Lewis dot symbol: the letters Cu with one dot beside them."
      purpose="Shows only the valence electrons."
      lines={[DIAGRAMS.lewis, DIAGRAMS.octet, DIAGRAMS.octetWhy]}
    >
      <text x="190" y="188" textAnchor="middle" fontSize="120" fontWeight="500" fill="#f3ebe5" style={{ fontFamily: "var(--font-space-grotesk)" }}>Cu</text>
      <circle cx="290" cy="150" r="9" fill="#73c7b5" />
    </Picture>
  );
}

const TABS = [
  { name: "Shells", Diagram: Shells },
  { name: "Boxes", Diagram: Boxes },
  { name: "Lewis dots", Diagram: Lewis },
];

export default function AtomDiagrams({ replay }: { replay: number }) {
  const [tab, setTab] = useState(0);
  const [again, setAgain] = useState(0);
  const { Diagram } = TABS[tab];
  return (
    <div data-still className="flex h-full cursor-auto flex-col gap-2 lg:gap-4">
      <div role="group" aria-label="Diagrams" className="flex flex-wrap justify-center gap-2">
        {TABS.map(({ name }, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={i === tab}
            onClick={() => setTab(i)}
            className={`${BUTTON} max-lg:px-2.5 max-lg:py-1 max-lg:text-xs aria-pressed:border-[#f6c9a4] aria-pressed:bg-[#d98a5b]/25`}
          >
            {name}
          </button>
        ))}
        {tab < 2 && (
          <button type="button" onClick={() => setAgain(again + 1)} className={`${TITLE} px-2 text-xs text-[#cbbcb2] underline underline-offset-4 hover:text-[#f3ebe5] focus-visible:outline-2 focus-visible:outline-[#f6c9a4] lg:text-sm`}>
            Play again
          </button>
        )}
      </div>
      <Diagram key={`${tab} ${again} ${replay}`} />
    </div>
  );
}

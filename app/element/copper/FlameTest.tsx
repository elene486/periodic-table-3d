"use client";

import { lazy, Suspense, useState } from "react";
import { FLAME, type Peak, type SourceId } from "./copperFacts";
import { BUTTON, Lines, MONO } from "./FactParts";
import { Sourced } from "./SourcedValue";
import WhenSeen from "./WhenSeen";

const Flame = lazy(() => import("./Flame"));

const FROM = 400;
const TO = 620;
const place = (nm: number) => ((nm - FROM) / (TO - FROM)) * 100;

/** Roughly how a wavelength looks on a screen. Screens can't show pure spectrum colors. */
function screenColor(nm: number) {
  const [r, g, b] =
    nm < 440 ? [(440 - nm) / 60, 0, 1]
    : nm < 490 ? [0, (nm - 440) / 50, 1]
    : nm < 510 ? [0, 1, (510 - nm) / 20]
    : nm < 580 ? [(nm - 510) / 70, 1, 0]
    : [1, Math.max(0, (645 - nm) / 65), 0];
  return `rgb(${[r, g, b].map((n) => Math.round(255 * Math.min(1, n) ** 0.8)).join(" ")})`;
}

function Spectrum({ name, source, note, peaks }: { name: string; source: SourceId; note: string; peaks: Peak[] }) {
  const strongest = Math.max(...peaks.map(([, strength]) => strength));
  const [chosen, setChosen] = useState(() => peaks.findIndex(([, strength]) => strength === strongest));
  const [nm, strength] = peaks[chosen];
  const reading = `${nm} nm`;
  return (
    <div>
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="font-semibold">{name}</span>
        <Sourced source={source} note={note} className={`${MONO} text-[0.93em]`}>{reading}, strength {strength}</Sourced>
      </div>
      <div
        role="slider"
        tabIndex={0}
        aria-label={`${name}: lines in the spectrum`}
        aria-valuemin={1}
        aria-valuemax={peaks.length}
        aria-valuenow={chosen + 1}
        aria-valuetext={`${reading}, strength ${strength}`}
        className="relative h-14 cursor-crosshair touch-pan-y overflow-hidden rounded-md bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6c9a4]"
        onPointerDown={(e) => choose(e)}
        onPointerMove={(e) => choose(e)}
        onKeyDown={(e) => {
          const move = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
          if (!move) return;
          e.preventDefault();
          setChosen(Math.min(peaks.length - 1, Math.max(0, chosen + move)));
        }}
      >
        {peaks.map(([at, power], i) => (
          <span
            key={at}
            aria-hidden
            className="absolute bottom-0 w-[3px] -translate-x-1/2"
            style={{
              left: `${place(at)}%`,
              height: `${8 + (power / strongest) * 84}%`,
              background: screenColor(at),
              boxShadow: i === chosen ? "0 0 0 1.5px #f3ebe5" : undefined,
              zIndex: i === chosen ? 1 : 0,
            }}
          />
        ))}
      </div>
    </div>
  );

  function choose(event: React.PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const at = FROM + ((event.clientX - box.left) / box.width) * (TO - FROM);
    let best = 0;
    peaks.forEach(([wave], i) => {
      if (Math.abs(wave - at) < Math.abs(peaks[best][0] - at)) best = i;
    });
    setChosen(best);
  }
}

export default function FlameTest() {
  const [kind, setKind] = useState(0);
  const { text, source } = FLAME.colors[kind];
  return (
    <div className="grid items-start gap-x-14 gap-y-9 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="space-y-3 text-center">
        <WhenSeen className="h-[21rem]"><Suspense fallback={null}><Flame kind={kind} /></Suspense></WhenSeen>
        <div role="group" aria-label="Sample in the flame" className="flex flex-wrap justify-center gap-2">
          {FLAME.colors.map(({ name }, i) => (
            <button key={name} type="button" aria-pressed={i === kind} onClick={() => setKind(i)} className={`${BUTTON} aria-pressed:border-[#f6c9a4] aria-pressed:bg-[#d98a5b]/25`}>
              {name}
            </button>
          ))}
        </div>
        <p><Sourced source={source}>{text}</Sourced></p>
        <p className="text-xs text-[#cbbcb2]">Simulated look.</p>
      </div>
      <div className="min-w-0 space-y-5">
        <div className="space-y-1.5"><Lines lines={FLAME.lines} /></div>
        {FLAME.spectra.map((spectrum) => <Spectrum key={spectrum.name} {...spectrum} />)}
        <div aria-hidden className={`${MONO} relative -mt-3 h-5 text-xs text-[#cbbcb2]`}>
          {[400, 450, 500, 550, 600].map((nm) => (
            <span key={nm} className={`absolute ${nm === 400 ? "" : "-translate-x-1/2"}`} style={{ left: `${place(nm)}%` }}>{nm}{nm === 600 && " nm"}</span>
          ))}
        </div>
        <p className="text-xs text-[#cbbcb2]">Point at a line to read it. Taller means stronger, but only compared with lines in the same strip.</p>
      </div>
    </div>
  );
}

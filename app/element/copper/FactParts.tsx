"use client";

import { useId, useState, type ReactNode } from "react";
import type { Bar, Equation, Line, SourceId } from "./copperFacts";
import CountUp from "./CountUp";
import { Rich, Sourced } from "./SourcedValue";

export const TITLE = "font-(family-name:--font-space-grotesk) font-medium";
export const MONO = "font-(family-name:--font-plex-mono)";
export const BUTTON =
  "rounded-full border border-[#d98a5b]/60 px-3.5 py-1.5 text-sm font-medium text-[#f6c9a4] hover:bg-[#d98a5b]/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6c9a4]";

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="min-w-0">
      <h3 className={`${TITLE} mb-1.5 text-[1.05rem] text-[#f6c9a4]`}>{title}</h3>
      <div className="space-y-1.5">{children}</div>
    </section>
  );
}

export function FactLine({ line }: { line: Line }) {
  return (
    <p>
      <Sourced source={line.source} note={line.note} className="font-semibold">
        <Rich text={line.term} />
      </Sourced>{" "}
      <Rich text={line.text} />
    </p>
  );
}

export function Lines({ lines }: { lines: Line[] }) {
  return lines.map((line) => <FactLine key={line.term} line={line} />);
}

/** Extra details behind a button. They stay in the page, so search can find them. */
export function More({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className={BUTTON}>
        {open ? "Less" : `More: ${label}`}
      </button>
      <div id={id} hidden={!open} className="space-y-4">{children}</div>
    </>
  );
}

export function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-[#f3ebe5]/12 pb-1.5">
      <span className="font-semibold">{label}</span>
      <span className="flex flex-wrap gap-x-4">{children}</span>
    </div>
  );
}

export function EquationLine({ item }: { item: Equation }) {
  return (
    <div>
      <p><Rich text={item.label} /></p>
      <Sourced source={item.source} note={item.note} className={`${MONO} text-[0.93em]`}>
        <Rich text={item.equation} />
      </Sourced>
    </div>
  );
}

export function Bars({ title, unit, decimals, source, bars }: { title: string; unit: string; decimals: number; source: SourceId; bars: Bar[] }) {
  const max = Math.max(...bars.map((bar) => bar.value));
  return (
    <div>
      <p className="mb-1">
        <span className="font-semibold">{title}</span>{" "}
        <span className="text-xs text-[#cbbcb2]"><Rich text={unit} /></span>
      </p>
      <ul className="space-y-0.5">
        {bars.map((bar) => (
          <li key={bar.name} className="grid grid-cols-[4.75rem_1fr_2.75rem] items-center gap-2">
            <span className={bar.name === "Copper" ? "font-semibold" : ""}>{bar.name}</span>
            <span
              className="h-2 rounded-r"
              style={{ width: `${(bar.value / max) * 100}%`, background: bar.name === "Copper" ? "#d98a5b" : "#81756e" }}
            />
            <Sourced source={source} className={`${MONO} text-[0.93em]`}>
              <CountUp text={bar.value.toFixed(decimals)} />
            </Sourced>
          </li>
        ))}
      </ul>
    </div>
  );
}

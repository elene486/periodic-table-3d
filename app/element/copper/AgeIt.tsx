"use client";

import { REACTIONS, type Equation } from "./copperFacts";
import { EquationLine, TITLE } from "./FactParts";
import { AGE } from "./copperSettings";

/** What the slider passes through, and where each stage begins. */
const STAGES: { name: string; from: number; reactions: Equation[] }[] = [
  { name: "New", from: 0, reactions: [] },
  { name: "Brown", from: AGE.brownAt[0] + 0.04, reactions: REACTIONS.green.slice(0, 1) },
  { name: "Darker", from: AGE.darkAt[0] + 0.06, reactions: REACTIONS.green.slice(1, 2) },
  { name: "Green", from: AGE.greenAt[0] + 0.08, reactions: REACTIONS.green.slice(2, 4) },
];

export const stageOf = (age: number) => STAGES.findLastIndex((stage) => age >= stage.from);

export default function AgeIt({ age, setAge }: { age: number; setAge: (age: number) => void }) {
  const now = stageOf(age);
  return (
    <section aria-label="Age it" className="min-w-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h3 className={`${TITLE} text-[1.05rem] text-[#f6c9a4]`}>Age it</h3>
        <p className="text-xs text-[#cbbcb2]">Simplified, real timing depends on air and weather.</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-3 text-xs text-[#cbbcb2] lg:flex-nowrap">
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(age * 100)}
          onChange={(event) => setAge(Number(event.target.value) / 100)}
          aria-label="Age of the copper, from new to 100 years outside"
          aria-valuetext={STAGES[now].name}
          className="age-slider block w-full lg:order-2 lg:w-auto lg:min-w-0 lg:flex-1"
        />
        <span aria-hidden className="lg:order-1">New</span>
        <span aria-hidden className="whitespace-nowrap lg:order-3">100 years outside</span>
      </div>
      {/* All stages share one spot, so the page doesn't jump between them. */}
      <div className="mt-1.5 grid lg:mt-0">
        {STAGES.map((stage, i) => (
          <div key={stage.name} className={`col-start-1 row-start-1 space-y-0.5 ${i === now ? "" : "invisible"}`}>
            {stage.reactions.length === 0 && <p><strong className="font-semibold">New</strong>: no reaction yet</p>}
            {stage.reactions.map((item) => <EquationLine key={item.equation} item={item} />)}
          </div>
        ))}
      </div>
    </section>
  );
}

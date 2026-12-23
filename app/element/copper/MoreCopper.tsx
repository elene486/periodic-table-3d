"use client";

import { useState, type ReactNode } from "react";
import { MISTAKES, QUESTIONS, REACTIONS, REAL_WORLD, type Question } from "./copperFacts";
import { EquationLine, FactLine, Lines, MONO, Section, TITLE } from "./FactParts";
import { Rich, Sourced } from "./SourcedValue";

function Chapter({ id, title, three = false, children }: { id: string; title: string; three?: boolean; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mx-auto max-w-6xl px-4 py-12 lg:px-8 lg:py-20">
      <h2 id={id} className={`${TITLE} mb-6 text-3xl tracking-tight lg:text-4xl`}>{title}</h2>
      <div className={`grid gap-x-14 gap-y-9 md:grid-cols-2 ${three ? "lg:grid-cols-3" : ""}`}>{children}</div>
    </section>
  );
}

// The colors copper passes through as it ages, in order. Chosen by eye.
const AGING = ["#a04a30", "#2b211e", "#5fa08c", "#73c7b5"];

function QuestionLine({ item, number }: { item: Question; number: number }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="border-b border-[#f3ebe5]/12 pb-2.5">
      <div className="flex items-start justify-between gap-3">
        <p><span className={`${MONO} text-[#cbbcb2]`}>{number}.</span> <Rich text={item.question} /></p>
        <button
          type="button"
          aria-expanded={open}
          aria-label={`${open ? "Hide" : "Show"} answer to question ${number}`}
          onClick={() => setOpen(!open)}
          className="shrink-0 rounded-full bg-[#f6c9a4] px-3 py-1 text-xs font-semibold text-[#17110f] hover:bg-[#f3ebe5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6c9a4]"
        >
          {open ? "Hide" : "Answer"}
        </button>
      </div>
      {/* The space is always there, so opening an answer never moves the page. */}
      <div className="min-h-6">
        {open && <Sourced source={item.source} note={item.note}><Rich text={item.answer} /></Sourced>}
      </div>
    </li>
  );
}

export default function MoreCopper() {
  return (
    <div className="relative border-t border-[#f3ebe5]/12 bg-[#17110f] text-[15px] leading-normal">
      <Chapter id="reactions" title="Reactions">
        <Section title="Air, water and acids">
          {REACTIONS.air.map((item) => <EquationLine key={item.equation} item={item} />)}
          <FactLine line={REACTIONS.water} />
          <FactLine line={REACTIONS.weakAcids} />
          {REACTIONS.acids.map((item) => <EquationLine key={item.equation} item={item} />)}
        </Section>
        <Section title="Why it turns green">
          <ol>
            {REACTIONS.green.map((item, i) => (
              <li key={item.equation} className="flex gap-4">
                <span
                  aria-hidden
                  className="w-1.5 shrink-0"
                  style={{ background: `linear-gradient(${i ? AGING[i - 1] : "#d98a5b"}, ${AGING[i]})` }}
                />
                <div className="pb-4"><EquationLine item={item} /></div>
              </li>
            ))}
          </ol>
          <Lines lines={REACTIONS.patina} />
        </Section>
      </Chapter>

      <Chapter id="world" title="In the world" three>
        <Section title="Where it's found"><Lines lines={REAL_WORLD.found} /></Section>
        <Section title="History"><Lines lines={REAL_WORLD.history} /></Section>
        <Section title="Safety"><Lines lines={REAL_WORLD.safety} /></Section>
      </Chapter>

      <Chapter id="homework" title="Homework help">
        <Section title="5 common mistakes">
          <ol className="space-y-3">
            {MISTAKES.map((mistake) => (
              <li key={mistake.wrong}>
                <p className="text-[#cbbcb2]"><span aria-label="Wrong:">✗</span> <Rich text={mistake.wrong} /></p>
                <div className="flex gap-1">
                  <span aria-label="Right:">✓</span>
                  <Sourced source={mistake.source}><Rich text={mistake.right} /></Sourced>
                </div>
              </li>
            ))}
          </ol>
        </Section>
        <Section title="5 practice questions">
          <ol className="space-y-3">
            {QUESTIONS.map((item, i) => <QuestionLine key={item.question} item={item} number={i + 1} />)}
          </ol>
        </Section>
      </Chapter>
    </div>
  );
}

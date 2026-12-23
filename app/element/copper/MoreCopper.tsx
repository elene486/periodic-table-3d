"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { MISTAKES, QUESTIONS, REACTIONS, REAL_WORLD, type Mistake, type Question } from "./copperFacts";
import { BUTTON, EquationLine, FactLine, Lines, MONO, More, Section, TITLE } from "./FactParts";
import FlameTest from "./FlameTest";
import { Rich, Sourced } from "./SourcedValue";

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

function AgingSteps({ from, to }: { from: number; to?: number }) {
  return (
    <ol start={from + 1}>
      {REACTIONS.green.slice(from, to).map((item, i) => (
        <li key={item.equation} className="flex gap-4">
          <span
            aria-hidden
            className="w-1.5 shrink-0"
            style={{ background: `linear-gradient(${from + i ? AGING[from + i - 1] : "#d98a5b"}, ${AGING[from + i]})` }}
          />
          <div className="pb-4"><EquationLine item={item} /></div>
        </li>
      ))}
    </ol>
  );
}

function MistakeList({ mistakes }: { mistakes: Mistake[] }) {
  return (
    <ol className="space-y-3">
      {mistakes.map((mistake) => (
        <li key={mistake.wrong}>
          <p className="text-[#cbbcb2]"><span aria-label="Wrong:">✗</span> <Rich text={mistake.wrong} /></p>
          <div className="flex gap-1">
            <span aria-label="Right:">✓</span>
            <Sourced source={mistake.source}><Rich text={mistake.right} /></Sourced>
          </div>
        </li>
      ))}
    </ol>
  );
}

function QuestionList({ from, to }: { from: number; to?: number }) {
  return (
    <ol className="space-y-3">
      {QUESTIONS.slice(from, to).map((item, i) => <QuestionLine key={item.question} item={item} number={from + i + 1} />)}
    </ol>
  );
}

/** The sections after the journey. Phones open them one at a time inside the sheet. */
export const CHAPTERS: { id: string; title: string; columns: string; content: ReactNode }[] = [
  {
    id: "flame",
    title: "Flame test",
    columns: "",
    content: (
      <>
      <FlameTest />
      </>
    ),
  },
  {
    id: "reactions",
    title: "Reactions",
    columns: "grid gap-x-14 gap-y-9 md:grid-cols-2",
    content: (
      <>
      <Section title="Air, water and acids">
        {REACTIONS.air.map((item) => <EquationLine key={item.equation} item={item} />)}
        <FactLine line={REACTIONS.water} />
        <FactLine line={REACTIONS.weakAcids} />
        <More label="acids that do react">
          <div className="space-y-1.5">{REACTIONS.acids.map((item) => <EquationLine key={item.equation} item={item} />)}</div>
        </More>
      </Section>
      <Section title="Why it turns green">
        <AgingSteps from={0} to={3} />
        <More label="old roofs and patina">
          <AgingSteps from={3} />
          <div className="space-y-1.5"><Lines lines={REACTIONS.patina} /></div>
        </More>
      </Section>
      </>
    ),
  },
  {
    id: "world",
    title: "In the world",
    columns: "grid gap-x-14 gap-y-9 md:grid-cols-2 lg:grid-cols-3",
    content: (
      <>
      <Section title="Where it's found"><Lines lines={REAL_WORLD.found} /></Section>
      <Section title="History"><Lines lines={REAL_WORLD.history} /></Section>
      <Section title="Safety"><Lines lines={REAL_WORLD.safety} /></Section>
      </>
    ),
  },
  {
    id: "homework",
    title: "Homework help",
    columns: "grid gap-x-14 gap-y-9 md:grid-cols-2",
    content: (
      <>
      <Section title="5 common mistakes">
        <MistakeList mistakes={MISTAKES.slice(0, 3)} />
        <div className="pt-2"><More label="2 more mistakes"><MistakeList mistakes={MISTAKES.slice(3)} /></More></div>
      </Section>
      <Section title="5 practice questions">
        <QuestionList from={0} to={3} />
        <div className="pt-2"><More label="2 more questions"><QuestionList from={3} /></More></div>
      </Section>
      </>
    ),
  },
];

export default function MoreCopper() {
  return (
    <div className="relative border-t border-[#f3ebe5]/12 bg-[#17110f] text-[15px] leading-normal max-md:hidden">
      {CHAPTERS.map(({ id, title, columns, content }) => (
        <section key={id} aria-labelledby={id} className="mx-auto max-w-6xl px-4 py-12 lg:px-8 lg:py-20">
          <h2 id={id} className={`${TITLE} mb-6 text-3xl tracking-tight lg:text-4xl`}>{title}</h2>
          <div className={columns}>{content}</div>
        </section>
      ))}
      <p className="mx-auto max-w-6xl px-4 pb-20 lg:px-8"><Link href="/" className={`${BUTTON} inline-block`}><span aria-hidden>← </span>Back to the periodic table</Link></p>
    </div>
  );
}

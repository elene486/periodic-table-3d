"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  ATOM, CONDUCTIVITY, ISOTOPES, MISTAKES, PROPERTIES, QUESTIONS, REACTIONS, REAL_WORLD, VALUES,
  type Bar, type Equation, type Line, type Question, type SourceId, type ValueId,
} from "./copperFacts";
import { Rich, Sourced, SourcedValue } from "./SourcedValue";

const TITLE = "font-(family-name:--font-space-grotesk) font-semibold";
const MONO = "font-(family-name:--font-plex-mono)";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="min-w-0">
      <h3 className={`${TITLE} mb-1.5 text-base text-[#8a3f18]`}>{title}</h3>
      <div className="space-y-1.5">{children}</div>
    </section>
  );
}

function Columns({ children }: { children: ReactNode }) {
  return <div className="grid gap-x-8 gap-y-4 md:grid-cols-2">{children}</div>;
}

function FactLine({ line }: { line: Line }) {
  return (
    <p>
      <Sourced source={line.source} note={line.note} className="font-semibold">
        <Rich text={line.term} />
      </Sourced>{" "}
      <Rich text={line.text} />
    </p>
  );
}

function Lines({ lines }: { lines: Line[] }) {
  return lines.map((line) => <FactLine key={line.term} line={line} />);
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-neutral-200 pb-1.5">
      <strong className="font-semibold">{label}</strong>
      <span className="flex flex-wrap gap-x-4">{children}</span>
    </div>
  );
}

function Equations({ items }: { items: Equation[] }) {
  return items.map((item) => (
    <div key={item.equation}>
      <p><Rich text={item.label} /></p>
      <Sourced source={item.source} note={item.note} className={`${MONO} text-[13px]`}>
        <Rich text={item.equation} />
      </Sourced>
    </div>
  ));
}

function Bars({ title, unit, decimals, source, bars }: { title: string; unit: string; decimals: number; source: SourceId; bars: Bar[] }) {
  const max = Math.max(...bars.map((bar) => bar.value));
  return (
    <div>
      <p className="mb-1">
        <strong className="font-semibold">{title}</strong>{" "}
        <span className="text-xs text-neutral-600"><Rich text={unit} /></span>
      </p>
      <ul className="space-y-0.5">
        {bars.map((bar) => (
          <li key={bar.name} className="grid grid-cols-[5rem_1fr_3rem] items-center gap-2">
            <span className={bar.name === "Copper" ? "font-semibold" : ""}>{bar.name}</span>
            <span
              className="h-2.5 rounded-r"
              style={{ width: `${(bar.value / max) * 100}%`, background: bar.name === "Copper" ? "#b4602f" : "#a3a9a8" }}
            />
            <Sourced source={source} className={`${MONO} text-[13px]`}>{bar.value.toFixed(decimals)}</Sourced>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AtomTab() {
  return (
    <Columns>
      <Section title="Inside the atom">
        <Row label="Protons"><SourcedValue id="protons" /></Row>
        <Row label="Electrons"><SourcedValue id="electrons" /></Row>
        <FactLine line={ATOM.neutrons} />
        <p className="pt-2"><strong className="font-semibold">Full configuration</strong></p>
        <p><SourcedValue id="configFull" /></p>
        <p><strong className="font-semibold">Short form</strong></p>
        <p><SourcedValue id="configShort" /></p>
        <FactLine line={ATOM.shorthand} />
      </Section>
      <div className="space-y-4">
        <Section title="Why copper is an exception">
          <div className="grid grid-cols-2 gap-2 text-[13px]">
            <p className="rounded-lg bg-neutral-200/70 px-3 py-2">
              <span className="block text-xs text-neutral-600">You might expect ✗</span>
              <s className={MONO}><Rich text={ATOM.expected} /></s>
            </p>
            <p className="rounded-lg bg-[#f3e0d4] px-3 py-2">
              <span className="block text-xs text-neutral-700">Real copper ✓</span>
              <span className={MONO}><Rich text={ATOM.actual} /></span>
            </p>
          </div>
          <Lines lines={ATOM.exception} />
        </Section>
        <Section title="Bonding"><Lines lines={ATOM.bonding} /></Section>
      </div>
    </Columns>
  );
}

function PropertiesTab() {
  return (
    <Columns>
      <div className="space-y-4">
        <Section title="Key numbers">
          <Row label="Melting point"><SourcedValue id="melting" /><SourcedValue id="meltingC" /></Row>
          <Row label="Boiling point"><SourcedValue id="boiling" /><SourcedValue id="boilingC" /></Row>
          <Row label="Density"><SourcedValue id="density" /></Row>
        </Section>
        <Section title="Why is copper reddish?"><Lines lines={PROPERTIES.color} /></Section>
      </div>
      <Section title="How well it conducts">
        <Bars {...CONDUCTIVITY.electrical} />
        <Bars {...CONDUCTIVITY.heat} />
        <FactLine line={PROPERTIES.conductivity} />
      </Section>
    </Columns>
  );
}

function ReactionsTab() {
  return (
    <Columns>
      <Section title="Air, water and acids">
        <Equations items={REACTIONS.air} />
        <FactLine line={REACTIONS.water} />
        <FactLine line={REACTIONS.weakAcids} />
        <Equations items={REACTIONS.acids} />
      </Section>
      <Section title="Why it turns green">
        <Equations items={REACTIONS.green} />
        <Lines lines={REACTIONS.patina} />
      </Section>
    </Columns>
  );
}

function IsotopesTab() {
  const isotopes: { name: string; abundance: ValueId; mass: ValueId; neutrons: ValueId; color: string }[] = [
    { name: "Copper-63", abundance: "abundance63", mass: "mass63", neutrons: "neutrons63", color: "#b4602f" },
    { name: "Copper-65", abundance: "abundance65", mass: "mass65", neutrons: "neutrons65", color: "#00819c" },
  ];
  return (
    <div className="space-y-4">
      <Section title="How common is each one?">
        <div className="flex gap-0.5">
          {isotopes.map((isotope) => (
            <div key={isotope.name} style={{ width: `${VALUES[isotope.abundance].value}%` }}>
              <div className="h-6 rounded" style={{ background: isotope.color }} />
              <p className="mt-1">
                <strong className="font-semibold">{isotope.name}</strong> <SourcedValue id={isotope.abundance} />
              </p>
            </div>
          ))}
        </div>
      </Section>
      <Columns>
        <Section title="Stable isotopes">
          {isotopes.map((isotope) => (
            <Row key={isotope.name} label={isotope.name}>
              <span><SourcedValue id={isotope.neutrons} /> neutrons</span>
              <SourcedValue id={isotope.mass} />
            </Row>
          ))}
          <Lines lines={ISOTOPES.lines} />
        </Section>
        <Section title="From isotopes to atomic mass">
          <FactLine line={ISOTOPES.average} />
          <div className={`${MONO} rounded-lg bg-[#f3e0d4] px-3 py-2 text-[13px]`}>
            {ISOTOPES.steps.map((step) => <p key={step}>{step}</p>)}
          </div>
          <FactLine line={ISOTOPES.noSingleAtom} />
        </Section>
      </Columns>
    </div>
  );
}

function RealWorldTab() {
  return (
    <Columns>
      <Section title="Where it's found"><Lines lines={REAL_WORLD.found} /></Section>
      <Section title="Main uses"><Lines lines={REAL_WORLD.uses} /></Section>
      <Section title="History"><Lines lines={REAL_WORLD.history} /></Section>
      <Section title="Safety"><Lines lines={REAL_WORLD.safety} /></Section>
    </Columns>
  );
}

function QuestionCard({ item, number }: { item: Question; number: number }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="rounded-lg border border-neutral-300 bg-white px-3 py-2">
      <div className="flex items-start justify-between gap-3">
        <p><span className={`${MONO} text-neutral-600`}>{number}.</span> <Rich text={item.question} /></p>
        <button
          type="button"
          aria-expanded={open}
          aria-label={`${open ? "Hide" : "Show"} answer to question ${number}`}
          onClick={() => setOpen(!open)}
          className="shrink-0 rounded-md bg-[#8a3f18] px-2 py-0.5 text-xs font-medium text-white hover:bg-[#6f3212] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a3f18]"
        >
          {open ? "Hide" : "Answer"}
        </button>
      </div>
      {/* The space is always there, so opening an answer never moves the page. */}
      <div className="min-h-5 text-[13px]">
        {open && (
          <Sourced source={item.source} note={item.note}><Rich text={item.answer} /></Sourced>
        )}
      </div>
    </li>
  );
}

function HomeworkTab() {
  return (
    <Columns>
      <Section title="5 common mistakes">
        <ol className="space-y-2">
          {MISTAKES.map((mistake) => (
            <li key={mistake.wrong}>
              <p className="text-neutral-600"><span aria-label="Wrong:">✗</span> <Rich text={mistake.wrong} /></p>
              <div className="flex gap-1">
                <span aria-label="Right:">✓</span>
                <Sourced source={mistake.source}><Rich text={mistake.right} /></Sourced>
              </div>
            </li>
          ))}
        </ol>
      </Section>
      <Section title="5 practice questions">
        <ol className="space-y-1.5">
          {QUESTIONS.map((item, i) => <QuestionCard key={item.question} item={item} number={i + 1} />)}
        </ol>
      </Section>
    </Columns>
  );
}

const TABS = [
  { id: "atom", label: "Atom", Panel: AtomTab },
  { id: "properties", label: "Properties", Panel: PropertiesTab },
  { id: "reactions", label: "Reactions", Panel: ReactionsTab },
  { id: "isotopes", label: "Isotopes", Panel: IsotopesTab },
  { id: "real-world", label: "Real world", Panel: RealWorldTab },
  { id: "homework", label: "Homework help", Panel: HomeworkTab },
];

const QUICK_FACTS: { label: string; id: ValueId }[] = [
  { label: "Symbol", id: "symbol" },
  { label: "Atomic number", id: "atomicNumber" },
  { label: "Atomic mass", id: "atomicMass" },
  { label: "State at room temp.", id: "state" },
  { label: "Group", id: "group" },
  { label: "Period", id: "period" },
  { label: "Block", id: "block" },
  { label: "Category", id: "category" },
];

export default function FactsPanel() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  function moveWithKeys(event: KeyboardEvent) {
    const next = {
      ArrowRight: (active + 1) % TABS.length,
      ArrowLeft: (active + TABS.length - 1) % TABS.length,
      Home: 0,
      End: TABS.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  }

  const { id, Panel } = TABS[active];
  return (
    <div className="flex min-h-0 flex-col gap-3 p-4 text-sm leading-snug lg:h-full lg:[@media(min-height:740px)]:text-[15px] lg:px-6 lg:py-4">
      <section aria-labelledby="quick-facts" className="rounded-xl border border-neutral-300 bg-white px-4 py-3">
        <h2 id="quick-facts" className={`${TITLE} mb-1.5 text-lg`}>Quick Facts</h2>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
          {QUICK_FACTS.map((fact) => (
            <div key={fact.id}>
              <dt className="text-xs text-neutral-600">{fact.label}</dt>
              <dd className="text-base font-medium"><SourcedValue id={fact.id} /></dd>
            </div>
          ))}
        </dl>
      </section>

      <div role="tablist" aria-label="Copper facts" onKeyDown={moveWithKeys} className="flex shrink-0 gap-1 overflow-x-auto border-b border-neutral-300">
        {TABS.map((tab, i) => (
          <button
            key={tab.id}
            ref={(element) => { tabs.current[i] = element; }}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={i === active}
            aria-controls={`panel-${tab.id}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={`${TITLE} shrink-0 whitespace-nowrap border-b-2 px-2.5 py-2 -outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#8a3f18] ${
              i === active ? "border-[#b4602f] text-[#8a3f18]" : "border-transparent text-neutral-600 hover:text-neutral-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div key={id} role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`} className="min-h-0 flex-1 lg:overflow-y-auto">
        <Panel />
      </div>
    </div>
  );
}

"use client";

import {
  ATOM, CLOUD, CONDUCTIVITY, CRYSTAL, ISOTOPES, NUCLEUS, PROPERTIES, REAL_WORLD, VALUES, type ValueId,
} from "../copperFacts";
import { Bars, BUTTON, FactLine, Lines, MONO, Row, Section } from "../FactParts";
import { Rich, SourcedValue } from "../SourcedValue";

const QUICK_FACTS: { label: string; id: ValueId }[] = [
  { label: "Symbol", id: "symbol" },
  { label: "Atomic number", id: "atomicNumber" },
  { label: "Atomic mass", id: "atomicMass" },
  { label: "At room temp.", id: "state" },
  { label: "Group", id: "group" },
  { label: "Period", id: "period" },
  { label: "Block", id: "block" },
  { label: "Category", id: "category" },
];

export function SampleFacts() {
  return (
    <>
      <dl aria-label="Quick facts" className="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-[1fr_1.1fr_1.2fr_1.7fr]">
        {QUICK_FACTS.map((fact) => (
          <div key={fact.id}>
            <dt className="text-xs text-[#cbbcb2]">{fact.label}</dt>
            <dd className="text-base whitespace-nowrap text-[#f6c9a4]"><SourcedValue id={fact.id} count /></dd>
          </div>
        ))}
      </dl>
      <div className="space-y-1.5">
        <Row label="Melting point"><SourcedValue id="melting" count /><SourcedValue id="meltingC" count /></Row>
        <Row label="Boiling point"><SourcedValue id="boiling" count /><SourcedValue id="boilingC" count /></Row>
        <Row label="Density"><SourcedValue id="density" count /></Row>
      </div>
      <Section title="Why is copper reddish?"><Lines lines={PROPERTIES.color} /></Section>
      <Section title="Main uses"><Lines lines={REAL_WORLD.uses} /></Section>
    </>
  );
}

export function CrystalFacts({ bent, setBent }: { bent: boolean; setBent: (bent: boolean) => void }) {
  return (
    <>
      <Section title="How the atoms are packed"><Lines lines={CRYSTAL.structure} /></Section>
      <Section title="Why it bends without breaking">
        <Lines lines={CRYSTAL.bending} />
        <button type="button" onClick={() => setBent(!bent)} className={`${BUTTON} mt-1`}>
          {bent ? "Slide the layers back" : "Bend it"}
        </button>
      </Section>
      <Section title="How well it conducts">
        <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          <Bars {...CONDUCTIVITY.electrical} />
          <Bars {...CONDUCTIVITY.heat} />
        </div>
        <FactLine line={PROPERTIES.conductivity} />
      </Section>
    </>
  );
}

export function AtomFacts({ onReplay }: { onReplay: () => void }) {
  return (
    <>
      <div className="space-y-1.5">
        <Row label="Protons"><SourcedValue id="protons" count /></Row>
        <Row label="Electrons"><SourcedValue id="electrons" count /></Row>
        <Row label="Full configuration"><SourcedValue id="configFull" /></Row>
        <Row label="Short form"><SourcedValue id="configShort" /></Row>
        <FactLine line={ATOM.shorthand} />
        <FactLine line={CLOUD.sizes} />
      </div>
      <Section title="Why copper is an exception">
        <p className="flex flex-wrap gap-x-6 gap-y-1">
          <span>You might expect <s className={`${MONO} text-[#cbbcb2]`}><Rich text={ATOM.expected} /></s></span>
          <span>Real copper <span className={`${MONO} text-[#73c7b5]`}><Rich text={ATOM.actual} /></span></span>
        </p>
        <Lines lines={ATOM.exception} />
        <button type="button" onClick={onReplay} className={`${BUTTON} mt-1`}>Fill the subshells again</button>
      </Section>
      <Section title="Bonding"><Lines lines={ATOM.bonding} /></Section>
    </>
  );
}

const ISOTOPE_ROWS: { name: string; heavy: boolean; abundance: ValueId; mass: ValueId; neutrons: ValueId; radius: ValueId; color: string }[] = [
  { name: "Copper-63", heavy: false, abundance: "abundance63", mass: "mass63", neutrons: "neutrons63", radius: "nucleus63", color: "#d98a5b" },
  { name: "Copper-65", heavy: true, abundance: "abundance65", mass: "mass65", neutrons: "neutrons65", radius: "nucleus65", color: "#73c7b5" },
];

export function NucleusFacts({ heavy, setHeavy }: { heavy: boolean; setHeavy: (heavy: boolean) => void }) {
  return (
    <>
      <div>
        <div className="flex gap-0.5">
          {ISOTOPE_ROWS.map((isotope) => (
            <div key={isotope.name} style={{ width: `${VALUES[isotope.abundance].value}%` }}>
              <div className="h-3 rounded-sm" style={{ background: isotope.color, opacity: heavy === isotope.heavy ? 1 : 0.45 }} />
              <button
                type="button"
                aria-pressed={heavy === isotope.heavy}
                onClick={() => setHeavy(isotope.heavy)}
                className={`${BUTTON} mt-2 mb-1 aria-pressed:border-[#f6c9a4] aria-pressed:bg-[#d98a5b]/25`}
              >
                {isotope.name}
              </button>
              <p className="text-xl text-[#f6c9a4]"><SourcedValue id={isotope.abundance} count /></p>
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-1.5">
        {ISOTOPE_ROWS.map((isotope) => (
          <Row key={isotope.name} label={isotope.name}>
            <span><SourcedValue id={isotope.neutrons} count /> neutrons</span>
            <SourcedValue id={isotope.mass} count />
            <span><SourcedValue id={isotope.radius} count /> radius</span>
          </Row>
        ))}
      </div>
      <Section title="Stable isotopes">
        <Lines lines={ISOTOPES.lines} />
        <FactLine line={NUCLEUS.size} />
      </Section>
      <Section title="From isotopes to atomic mass">
        <FactLine line={ISOTOPES.average} />
        <div className={`${MONO} border-l-2 border-[#d98a5b] pl-3 text-[0.93em]`}>
          {ISOTOPES.steps.map((step) => <p key={step}>{step}</p>)}
        </div>
        <FactLine line={ISOTOPES.noSingleAtom} />
      </Section>
    </>
  );
}

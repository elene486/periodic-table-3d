"use client";

import type { ReactNode } from "react";
import {
  ATOM, CLOUD, CONDUCTIVITY, CRYSTAL, DIAGRAMS, ISOTOPES, NUCLEUS, PROPERTIES, REAL_WORLD, VALUES, type ValueId,
} from "../copperFacts";
import { Bars, BUTTON, FactLine, Lines, MONO, More, Row, Section } from "../FactParts";
import AgeIt from "../AgeIt";
import MiniTable from "../MiniTable";
import { Rich, Sourced, SourcedValue } from "../SourcedValue";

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

export function SampleFacts({ age, setAge }: { age: number; setAge: (age: number) => void }) {
  return (
    <>
      <MiniTable />
      <dl aria-label="Quick facts" className="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-[0.8fr_1.35fr_1.2fr_1.7fr]">
        {QUICK_FACTS.map((fact) => (
          <div key={fact.id}>
            <dt className="text-xs text-[#cbbcb2]">{fact.label}</dt>
            <dd className="text-base whitespace-nowrap text-[#f6c9a4]"><SourcedValue id={fact.id} count /></dd>
          </div>
        ))}
      </dl>
      <div className="space-y-1.5">
        <Row label="Melting point"><SourcedValue id="melting" count /><SourcedValue id="meltingC" count /></Row>
        <Row label="Density"><SourcedValue id="density" count /></Row>
      </div>
      {/* On phones the slider is in the closed sheet, where the nugget stays in view. */}
      <div className="max-md:hidden"><AgeIt age={age} setAge={setAge} /></div>
      <More label="uses, boiling point, color">
        <Section title="Main uses"><Lines lines={REAL_WORLD.uses} /></Section>
        <Row label="Boiling point"><SourcedValue id="boiling" count /><SourcedValue id="boilingC" count /></Row>
        <Section title="Why is copper reddish?"><Lines lines={PROPERTIES.color} /></Section>
      </More>
    </>
  );
}

export function CrystalFacts({ bent, setBent }: { bent: boolean; setBent: (bent: boolean) => void }) {
  return (
    <>
      <Section title="How the atoms are packed"><Lines lines={CRYSTAL.structure} /></Section>
      <button type="button" onClick={() => setBent(!bent)} className={`${BUTTON} mr-2`}>
        {bent ? "Slide the layers back" : "Bend it"}
      </button>
      <More label="bending, conductivity">
      <Section title="Why it bends without breaking"><Lines lines={CRYSTAL.bending} /></Section>
      <Section title="How well it conducts">
        <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          <Bars {...CONDUCTIVITY.electrical} />
          <Bars {...CONDUCTIVITY.heat} />
        </div>
        <FactLine line={PROPERTIES.conductivity} />
      </Section>
      </More>
    </>
  );
}

export function AtomFacts({ onReplay }: { onReplay: () => void }) {
  return (
    <>
      <div className="space-y-1.5">
        <Row label="Full configuration"><SourcedValue id="configFull" /></Row>
        <Row label="Short form"><SourcedValue id="configShort" /></Row>
      </div>
      <Section title="Why copper is an exception">
        <p className="flex flex-wrap gap-x-6 gap-y-1">
          <span>You might expect <s className={`${MONO} text-[#cbbcb2]`}><Rich text={ATOM.expected} /></s></span>
          <span>Real copper <span className={`${MONO} text-[#73c7b5]`}><Rich text={ATOM.actual} /></span></span>
        </p>
        <Lines lines={ATOM.exception} />
        <button type="button" onClick={onReplay} className={`${BUTTON} mt-1`}>Play it again</button>
      </Section>
      <More label="bonding, sizes">
        <Section title="Bonding"><Lines lines={ATOM.bonding} /></Section>
        <Section title="Counts and sizes">
          <Row label="Protons"><SourcedValue id="protons" count /></Row>
          <Row label="Electrons"><SourcedValue id="electrons" count /></Row>
          <FactLine line={ATOM.shorthand} />
          <FactLine line={CLOUD.sizes} />
        </Section>
      </More>
      {/* Phones have no room for these beside the diagrams. */}
      <div className="lg:hidden">
        <More label="about the 2D diagrams">
          <div className="space-y-1.5"><Lines lines={Object.values(DIAGRAMS)} /></div>
        </More>
      </div>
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
      <Section title="Stable isotopes">
        <Lines lines={ISOTOPES.lines} />
      </Section>
      <More label="masses, sizes, average mass">
      <div className="space-y-1.5">
        {ISOTOPE_ROWS.map((isotope) => (
          <Row key={isotope.name} label={isotope.name}>
            <span><SourcedValue id={isotope.neutrons} count /> neutrons</span>
            <SourcedValue id={isotope.mass} count />
            <span><SourcedValue id={isotope.radius} count /> radius</span>
          </Row>
        ))}
      </div>
      <FactLine line={NUCLEUS.size} />
      <Section title="From isotopes to atomic mass">
        <FactLine line={ISOTOPES.average} />
        <div className={`${MONO} border-l-2 border-[#d98a5b] pl-3 text-[0.93em]`}>
          {ISOTOPES.steps.map((step) => <p key={step}>{step}</p>)}
        </div>
        <FactLine line={ISOTOPES.noSingleAtom} />
      </Section>
      </More>
    </>
  );
}

/** The 3 facts phones show while the sheet is closed. */
export const KEY_FACTS: ReactNode[] = [
  <>
    <Row label="Atomic number"><SourcedValue id="atomicNumber" /></Row>
    <Row label="Melting point"><SourcedValue id="meltingC" /></Row>
    <Row label="Density"><SourcedValue id="density" /></Row>
  </>,
  <>
    <Row label="Packing"><Sourced source={CRYSTAL.structure[0].source}>Face-centered cubic</Sourced></Row>
    <Row label="Each atom touches"><span><SourcedValue id="neighbors" /> others</span></Row>
    <Row label="Space filled"><SourcedValue id="spaceFilled" /></Row>
  </>,
  <>
    <Row label="Electrons"><SourcedValue id="electrons" /></Row>
    <Row label="Short configuration"><SourcedValue id="configShort" /></Row>
    <Row label="Outer electrons"><Sourced source={DIAGRAMS.lewis.source} note={DIAGRAMS.lewis.note} className={MONO}>1</Sourced></Row>
  </>,
  <>
    <Row label="Protons"><SourcedValue id="protons" /></Row>
    <Row label="Neutrons"><span><SourcedValue id="neutrons63" /> or <SourcedValue id="neutrons65" /></span></Row>
    <Row label="Copper-63"><span><SourcedValue id="abundance63" /> of atoms</span></Row>
  </>,
].map((facts, i) => <div key={i} className="space-y-1.5">{facts}</div>);

"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import AgeIt, { stageOf } from "../AgeIt";
import { SOURCES, VALUES } from "../copperFacts";
import { BUTTON, MONO, TITLE } from "../FactParts";
import MoreCopper, { CHAPTERS } from "../MoreCopper";
import { Rich } from "../SourcedValue";
import CopyLink from "./CopyLink";
import { AtomFacts, CrystalFacts, KEY_FACTS, NucleusFacts, SampleFacts } from "./LevelFacts";
import OrbitalShapes from "./OrbitalShapes";
import Sheet from "./Sheet";
import StageBoundary from "./StageBoundary";
import { PHONE, useJourneyScroll } from "./useJourneyScroll";
import { useTurning } from "./useTurning";
import { createView, LEVELS } from "./view";

// The 3D code needs the browser's graphics card, so it never runs on the server.
const Stage = dynamic(() => import("./Stage"), { ssr: false });
const Pictures = dynamic(() => import("./Pictures"), { ssr: false });
const AtomDiagrams = dynamic(() => import("./AtomDiagrams"), { ssr: false });

function useMedia(query: string) {
  return useSyncExternalStore(
    useCallback((onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    }, [query]),
    () => window.matchMedia(query).matches,
    () => false,
  );
}

const HEADINGS = ["A piece of copper", "Rows of atoms", "One copper atom", "The nucleus"];

const DESCRIPTIONS = [
  "3D model: a lumpy, rounded copper nugget, wider than it is tall. It is shiny orange-brown metal with darker tarnish in the creases and small pits across its surface.",
  "3D model: copper atoms drawn as balls packed tightly in flat layers. One cube-shaped unit cell glows, with a green outline. It has an atom on each corner and one in the middle of each face.",
  "3D model: a round glowing cloud of dots, thick in the center and thin at the edge. Dots show where electrons are likely to be. The subshells light up one by one, then one electron moves from 4s to 3d.",
  "3D model: a tight ball of 29 orange protons and 34 gray neutrons. Choosing copper-65 adds 2 neutrons, shown in green.",
];

const HONEST_LABELS: ReactNode[] = [
  <>
    Simulated look, based on photos of a real copper nugget. Photo credit:{" "}
    <a href={SOURCES.nuggetPhotos.url} target="_blank" rel="noreferrer" className="whitespace-nowrap underline underline-offset-2">
      {SOURCES.nuggetPhotos.name}
    </a>
    . Size is estimated.
  </>,
  "Atoms aren't hard balls, and the colors are not real.",
  <>
    Probability cloud, not a path. Simplified model, colors not real.{" "}
    <a href={SOURCES.nuclearCharge.url} target="_blank" rel="noreferrer" className="whitespace-nowrap underline underline-offset-2">
      Data: WebElements
    </a>
  </>,
  "Simplified model. These aren't hard balls, and the colors are not real.",
];

function Message({ children }: { children: ReactNode }) {
  return (
    <p className="pointer-events-none absolute inset-y-0 left-0 flex w-full items-center justify-center text-[#cbbcb2] lg:w-[60%]">
      {children}
    </p>
  );
}

/** Says honestly that these are pictures, and how to get the 3D back. */
function PicturesNote({ onRetry }: { onRetry: () => void }) {
  return (
    <p className="absolute inset-x-4 bottom-[6.75rem] z-10 rounded-lg max-md:bottom-[calc(var(--closed,12rem)+62px)] bg-[#17110f]/85 px-3 py-1.5 text-xs leading-snug text-[#cbbcb2] lg:inset-x-auto lg:top-4 lg:bottom-auto lg:left-60 lg:w-[21vw]">
      Your browser turned 3D off, so these are pictures.{" "}
      <span className="max-lg:hidden">You can still turn them. To get 3D back, quit your browser and open it again. </span>
      <button type="button" onClick={onRetry} className="font-medium text-[#f6c9a4] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-[#f6c9a4]">
        Try 3D again
      </button>
    </p>
  );
}

/** Asks the browser for a tiny test canvas, to see if 3D is possible again. */
function canDraw() {
  const gl = document.createElement("canvas").getContext("webgl2");
  if (!gl || gl.isContextLost()) return false;
  gl.getExtension("WEBGL_lose_context")?.loseContext(); // hand it back at once
  return true;
}

const SUBSHELLS = VALUES.configFull.value.split(" ");

/** The configuration, typed out as the cloud fills. Step 8 is the 4s electron moving to 3d. */
function TypedConfiguration({ step }: { step: number }) {
  const moved = step > SUBSHELLS.length;
  const parts = SUBSHELLS.map((part) => {
    if (moved || !/3d|4s/.test(part)) return part;
    return part.startsWith("3d") ? "3d^{9}" : "4s^{2}";
  });
  return (
    <p aria-hidden className={`${MONO} flex gap-[0.45em] whitespace-nowrap text-[clamp(0.95rem,1.9vw,1.75rem)] max-md:text-[min(0.95rem,4.8vw)]`}>
      {parts.map((part, i) => (
        <span
          key={i}
          className="transition-[opacity,color] duration-300"
          style={{ opacity: step > i ? 1 : 0, color: moved && i > 4 ? "#73c7b5" : step === i + 1 ? "#f6c9a4" : "#d98a5b" }}
        >
          <Rich text={part} />
        </span>
      ))}
    </p>
  );
}

/** A sheet of facts. On laptops it stays beside the 3D while you scroll. */
function Panel({ away, children }: { away: boolean; children: ReactNode }) {
  return (
    <div className="lg:min-h-[170dvh]">
      <div className="lg:sticky lg:top-0 lg:flex lg:min-h-dvh lg:items-center lg:justify-end lg:py-4 lg:pr-8">
        <div
          data-away={away}
          className="journey-panel pointer-events-auto space-y-4 border-t border-[#f3ebe5]/12 bg-[#211815] px-4 pt-5 pb-14 text-[15px] leading-snug max-md:border-0 max-md:bg-transparent max-md:pt-1 max-md:pb-6 max-md:text-[0.9375rem] lg:w-[39vw] lg:max-w-[36rem] lg:rounded-2xl lg:border lg:bg-[#2a1f1b]/70 lg:p-6 lg:text-sm lg:backdrop-blur-xl lg:[@media(max-height:719px)]:space-y-2 lg:[@media(max-height:719px)]:px-5 lg:[@media(max-height:719px)]:py-3 lg:[@media(min-height:800px)]:text-[15px] lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto lg:[scrollbar-width:thin]"
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export default function Journey() {
  const [view] = useState(createView);
  const journey = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const barLabel = useRef<HTMLSpanElement>(null);

  const wide = useMedia("(min-width: 1024px)");
  const phone = useMedia(PHONE);
  const layout = phone ? "phone" : wide ? "wide" : "tablet";
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  // Panels are plain visible text until the page is running.
  const started = useMedia("all");
  const [ready, setReady] = useState<readonly boolean[]>([false, false, false, false]);
  // The graphics card can drop our 3D at any time. We then start it afresh.
  const [attempt, setAttempt] = useState(0);
  const [lost, setLost] = useState(false);
  const [bent, setBent] = useState(false);
  const [heavy, setHeavy] = useState(false);
  const [play, setPlay] = useState(0);
  const [step, setStep] = useState(0);
  const [flat, setFlat] = useState(false);
  const [age, setAge] = useState(0);
  // Phones only: the sheet, what is in it, and the small print behind (i).
  const [open, setOpen] = useState(false);
  const [aging, setAging] = useState(false);
  const [chapter, setChapter] = useState<string | null>(null);
  const [info, setInfo] = useState(false);

  useEffect(() => view.setReduced(reduced), [view, reduced]);
  const { active, near, goTo } = useJourneyScroll(view, journey, stage, phone);

  const visit = useCallback((level: number) => {
    setChapter(null);
    setInfo(false);
    goTo(level);
  }, [goTo]);
  const flick = useCallback((step: 1 | -1) => {
    const to = active + step;
    if (LEVELS[to]) visit(to);
  }, [active, visit]);
  useTurning(view, stage, phone ? flick : undefined);

  useEffect(() => view.setAge(age), [view, age]);

  // Leave room for the top bar, and for the row of buttons above the sheet.
  const onHeight = useCallback((closed: number) => view.setCovered(56, closed + 60), [view]);
  const openSheet = useCallback((to: boolean) => {
    setOpen(to);
    setInfo(false);
    // The closed sheet always belongs to the level.
    if (!to) setChapter(null);
  }, []);

  // Links such as #flame go to a section below the journey. Phones have it in the sheet.
  useEffect(() => {
    if (!phone) return;
    const follow = () => {
      const id = window.location.hash.slice(1);
      if (!CHAPTERS.some((item) => item.id === id)) return;
      setChapter(id);
      setOpen(true);
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [phone]);

  useEffect(() => view.resetTurn(), [view, active]);

  const onReady = useCallback(
    (level: number) => setReady((before) => before.map((was, i) => was || i === level)),
    [],
  );

  // Runs on every frame, so it writes to the page directly.
  const drawn = useRef("");
  const drawScale = useCallback(({ label, pixels }: { label: string; pixels: number }) => {
    const next = `${label} ${pixels.toFixed(1)}`;
    if (next === drawn.current || !barLabel.current || !bar.current) return;
    drawn.current = next;
    barLabel.current.textContent = label;
    bar.current.style.width = `${pixels.toFixed(1)}px`;
  }, []);

  const losses = useRef<number[]>([]);
  const onLost = useCallback(() => {
    losses.current.push(performance.now());
    setLost(true);
  }, []);
  const restart = useCallback(() => {
    setLost(false);
    setReady([false, false, false, false]);
    setAttempt((before) => before + 1);
  }, []);

  // Bring lost 3D back by itself. Browsers don't always say when 3D is possible
  // again, so keep asking. If it was just lost several times in a row, wait
  // longer, so we don't push the graphics card over again.
  useEffect(() => {
    if (!lost) return;
    const recent = losses.current.filter((time) => performance.now() - time < 120_000).length;
    let wait = recent > 2 ? 15_000 : 1000;
    let timer = setTimeout(function check() {
      if (!document.hidden) {
        if (canDraw()) return restart();
        wait = Math.min(wait * 1.5, 20_000);
      }
      timer = setTimeout(check, wait);
    }, wait);
    return () => clearTimeout(timer);
  }, [lost, restart]);

  const away = (i: number) => started && !phone && (wide ? i !== active : i > active && !near[i]);
  const diagrams = flat && active === 2;
  const facts = [
    <SampleFacts key="sample" age={age} setAge={setAge} />,
    <CrystalFacts key="crystal" bent={bent} setBent={setBent} />,
    <AtomFacts key="atom" onReplay={() => setPlay(play + 1)} />,
    <NucleusFacts key="nucleus" heavy={heavy} setHeavy={setHeavy} />,
  ];

  const reading = CHAPTERS.find((item) => item.id === chapter);

  return (
    <>
    <div ref={journey} className="relative">
      <div
        ref={stage}
        className="sticky top-0 z-10 h-[52svh] cursor-grab touch-pan-y overflow-hidden bg-[#17110f] bg-[radial-gradient(circle_at_50%_48%,#4a3127,#17110f_70%)] select-none active:cursor-grabbing max-md:fixed max-md:inset-0 max-md:h-auto max-md:touch-none lg:z-0 lg:-mb-[100dvh] lg:h-dvh lg:bg-[radial-gradient(circle_at_30%_48%,#4a3127,#17110f_52%)]"
      >
        <div
          role="img"
          aria-hidden={diagrams}
          aria-label={DESCRIPTIONS[active]}
          className={`absolute inset-x-0 top-2 bottom-[6.5rem] transition-opacity max-md:inset-0 duration-500 lg:inset-0 ${diagrams ? "opacity-0" : ""}`}
        >
          {lost ? (
            <Pictures view={view} layout={layout} level={active} stage={stageOf(age)} onScale={drawScale} />
          ) : (
            <StageBoundary key={attempt} onFailed={onLost}>
              <Stage
                view={view} layout={layout} near={near} bent={bent} play={play} heavy={heavy}
                onScale={drawScale} onReady={onReady} onStep={setStep}
                onLost={onLost}
              />
            </StageBoundary>
          )}
          {!lost && !ready[active] && <Message>Loading 3D…</Message>}
        </div>
        {/* Without motion, each level fades in from the background instead. */}
        {reduced ? (
          <div key={active} aria-hidden className="journey-fade pointer-events-none absolute inset-0 bg-[#17110f]" />
        ) : (
          <div aria-hidden className="journey-veil pointer-events-none absolute inset-0" />
        )}

        {lost && !diagrams && <PicturesNote onRetry={restart} />}

        {/* Phones have room for the arrow only, beside the title. */}
        <Link
          href="/"
          className="absolute top-2 left-3 z-10 flex size-9 items-center max-md:top-[6px] max-md:left-[10px] max-md:size-[44px] max-md:text-[18px] justify-center gap-2 rounded-full border border-[#d98a5b]/60 bg-[#17110f]/80 text-sm font-medium text-[#f6c9a4] hover:bg-[#d98a5b]/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6c9a4] lg:top-4 lg:left-8 lg:h-8 lg:w-auto lg:px-3.5"
        >
          <span aria-hidden>←</span>
          <span className="sr-only lg:not-sr-only">Periodic table</span>
        </Link>
        <h1 className={`${TITLE} pointer-events-none absolute top-2.5 left-15 text-2xl tracking-tight max-md:top-[10px] max-md:left-[64px] max-md:text-[min(1.5rem,8vw)] lg:top-14 lg:left-8 lg:text-5xl`}>
          Copper
        </h1>

        <div className={`pointer-events-none absolute top-11 left-4 max-md:top-[56px] transition-opacity duration-500 lg:top-28 lg:left-8 ${active === 2 && !flat ? "opacity-100" : "opacity-0"}`}>
          <TypedConfiguration step={lost ? SUBSHELLS.length + 1 : step} />
        </div>

        {active === 2 && (
          <div role="group" aria-label="How to show the atom" className={`journey-controls absolute left-4 z-10 flex rounded-full border border-[#d98a5b]/60 bg-[#17110f]/80 p-0.5 text-xs lg:top-8 lg:right-[43vw] lg:left-auto lg:text-sm ${flat ? "top-11 max-md:top-[56px]" : "top-[4.75rem] max-md:top-[calc(56px+min(1.75rem,9vw))]"}`}>
            {["3D cloud", "2D diagrams"].map((name, i) => (
              <button
                key={name}
                type="button"
                aria-pressed={flat === (i === 1)}
                onClick={() => setFlat(i === 1)}
                className="rounded-full px-3 py-1.5 font-medium text-[#f6c9a4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6c9a4] aria-pressed:bg-[#d98a5b] aria-pressed:text-[#17110f]"
              >
                {name}
              </button>
            ))}
          </div>
        )}
        {diagrams && (
          <div className="journey-controls absolute inset-x-4 top-[5.5rem] bottom-3 max-md:top-[calc(60px+min(2.5rem,11.5vw))] max-md:bottom-[calc(var(--closed,12rem)+60px)] lg:top-28 lg:right-[43vw] lg:bottom-8 lg:left-36">
            <AtomDiagrams replay={play} />
          </div>
        )}

        <nav aria-label="Levels" className="absolute top-4 right-4 max-md:top-[22px] max-md:right-[16px] max-md:z-10 lg:top-1/2 lg:right-auto lg:left-8 lg:-translate-y-1/2">
          <ol className="relative flex gap-5 max-md:gap-[28px] lg:flex-col lg:gap-9">
            <li aria-hidden className="absolute top-1/2 right-1.5 left-1.5 h-px bg-[#f3ebe5]/25 lg:top-3 lg:right-auto lg:bottom-3 lg:left-[5.5px] lg:h-auto lg:w-px">
              <span className="journey-rail block size-full origin-top-left bg-[#d98a5b]" />
            </li>
            {LEVELS.map((level, i) => (
              <li key={level.id} className="relative">
                <button
                  type="button"
                  aria-current={i === active ? "step" : undefined}
                  onClick={() => visit(i)}
                  className="group flex items-center gap-1.5 rounded-full text-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f6c9a4]"
                >
                  <span className="relative size-3 max-md:size-[12px] rounded-full border border-[#d98a5b] bg-[#17110f] transition-colors duration-300 before:absolute before:-inset-3 max-md:before:-inset-x-[14px] max-md:before:-inset-y-[16px] group-aria-[current=step]:bg-[#f6c9a4] lg:before:hidden" />
                  <span className="sr-only text-[#cbbcb2] group-hover:text-[#f3ebe5] group-aria-[current=step]:text-[#f3ebe5] lg:not-sr-only lg:rounded-full lg:bg-[#17110f]/80 lg:px-2.5 lg:py-1">
                    {level.name}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div className={`absolute inset-x-4 bottom-2 h-24 text-xs leading-snug text-[#cbbcb2] max-md:bottom-[calc(var(--closed,12rem)+8px)] max-md:flex max-md:h-[44px] max-md:items-center lg:right-auto lg:flex lg:h-auto lg:items-end lg:justify-between lg:gap-4 lg:bottom-6 lg:left-8 lg:w-[50vw] ${diagrams ? "md:invisible" : ""}`}>
          {/* Phones show this small print after tapping (i). */}
          <div id="journey-notes" className={`max-w-md max-md:absolute max-md:right-0 max-md:bottom-full max-md:z-10 max-md:mb-2 max-md:max-h-[45dvh] max-md:w-full max-md:overflow-y-auto max-md:rounded-xl max-md:border max-md:border-[#f3ebe5]/20 max-md:bg-[#211815] max-md:p-4 max-md:text-sm ${info ? "" : "max-md:hidden"}`}>
            <p className={`${MONO} mb-1 flex h-9 items-center gap-2 text-sm text-[#f3ebe5] lg:h-auto ${diagrams ? "invisible" : ""}`}>
              <span ref={bar} className="block h-2 w-24 border-x border-b border-[#f3ebe5]" />
              <span ref={barLabel} />
            </p>
            <p>{HONEST_LABELS[active]}</p>
            <p>Levels are not drawn to the same scale.</p>
            <p className="mt-2 md:hidden">Flick left or right to change level. Drag slowly to turn. Pinch to zoom.</p>
          </div>
          {active === 0 && (
            <button type="button" aria-pressed={aging} onClick={() => setAging(!aging)} className={`${BUTTON} h-[44px] px-[14px] text-[min(0.875rem,4.4vw)] whitespace-nowrap bg-[#17110f]/80 aria-pressed:bg-[#d98a5b] aria-pressed:text-[#17110f] md:hidden`}>
              Age it
            </button>
          )}
          <div className="absolute top-0 right-0 flex shrink-0 gap-2 max-md:gap-[6px] max-md:relative max-md:ml-auto lg:static">
            <CopyLink level={active} />
            {([["Zoom out", "−", 1 / 1.25], ["Zoom in", "+", 1.25]] as const).map(([label, sign, factor]) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                onClick={() => view.zoomBy(factor)}
                className={`${MONO} size-9 rounded-full border border-[#f3ebe5]/30 bg-[#17110f]/50 text-lg text-[#f3ebe5] hover:border-[#f6c9a4] focus-visible:outline-2 focus-visible:outline-[#f6c9a4] max-md:size-[44px] max-md:text-[18px] ${diagrams ? "max-md:hidden" : ""}`}
              >
                {sign}
              </button>
            ))}
            <button
              type="button"
              aria-label="About this picture"
              aria-expanded={info}
              aria-controls="journey-notes"
              onClick={() => setInfo(!info)}
              className="size-[44px] rounded-full border border-[#f3ebe5]/30 bg-[#17110f]/70 font-serif text-[18px] text-[#f3ebe5] italic focus-visible:outline-2 focus-visible:outline-[#f6c9a4] aria-expanded:border-[#f6c9a4] md:hidden"
            >
              i
            </button>
          </div>
        </div>
      </div>

      <Sheet
        root={journey}
        phone={phone}
        open={open}
        setOpen={openSheet}
        title={reading?.title ?? LEVELS[active].name}
        subtitle={reading ? "" : HEADINGS[active]}
        top={reading ? null : active === 0 && aging ? <AgeIt age={age} setAge={setAge} /> : KEY_FACTS[active]}
        onHeight={onHeight}
      >
      {LEVELS.map((level, i) => (
        <section
          key={level.id}
          id={level.id}
          data-level
          aria-labelledby={`${level.id}-title`}
          className={`pointer-events-none relative ${i === active && !reading ? "" : "max-md:hidden"}`}
        >
          <Panel away={away(i)}>
            <h2 id={`${level.id}-title`} className={`${TITLE} text-2xl tracking-tight max-md:sr-only lg:text-3xl`}>{HEADINGS[i]}</h2>
            {facts[i]}
          </Panel>
          {i === 2 && (
            <Panel away={away(i)}>
              <h3 className={`${TITLE} text-2xl tracking-tight lg:text-3xl`}>Orbital shapes</h3>
              <OrbitalShapes still={reduced} />
            </Panel>
          )}
        </section>
      ))}
      {phone && (
        <div className="px-4 pb-10 text-[0.9375rem] leading-normal">
          {reading ? (
            <>
              <button type="button" onClick={() => setChapter(null)} className={`${BUTTON} mb-5`}>
                <span aria-hidden>← </span>Back to {LEVELS[active].name}
              </button>
              <div className={reading.columns}>{reading.content}</div>
            </>
          ) : (
            <nav aria-label="More about copper" className="border-t border-[#f3ebe5]/12 pt-4">
              <p className={`${TITLE} mb-1 text-[1.05rem] text-[#f6c9a4]`}>More about copper</p>
              <ul>
                {CHAPTERS.map((item) => (
                  <li key={item.id} className="border-b border-[#f3ebe5]/12">
                    <button type="button" onClick={() => setChapter(item.id)} className="flex min-h-12 w-full items-center justify-between text-left focus-visible:outline-2 focus-visible:outline-[#f6c9a4]">
                      {item.title}
                      <span aria-hidden className="text-[#f6c9a4]">→</span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      )}
      </Sheet>
    </div>
    {!phone && <MoreCopper />}
    </>
  );
}

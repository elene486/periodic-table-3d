"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { levelInAddress, putLevelInAddress } from "./address";
import { LEVELS, type View } from "./view";

const LAST = LEVELS.length - 1;

/** Matches Tailwind's max-md, used for the phone layout. */
export const PHONE = "(width < 48rem)";

type Box = RefObject<HTMLDivElement | null>;

/** For each level, the scroll positions where it is fully in view. */
function measure(journey: Box, stage: Box) {
  const wide = window.matchMedia("(min-width: 1024px)").matches;
  const covered = wide ? 0 : (stage.current?.offsetHeight ?? 0);
  return [...journey.current!.querySelectorAll<HTMLElement>("[data-level]")].map((section) => {
    const { top, height } = section.getBoundingClientRect();
    const start = Math.max(0, top + window.scrollY - covered);
    return { start, end: Math.max(start, start + height - (window.innerHeight - covered)) };
  });
}

/** For the level dots and the glow between levels. Set only on those: on the whole
 *  journey, every fact would have to be restyled on each frame. */
function showDepth(journey: Box, depth: number) {
  for (const element of journey.current?.querySelectorAll<HTMLElement>(".journey-rail, .journey-veil") ?? [])
    element.style.setProperty("--depth", String(depth));
}

/** Where to stop inside a level. On laptops, slightly in, so a small nudge doesn't leave it. */
function insideOf(start: number, end: number, stage: Box) {
  return start + (stage.current!.offsetHeight >= window.innerHeight ? Math.min(60, (end - start) / 4) : 1);
}

/**
 * Turns page scrolling into a depth from 0 (sample) to 3 (nucleus), and back.
 * On phones the page doesn't scroll, and goTo() moves between levels directly.
 */
export function useJourneyScroll(view: View, journey: Box, stage: Box, phone: boolean) {
  const [active, setActive] = useState(0);
  // Levels load once you are on your way to them.
  const [near, setNear] = useState<readonly boolean[]>([false, false, false, false]);
  const flight = useRef(0);
  /** True once people scroll down past the last level. */
  const [below, setBelow] = useState(false);
  /** Goes up each time the page is opened. Opening it doesn't change the address, only moving does. */
  const [arrivals, setArrivals] = useState(0);

  /** Phones only. */
  const arrive = useCallback((level: number) => {
    setActive(level);
    setNear((before) => before.map((seen, i) => seen || i === level));
  }, []);
  useEffect(() => {
    if (!phone) return;
    const stop = view.watchDepth((depth) => showDepth(journey, depth));
    function begin() {
      const level = levelInAddress() ?? 0;
      view.jumpTo(level);
      arrive(level);
      setArrivals((before) => before + 1);
    }
    begin();
    return stop;
  }, [phone, view, journey, arrive]);
  // Get the next level ready while people read this one.
  useEffect(() => {
    if (!phone) return;
    const timer = setTimeout(() => setNear((before) => before.map((seen, i) => seen || Math.abs(i - active) === 1)), 1500);
    return () => clearTimeout(timer);
  }, [phone, active]);

  // Keep the address in step with the level.
  const last = useRef({ place: "", arrivals: 0 });
  useEffect(() => {
    const place = below ? "below" : String(active);
    const moved = place !== last.current.place && arrivals > 0 && arrivals === last.current.arrivals;
    last.current = { place, arrivals };
    if (moved && journey.current) putLevelInAddress(below ? null : active);
  }, [active, below, arrivals, journey]);

  useEffect(() => {
    if (window.matchMedia(PHONE).matches) return;
    function update() {
      // Going to another page scrolls once more after this one is gone.
      if (!journey.current) return;
      const stops = measure(journey, stage);
      const y = window.scrollY;
      let depth = 0;
      for (let i = 0; i <= LAST; i++) {
        if (y < stops[i].start) break;
        const next = stops[i + 1];
        depth = next && y > stops[i].end ? i + (y - stops[i].end) / (next.start - stops[i].end) : i;
      }
      depth = Math.min(LAST, depth);
      view.setDepth(depth);
      showDepth(journey, depth);
      setActive(Math.round(depth));
      setBelow(journey.current.getBoundingClientRect().bottom < window.innerHeight * 0.4);
      setNear((before) => {
        const after = before.map((seen, i) => seen || (depth > i - 0.95 && depth < i + 1));
        return after.some((seen, i) => seen !== before[i]) ? after : before;
      });
    }
    function begin() {
      // Links to a level open right there, without flying through the others.
      const level = window.location.hash ? null : levelInAddress();
      if (level !== null) {
        const { start, end } = measure(journey, stage)[level];
        const y = window.scrollY;
        if (y < start || y > end || level === 0) window.scrollTo({ top: level === 0 ? 0 : insideOf(start, end, stage), behavior: "instant" });
        view.jumpTo(level);
      }
      update();
      setArrivals((before) => before + 1);
    }
    begin();
    window.addEventListener("scroll", update, { passive: true });
    const resize = new ResizeObserver(update);
    resize.observe(journey.current!);
    return () => {
      window.removeEventListener("scroll", update);
      resize.disconnect();
    };
  }, [view, journey, stage, phone]);

  const scrollTo = useCallback((to: number) => {
    cancelAnimationFrame(flight.current);
    const from = window.scrollY;
    if (view.isReduced()) return window.scrollTo(0, to);
    // Longer trips take a little longer, but never drag on.
    const duration = Math.min(2600, 900 + Math.abs(to - from) * 0.35);
    const began = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, now - began) / duration);
      const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      window.scrollTo(0, from + (to - from) * eased);
      if (t < 1) flight.current = requestAnimationFrame(tick);
    };
    flight.current = requestAnimationFrame(tick);
  }, [view]);

  const goTo = useCallback((level: number) => {
    if (phone) {
      view.setDepth(level);
      if (view.isReduced()) showDepth(journey, level);
      return arrive(level);
    }
    const { start, end } = measure(journey, stage)[level];
    scrollTo(level === 0 ? 0 : insideOf(start, end, stage));
  }, [phone, view, journey, stage, scrollTo, arrive]);

  // The viewer's own scrolling always wins over a flight.
  useEffect(() => {
    const stop = () => cancelAnimationFrame(flight.current);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    return () => {
      stop();
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
    };
  }, []);

  // Arrow keys: up and down change level, left and right turn the 3D.
  const goal = useRef<number | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function onKey(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.defaultPrevented) return;
      if ((event.target as Element).closest?.("input")) return;
      if (phone && /Up|Down/.test(event.key)) return; // these scroll the sheet
      const bottom = phone ? window.innerHeight : journey.current!.getBoundingClientRect().bottom;
      // Leave the keys alone while reading the sections below. Pressing up at
      // their very top goes back to the nucleus.
      const justBelow = event.key === "ArrowUp" && bottom > -8;
      if (bottom < window.innerHeight * 0.4 && !justBelow) return;
      const here = goal.current ?? Math.round(view.target());
      const travel = (level: number) => {
        // Remember where we're headed, so quick presses add up.
        goal.current = level;
        clearTimeout(timer);
        timer = setTimeout(() => (goal.current = null), 1200);
        goTo(level);
      };
      if (event.key === "ArrowDown") {
        if (here < LAST) travel(here + 1);
        else {
          goal.current = null;
          scrollTo(bottom + window.scrollY);
        }
      } else if (event.key === "ArrowUp") {
        if (bottom < window.innerHeight - 4) travel(LAST);
        else travel(Math.max(0, here - 1));
      } else if (event.key === "ArrowLeft") view.turn(-Math.PI / 12, 0);
      else if (event.key === "ArrowRight") view.turn(Math.PI / 12, 0);
      else if (event.key === "+" || event.key === "=") view.zoomBy(1.2);
      else if (event.key === "-") view.zoomBy(1 / 1.2);
      else return;
      event.preventDefault();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [view, journey, phone, goTo, scrollTo]);

  return { active, near, goTo };
}

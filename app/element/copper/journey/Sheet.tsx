"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode, type RefObject } from "react";
import { MONO, TITLE } from "../FactParts";

/** Moving less than this is a tap. Faster than this (pixels per ms) is a throw. */
const TAP = 6;
const THROW = 0.35;

/**
 * The bottom sheet on phones. On bigger screens all of this disappears
 * (display: contents) and only the facts inside remain.
 */
export default function Sheet({ root, phone, open, setOpen, title, subtitle, top, onHeight, children }: {
  /** Gets --closed: how much of the sheet shows while it is closed. */
  root: RefObject<HTMLDivElement | null>;
  phone: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  title: string;
  subtitle: string;
  /** What shows while the sheet is closed, under the title. Null keeps the last height. */
  top: ReactNode;
  onHeight: (pixels: number) => void;
  children: ReactNode;
}) {
  const sheet = useRef<HTMLDivElement>(null);
  const grip = useRef<HTMLButtonElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; from: number; time: number; lastY: number; speed: number; moved: boolean } | null>(null);
  const dragged = useRef(false);

  // The closed sheet is as tall as its title and 3 facts, also with large text,
  // but never more than half the screen. Then its facts scroll.
  const hasTop = top !== null;
  useEffect(() => {
    if (!phone || !hasTop) return;
    const measure = () => {
      const wanted = grip.current!.offsetHeight + head.current!.offsetHeight;
      const closed = Math.min(wanted, window.innerHeight / 2);
      sheet.current!.dataset.crowded = String(wanted > closed + 1);
      root.current!.style.setProperty("--closed", `${closed}px`);
      root.current!.style.setProperty("--grip", `${grip.current!.offsetHeight}px`);
      onHeight(closed);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(grip.current!);
    observer.observe(head.current!);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [phone, hasTop, root, onHeight]);

  // Start each new page of facts at its top, and closed sheets always.
  useEffect(() => {
    scroller.current!.scrollTop = 0;
  }, [title, open]);

  useEffect(() => {
    if (!phone || !open) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && !event.defaultPrevented && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [phone, open, setOpen]);

  function down(event: PointerEvent) {
    dragged.current = false;
    const target = event.target as Element;
    if (!phone || !event.isPrimary || target.closest("input")) return;
    // Anywhere on a closed sheet, but only the handle on an open or crowded one.
    if ((open || sheet.current!.dataset.crowded === "true") && !grip.current!.contains(target)) return;
    const { top } = sheet.current!.getBoundingClientRect();
    drag.current = { y: event.clientY, from: top, time: event.timeStamp, lastY: event.clientY, speed: 0, moved: false };
  }

  function move(event: PointerEvent) {
    const d = drag.current;
    if (!d) return;
    if (!d.moved) {
      if (Math.abs(event.clientY - d.y) < TAP) return;
      d.moved = true;
      sheet.current!.setPointerCapture(event.pointerId);
      sheet.current!.style.transition = "none";
    }
    const passed = Math.max(1, event.timeStamp - d.time);
    d.speed = 0.6 * ((event.clientY - d.lastY) / passed) + 0.4 * d.speed;
    d.time = event.timeStamp;
    d.lastY = event.clientY;
    const full = sheet.current!.offsetHeight;
    const highest = window.innerHeight - full;
    const lowest = window.innerHeight - parseFloat(root.current!.style.getPropertyValue("--closed"));
    const at = Math.min(lowest, Math.max(highest, d.from + event.clientY - d.y));
    sheet.current!.style.transform = `translateY(${at - highest}px)`;
  }

  function up(event: PointerEvent) {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    dragged.current = true;
    const { top, height } = sheet.current!.getBoundingClientRect();
    const closed = parseFloat(root.current!.style.getPropertyValue("--closed"));
    const paused = event.timeStamp - d.time > 100;
    const halfway = top < window.innerHeight - (height + closed) / 2;
    sheet.current!.style.transition = sheet.current!.style.transform = "";
    setOpen(!paused && Math.abs(d.speed) > THROW ? d.speed < 0 : halfway);
  }

  return (
    <div
      ref={sheet}
      data-open={open}
      className="journey-sheet md:contents"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      // Letting go after a drag must not also press what is under the finger.
      onClickCapture={(event) => {
        if (!dragged.current) return;
        dragged.current = false;
        event.stopPropagation();
        event.preventDefault();
      }}
    >
      <button
        ref={grip}
        type="button"
        aria-expanded={open}
        aria-controls="journey-facts"
        onClick={() => setOpen(!open)}
        className="block w-full shrink-0 touch-none px-4 pt-2.5 pb-2 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#f6c9a4] md:hidden"
      >
        <span aria-hidden className="mx-auto mb-2 block h-1 w-10 rounded-full bg-[#cbbcb2]/60" />
        <span className="flex flex-wrap items-baseline gap-x-3">
          <span className={`${TITLE} text-2xl tracking-tight`}>{title}</span>
          <span className="text-sm text-[#cbbcb2]">{subtitle}</span>
          <span aria-hidden className={`${MONO} ml-auto text-sm text-[#f6c9a4]`}>{open ? "Close" : "More"}</span>
          <span className="sr-only">{open ? "Close the facts" : "Open all facts"}</span>
        </span>
      </button>
      <div ref={scroller} id="journey-facts" className="journey-scroller md:contents">
        <div ref={head} className="px-4 pb-4 text-[0.9375rem] leading-snug md:hidden" hidden={!hasTop}>{top}</div>
        <div inert={phone && !open} className="md:contents">{children}</div>
      </div>
    </div>
  );
}

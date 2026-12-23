"use client";

import { Fragment, useEffect, useId, useRef, type ReactNode } from "react";
import CountUp from "./CountUp";
import { SOURCES, VALUES, type SourceId, type Value, type ValueId } from "./copperFacts";

// Turns the simple markup used in copperFacts.ts into real text.
const MARKUP = /\*\*(.+?)\*\*|`([^`]+)`|\[\[(\w+)\]\]|\^\{([^}]+)\}|_(\d+)/g;

export function Rich({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(MARKUP)) {
    parts.push(text.slice(last, match.index));
    const [whole, bold, mono, valueId, above, below] = match;
    if (bold) parts.push(<strong className="font-semibold"><Rich text={bold} /></strong>);
    else if (mono) parts.push(<span className="font-(family-name:--font-plex-mono) text-[0.95em]"><Rich text={mono} /></span>);
    else if (valueId) parts.push(<SourcedValue id={valueId as ValueId} />);
    else if (above) parts.push(<sup className="text-[0.7em] leading-none">{above}</sup>);
    else parts.push(<sub className="text-[0.7em] leading-none">{below}</sub>);
    last = match.index + whole.length;
  }
  parts.push(text.slice(last));
  return parts.map((part, i) => <Fragment key={i}>{part}</Fragment>);
}

/** Underlined text that shows its source on hover, tap or keyboard focus. */
export function Sourced({
  source,
  note,
  className = "",
  children,
}: {
  source: SourceId;
  note?: string;
  className?: string;
  children: ReactNode;
}) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function show() {
    clearTimeout(timer.current);
    const from = button.current;
    const box = popup.current;
    if (!from || !box || box.matches(":popover-open")) return;
    box.showPopover();
    const rect = from.getBoundingClientRect();
    const left = Math.min(Math.max(8, rect.left), window.innerWidth - box.offsetWidth - 8);
    const fitsBelow = rect.bottom + box.offsetHeight + 8 < window.innerHeight;
    box.style.left = `${left}px`;
    box.style.top = `${fitsBelow ? rect.bottom + 4 : rect.top - box.offsetHeight - 4}px`;
  }

  function hide() {
    clearTimeout(timer.current);
    if (popup.current?.matches(":popover-open")) popup.current.hidePopover();
  }

  // A short wait, so the mouse can reach the link inside the pop-up.
  function hideSoon() {
    clearTimeout(timer.current);
    timer.current = setTimeout(hide, 180);
  }

  useEffect(() => {
    function closeOutside(event: Event) {
      const target = event.target as Node;
      if (!button.current?.contains(target) && !popup.current?.contains(target)) hide();
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("scroll", closeOutside, true);
    return () => {
      clearTimeout(timer.current);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("scroll", closeOutside, true);
    };
  }, []);

  const { name, url } = SOURCES[source];
  return (
    <span
      onPointerEnter={(e) => e.pointerType === "mouse" && show()}
      onPointerLeave={(e) => e.pointerType === "mouse" && hideSoon()}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && hideSoon()}
      onKeyDown={(e) => e.key === "Escape" && hide()}
    >
      <button
        ref={button}
        type="button"
        aria-describedby={id}
        onFocus={show}
        onClick={show}
        className={`cursor-help rounded-sm text-left underline decoration-[#d98a5b] decoration-dotted decoration-1 underline-offset-4 outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#f6c9a4] ${className}`}
      >
        {children}
      </button>
      <span
        ref={popup}
        id={id}
        popover="manual"
        className="fixed inset-auto m-0 max-w-72 rounded-lg bg-[#f3ebe5] px-3 py-2 font-(family-name:--font-inter) text-xs font-normal leading-relaxed text-[#17110f] shadow-lg"
      >
        Source:{" "}
        <a href={url} target="_blank" rel="noreferrer" className="underline underline-offset-2">
          {name}
        </a>
        {note && <span className="block text-[#5c4a41]">{note}</span>}
      </span>
    </span>
  );
}

/** A value from copperFacts.ts with its unit and source. Plain numbers count up. */
export function SourcedValue({ id, count = false, className = "" }: { id: ValueId; count?: boolean; className?: string }) {
  const { value, unit, source, note }: Value = VALUES[id];
  const space = unit && unit !== "%" ? " " : "";
  return (
    <Sourced source={source} note={note} className={`font-(family-name:--font-plex-mono) ${className}`}>
      {count ? <CountUp text={value} /> : <Rich text={value} />}
      {space}
      {unit && <Rich text={unit} />}
    </Sourced>
  );
}

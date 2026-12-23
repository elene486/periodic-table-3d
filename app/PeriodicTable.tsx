"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ELEMENTS, PAGES, type Element } from "./elements";
import { FOCUS, MONO, TITLE } from "./look";

/**
 * What a tile shows depends on how much room it has: only the symbol on phones,
 * the number too from 768px, and the name too from 1280px.
 */
function TileText({ element: { number, symbol, name } }: { element: Element }) {
  return (
    <span className="@container block w-full">
      <span className={`${MONO} hidden text-[min(0.65rem,50cqw)] leading-none md:block`}>{number}</span>
      <span className={`${TITLE} block text-center text-[2.9vw] leading-none md:mt-1 md:text-left md:text-[min(1.25rem,62cqw)]`}>
        {symbol}
      </span>
      {/* Long names shrink to stay on one line. */}
      <span
        className="mt-1.5 hidden leading-none tracking-[-0.01em] whitespace-nowrap xl:block"
        style={{ fontSize: `clamp(0.5rem, ${(100 / (name.length * 0.62)).toFixed(1)}cqw, 0.7rem)` }}
      >
        {name}
      </span>
    </span>
  );
}

const TILE = "flex h-full w-full flex-col justify-center rounded-[3px] text-left md:justify-start md:rounded-md md:px-1 md:py-1.5";

/** The next element in the direction of an arrow key. */
function neighbor(from: Element, key: string) {
  const step = key === "ArrowRight" || key === "ArrowDown" ? 1 : -1;
  if (key === "ArrowLeft" || key === "ArrowRight") return ELEMENTS[from.number - 1 + step];
  if (key !== "ArrowUp" && key !== "ArrowDown") return;
  return ELEMENTS.filter(({ column, row }) => column === from.column && (row - from.row) * step > 0)
    .sort((a, b) => (a.row - b.row) * step)[0];
}

/** `feature` fills the empty space at the top on wide screens. Below 1280px, the small card uses it. */
export default function PeriodicTable({ feature }: { feature: ReactNode }) {
  const [chosen, setChosen] = useState<Element | null>(null);
  const list = useRef<HTMLOListElement>(null);

  // One Tab stop for the table, then arrow keys. Otherwise the footer is 118 Tabs away.
  function move(event: KeyboardEvent) {
    const number = Number((event.target as HTMLElement).dataset.number);
    const next = number && neighbor(ELEMENTS[number - 1], event.key);
    if (!next) return;
    event.preventDefault();
    setChosen(next);
    list.current!.querySelector<HTMLElement>(`[data-number="${next.number}"]`)?.focus();
  }

  return (
    <ol
      ref={list}
      onKeyDown={move}
      className="grid auto-rows-[minmax(30px,auto)] grid-cols-[repeat(18,minmax(0,1fr))] grid-rows-[1.25rem] gap-[2px] md:auto-rows-[minmax(3rem,auto)] md:gap-1 xl:auto-rows-[minmax(4.4rem,auto)]"
    >
      {Array.from({ length: 18 }, (_, i) => (
        <li key={i} aria-hidden style={{ gridColumn: i + 1, gridRow: 1 }} className={`${MONO} text-center text-[2.4vw] text-[#a3948a] md:text-xs`}>
          {i + 1}
        </li>
      ))}
      {ELEMENTS.map((element) => {
        const { number, symbol, name, column, row } = element;
        const page = PAGES[symbol];
        const label = `${name}, ${symbol}, number ${number}`;
        return (
          <li key={number} style={{ gridColumn: column, gridRow: row + 1 }} className={row > 7 ? "relative top-2 md:top-4" : undefined}>
            {page ? (
              <Link
                href={page}
                aria-label={label}
                data-number={number}
                onPointerEnter={(event) => event.pointerType === "mouse" && setChosen(element)}
                className={`${TILE} bg-[#d98a5b] text-[#17110f] shadow-[0_0_14px_rgb(217_138_91/0.6)] transition-colors hover:bg-[#f6c9a4] md:shadow-[0_0_28px_rgb(217_138_91/0.55)] ${FOCUS}`}
              >
                <TileText element={element} />
              </Link>
            ) : (
              <button
                type="button"
                aria-label={`${label}. Coming soon`}
                aria-pressed={chosen === element}
                data-number={number}
                tabIndex={element === (chosen && !PAGES[chosen.symbol] ? chosen : ELEMENTS[0]) ? 0 : -1}
                onClick={() => setChosen(element)}
                onPointerEnter={(event) => event.pointerType === "mouse" && setChosen(element)}
                className={`group relative ${TILE} touch-manipulation bg-[#2a1f1b] text-[#cbbcb2] md:border md:border-[#d98a5b]/20 md:bg-[#1f1714] md:text-[#a3948a] md:hover:border-[#d98a5b]/50 max-xl:aria-pressed:bg-[#f3ebe5] max-xl:aria-pressed:text-[#17110f] ${FOCUS}`}
              >
                <TileText element={element} />
                <span className="pointer-events-none absolute top-[calc(100%+4px)] left-1/2 z-10 hidden -translate-x-1/2 rounded-md bg-[#f3ebe5] px-2 py-1 text-xs whitespace-nowrap text-[#17110f] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 xl:block">
                  Coming soon
                </span>
              </button>
            )}
          </li>
        );
      })}
      {["Lanthanoids", "Actinoids"].map((name, i) => (
        <li
          key={name}
          aria-hidden
          style={{ gridColumn: "1 / 3", gridRow: i + 9 }}
          className="relative top-4 hidden items-center justify-end pr-1.5 text-[0.65rem] text-[#a3948a] md:flex lg:text-sm xl:pr-3"
        >
          {name}
        </li>
      ))}

      {/* The space above the middle of the table is empty, so the card never covers a tile. */}
      <li style={{ gridColumn: "3 / 13", gridRow: "2 / 5" }} className="flex items-center justify-center p-1 xl:hidden">
        <div role="status" className="w-full max-w-72">
          {chosen ? (
            <div className="flex items-center gap-[2.4vw] rounded-lg border border-[#d98a5b]/40 bg-[#211815] px-[2.4vw] py-2 md:gap-4 md:px-4 md:py-3">
              <span aria-hidden className={`${TITLE} text-[min(2.25rem,10vw)] leading-none text-[#f6c9a4]`}>{chosen.symbol}</span>
              <span className="min-w-0">
                <span className={`${TITLE} block text-[min(1.05rem,4.3vw)] leading-tight`}>{chosen.name}</span>
                <span className="block text-[min(0.8rem,3.8vw)] leading-snug text-[#cbbcb2]">Number {chosen.number}</span>
                <span className="block text-[min(0.75rem,3.6vw)] leading-snug text-[#a3948a]">
                  {PAGES[chosen.symbol] ? "Ready to explore" : "Coming soon"}
                </span>
              </span>
            </div>
          ) : (
            <p className="text-center text-[min(0.875rem,3.9vw)] leading-snug text-[#cbbcb2]">
              Tap an element to see its name and number.
            </p>
          )}
        </div>
      </li>
      <li style={{ gridColumn: "3 / 13", gridRow: "2 / 5" }} className="hidden xl:block">{feature}</li>
    </ol>
  );
}

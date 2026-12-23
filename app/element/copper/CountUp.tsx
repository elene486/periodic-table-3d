"use client";

import { useEffect, useRef } from "react";

const DURATION = 700;

/** Counts from 0 to a number the first time it is seen. Other text is left alone. */
export default function CountUp({ text }: { text: string }) {
  const shown = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = shown.current;
    if (!element || !/^[\d.,]+$/.test(text)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const end = Number(text.replaceAll(",", ""));
    const decimals = text.split(".")[1]?.length ?? 0;
    const format = (n: number) =>
      n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: text.includes(",") });
    let frame = 0;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      // On a slow start people are already reading, so don't disturb the number.
      if (performance.now() > 2500 && window.scrollY === 0) return;
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, Math.max(0, now - start) / DURATION);
        element.textContent = t === 1 ? text : format(end * (1 - (1 - t) ** 3));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      element.textContent = text;
    };
  }, [text]);

  // The hidden copy keeps the width steady and is what screen readers get.
  return (
    <span className="inline-grid text-left">
      <span className="col-start-1 row-start-1 opacity-0">{text}</span>
      <span ref={shown} aria-hidden className="col-start-1 row-start-1 underline decoration-[#d98a5b] decoration-dotted decoration-1 underline-offset-4">{text}</span>
    </span>
  );
}

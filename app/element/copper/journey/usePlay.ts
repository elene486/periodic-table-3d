"use client";

import { useEffect, useState } from "react";

/** Counts from 0 up to `last`, one step every `ms`. Without motion it starts finished. */
export function usePlay(last: number, ms: (step: number) => number) {
  const [step, setStep] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? last : 0,
  );
  useEffect(() => {
    if (step >= last) return;
    const timer = setTimeout(() => setStep(step + 1), ms(step));
    return () => clearTimeout(timer);
  }, [step, last, ms]);
  return step;
}

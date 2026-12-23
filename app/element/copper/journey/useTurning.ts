"use client";

import { useEffect, type RefObject } from "react";
import type { View } from "./view";

/** A flick is fast, long enough, and mostly sideways. Anything slower only turns the 3D. */
const FLICK = { milliseconds: 500, pixels: 45, pixelsPerMillisecond: 0.35 };
/** Phones use swipes from the very edge to go back a page. */
const EDGE = 22;

/**
 * Drag to turn, pinch to zoom. Plain scrolling is left to the page.
 * With onFlick (phones), a quick sideways flick calls it with 1 or -1.
 */
export function useTurning(view: View, stage: RefObject<HTMLDivElement | null>, onFlick?: (step: 1 | -1) => void) {
  useEffect(() => {
    const element = stage.current!;
    let still = false;
    const fingers = new Map<number, { x: number; y: number }>();
    // One finger, from touch to release. Null when it can't be a flick.
    let flick: { x: number; y: number; time: number } | null = null;
    const gap = () => {
      const [a, b] = [...fingers.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };

    function down(event: PointerEvent) {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      const target = event.target as Element;
      if (target.closest("a, button, input")) return;
      const inside = event.clientX > EDGE && event.clientX < window.innerWidth - EDGE;
      flick = onFlick && fingers.size === 0 && inside
        ? { x: event.clientX, y: event.clientY, time: event.timeStamp }
        : null;
      still = !!target.closest("[data-still]");
      if (still && !flick) return;
      fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      element.setPointerCapture(event.pointerId);
    }
    function move(event: PointerEvent) {
      const last = fingers.get(event.pointerId);
      if (!last) return;
      const before = fingers.size === 2 ? gap() : 0;
      const [dx, dy] = [event.clientX - last.x, event.clientY - last.y];
      fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (still) return;
      if (fingers.size === 1) view.turn(dx * 0.007, dy * 0.007);
      else if (fingers.size === 2 && before > 0) view.zoomBy(gap() / before);
    }
    function up(event: PointerEvent) {
      if (!fingers.delete(event.pointerId) || !flick || event.type === "pointercancel") return;
      const [dx, dy] = [event.clientX - flick.x, event.clientY - flick.y];
      const time = event.timeStamp - flick.time;
      const quick = time < FLICK.milliseconds && Math.abs(dx) / time > FLICK.pixelsPerMillisecond;
      flick = null;
      if (quick && Math.abs(dx) > FLICK.pixels && Math.abs(dx) > 2 * Math.abs(dy)) onFlick?.(dx < 0 ? 1 : -1);
    }
    // Pinching on a laptop trackpad arrives as a wheel event with ctrl held.
    function wheel(event: WheelEvent) {
      if (!event.ctrlKey) return;
      event.preventDefault();
      view.zoomBy(Math.exp(-event.deltaY * 0.01));
    }

    element.addEventListener("pointerdown", down);
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerup", up);
    element.addEventListener("pointercancel", up);
    element.addEventListener("wheel", wheel, { passive: false });
    return () => {
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", up);
      element.removeEventListener("pointercancel", up);
      element.removeEventListener("wheel", wheel);
    };
  }, [view, stage, onFlick]);
}

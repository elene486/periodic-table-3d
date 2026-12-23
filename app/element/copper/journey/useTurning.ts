"use client";

import { useEffect, type RefObject } from "react";
import type { View } from "./view";

/** Drag to turn, pinch to zoom. Plain scrolling is left to the page. */
export function useTurning(view: View, stage: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const element = stage.current!;
    const fingers = new Map<number, { x: number; y: number }>();
    const gap = () => {
      const [a, b] = [...fingers.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };

    function down(event: PointerEvent) {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if ((event.target as Element).closest("a, button, [data-still]")) return;
      fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      element.setPointerCapture(event.pointerId);
    }
    function move(event: PointerEvent) {
      const last = fingers.get(event.pointerId);
      if (!last) return;
      const before = fingers.size === 2 ? gap() : 0;
      const [dx, dy] = [event.clientX - last.x, event.clientY - last.y];
      fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (fingers.size === 1) view.turn(dx * 0.007, dy * 0.007);
      else if (fingers.size === 2 && before > 0) view.zoomBy(gap() / before);
    }
    function up(event: PointerEvent) {
      fingers.delete(event.pointerId);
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
  }, [view, stage]);
}

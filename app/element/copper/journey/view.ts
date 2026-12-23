// Where the viewer is and how the 3D is turned. This lives outside React,
// because it changes on every frame.

import { MathUtils } from "three";
import { EFFECTIVE_CHARGE, NUGGET_GRAMS, VALUES } from "../copperFacts";

export const LEVELS = [
  { id: "sample", name: "Sample" },
  { id: "crystal", name: "Crystal" },
  { id: "atom", name: "Atom" },
  { id: "nucleus", name: "Nucleus" },
] as const;

export const FIELD_OF_VIEW = 35;
const RESTING_PITCH = 0.1;

// Real size of one 3D unit on each level, in meters, for the scale bar.
const NUGGET_VOLUME = 1.9315; // of our mesh, in cubic 3D units
const nuggetUnit = Math.cbrt(NUGGET_GRAMS / Number(VALUES.density.value) / NUGGET_VOLUME) / 100;
/** 3D units per crystal cell width. */
export const CELL = 0.43;
/** Average (rms) radius of our 3D nucleus, matched to the measured one. */
export const NUCLEUS_RMS = 0.8;

export const BOHR = 52.9177; // picometers
/** The finished atom's size: the 4s subshell's most likely distance becomes 0.72 units. */
export const RESTING_ATOM_SCALE = 0.72 / ((4 * 4 * BOHR) / EFFECTIVE_CHARGE["4s"]);

const UNIT_METERS = [
  nuggetUnit,
  (Number(VALUES.cellWidth.value) * 1e-12) / CELL,
  1e-12, // the atom is modelled in picometers
  (Number(VALUES.nucleus63.value) * 1e-15) / NUCLEUS_RMS,
];

export function createView() {
  let invalidate = () => {};
  let reduced = false;
  let target = 0;
  let depth = 0;
  let atomScale = RESTING_ATOM_SCALE;
  let wantedAge = 0;
  const age = { value: 0 };
  let onDepth: ((depth: number) => void) | undefined;
  /** Pixels covered at the top and bottom of a phone's full-screen 3D. */
  const covered = { top: 0, bottom: 0 };
  const goal = { yaw: 0, pitch: RESTING_PITCH, zoom: 1 };
  const now = { ...goal };

  return {
    connect(redraw: () => void) {
      invalidate = redraw;
      redraw();
    },
    disconnect(redraw: () => void) {
      if (invalidate === redraw) invalidate = () => {};
    },
    redraw: () => invalidate(),
    setReduced(value: boolean) {
      reduced = value;
    },
    isReduced: () => reduced,

    /** 0 is the sample, 3 is the nucleus. In between, the camera is travelling. */
    setDepth(value: number) {
      // Scrolling inside a level changes nothing, so don't draw it again.
      if (value === target) return;
      target = value;
      invalidate();
    },
    /** Arrive at once, without travelling. */
    jumpTo(level: number) {
      target = depth = level;
      onDepth?.(depth);
      invalidate();
    },
    /** Tells the page about every small step of the way. */
    watchDepth(watcher: (depth: number) => void) {
      onDepth = watcher;
      return () => {
        onDepth = undefined;
      };
    },
    depth: () => depth,
    target: () => target,

    /** How old the nugget looks, from 0 (new) to 1 (100 years outside). */
    age: age as { readonly value: number },
    setAge(value: number) {
      wantedAge = value;
      invalidate();
    },

    covered: covered as Readonly<typeof covered>,
    setCovered(top: number, bottom: number) {
      Object.assign(covered, { top, bottom });
      invalidate();
    },

    turn(yaw: number, pitch: number) {
      goal.yaw += yaw;
      goal.pitch = MathUtils.clamp(goal.pitch + pitch, -1.45, 1.45);
      invalidate();
    },
    zoomBy(factor: number) {
      goal.zoom = MathUtils.clamp(goal.zoom * factor, 0.65, 2);
      invalidate();
    },
    /** Face forward again when arriving at a new level. */
    resetTurn() {
      now.yaw = MathUtils.euclideanModulo(now.yaw + Math.PI, 2 * Math.PI) - Math.PI;
      Object.assign(goal, { yaw: 0, pitch: RESTING_PITCH, zoom: 1 });
      invalidate();
    },

    /** Moves one step towards the goal and asks for another frame if needed. */
    step(delta: number) {
      const dt = Math.min(delta, 1 / 20);
      const ease = (from: number, to: number, speed: number) =>
        reduced || Math.abs(to - from) < 0.0004 ? to : MathUtils.damp(from, to, speed, dt);
      // Without motion, always rest on a level, never between two.
      const goalDepth = reduced ? Math.round(target) : target;
      const before = depth;
      depth = ease(depth, goalDepth, 7);
      if (depth !== before) onDepth?.(depth);
      age.value = ease(age.value, wantedAge, 14);
      now.yaw = ease(now.yaw, goal.yaw, 9);
      now.pitch = ease(now.pitch, goal.pitch, 9);
      now.zoom = ease(now.zoom, goal.zoom, 9);
      if (depth !== goalDepth || age.value !== wantedAge || now.yaw !== goal.yaw || now.pitch !== goal.pitch || now.zoom !== goal.zoom) invalidate();
      return now;
    },

    /** How big a level looks: small when it is still ahead, huge as we sink into it. */
    scaleOf: (level: number) => Math.exp(3.2 * (depth - level)),

    setAtomScale(value: number) {
      atomScale = value;
    },
    /** The same, once we have arrived at the level. */
    restingMetersPerUnit: (level: number) => UNIT_METERS[level] / (level === 2 ? atomScale : 1),
    metersPerUnit: (level: number) =>
      UNIT_METERS[level] / (Math.exp(3.2 * (depth - level)) * (level === 2 ? atomScale : 1)),
  };
}

/** How a screen shares its space. Phones keep the 3D between the top bar and the sheet. */
export type Layout = "phone" | "tablet" | "wide";

/** Where a level's 3D goes on this screen: its size and center, in pixels. */
export function placeOf(view: View, layout: Layout, width: number, height: number) {
  if (layout === "phone") {
    const { top, bottom } = view.covered;
    const free = Math.max(120, height - top - bottom);
    return { size: Math.min(width, free), x: width / 2, y: top + free / 2 };
  }
  const wide = layout === "wide";
  return { size: Math.min(height, width * (wide ? 0.54 : 1)), x: width * (wide ? 0.33 : 0.5), y: height / 2 };
}

export type View = ReturnType<typeof createView>;

const UNITS = [
  ["cm", 1e-2], ["mm", 1e-3], ["µm", 1e-6], ["nm", 1e-9], ["pm", 1e-12], ["fm", 1e-15],
] as const;

/** A round length for the scale bar, and how many pixels long to draw it. */
export function scaleBar(metersPerPixel: number, maxPixels = 130) {
  const longest = metersPerPixel * maxPixels;
  const power = 10 ** Math.floor(Math.log10(longest));
  const meters = power * ([5, 2, 1].find((n) => n * power <= longest) ?? 1);
  // Allow for tiny rounding errors, so 1 pm isn't shown as 1000 fm.
  const [unit, size] = UNITS.find(([, s]) => meters >= s * 0.999) ?? UNITS[UNITS.length - 1];
  return { label: `${Number((meters / size).toPrecision(2))} ${unit}`, pixels: meters / metersPerPixel };
}

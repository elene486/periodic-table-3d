// Every setting for how the copper surface looks.
// For a new metal, copy this file and change the values.
//
// These numbers were picked by eye to match the photos in /reference.
// They are not scientific measurements.
//
// Colours are [red, green, blue] from 0 to 1, in linear light (what the 3D
// renderer uses), so they look darker here than the same numbers in CSS.

type Color = readonly [number, number, number];

/** Green patina spots on the nugget as it first appears. The "Age it" slider makes its own. */
export const SHOW_PATINA = false;

export const COLORS = {
  /** Clean, shiny metal. */
  clean: [0.76, 0.37, 0.19] as Color,
  /** Darker, tarnished metal. */
  tarnished: [0.2, 0.078, 0.046] as Color,
  /** Extra tint deep in the creases, and how strongly it is mixed in (0-1). */
  crease: [0.42, 0.065, 0.022] as Color,
  creaseStrength: 0.3,
  /** Small light and dark variation: lowest brightness, how much is added, spot density. */
  brightnessMin: 0.86,
  brightnessRange: 0.28,
  brightnessDensity: 21,
};

/** 1 is pure metal, 0 is not metal at all. Patina is never metallic. */
export const METALNESS = 1;

/** 0 is a perfect mirror, 1 is completely matte. */
export const ROUGHNESS = {
  clean: 0.38,
  tarnished: 0.5,
  /** No spot gets smoother than this, so nothing looks like a mirror. */
  smoothest: 0.31,
  /** Broad patches: how much smoother or rougher they get, and their density (higher = smaller). */
  patches: 0.14,
  patchDensity: 3.2,
  /** Small spots on top of that: total range, and their density. */
  variation: 0.12,
  variationDensity: 30,
};

export const TARNISH = {
  /** Higher density = smaller patches. */
  density: 2.6,
  /** Lower start and full = more of the surface is tarnished. */
  start: 0.3,
  full: 0.64,
  /** How dark the open patches and the creases get (0-1). */
  strength: 0.85,
  creaseStrength: 0.9,
};

/** Fine hammered texture. Height is the bump strength; higher density = smaller bumps. */
export const BUMPS = {
  large: { height: 0.0036, density: 15 },
  medium: { height: 0.0036, density: 34 },
  fine: { height: 0.0028, density: 62 },
};

/** Creases: 0 is an open surface, 1 is a deep hollow. */
export const CREASES = {
  /** Where the crease colour and tarnish begin, and where they reach full strength. */
  start: 0.12,
  full: 0.6,
  /** How much reflected light the creases lose (0-1), and over what depth. */
  shadow: 0.75,
  shadowStart: 0.05,
  shadowFull: 0.75,
};

/** Used when SHOW_PATINA is true, and by the "Age it" slider. */
export const PATINA = {
  dark: [0.09, 0.13, 0.1] as Color,
  light: [0.36, 0.44, 0.33] as Color,
  roughness: 0.92,
  /** Higher density = smaller spots. */
  density: 7.5,
  /** Lower start and full = more patina. Close together = sharper edges. */
  start: 0.8,
  full: 0.83,
  /** How much ragged detail the edges have. */
  raggedness: 0.16,
  /** How much patina prefers creases, and how much it gathers in certain areas. */
  creaseBoost: 0.24,
  clustering: 0.95,
};

/**
 * The "Age it" slider. 0 is new and changes nothing. 1 is 100 years outside.
 * Each pair is where on the slider a change starts and where it is complete.
 */
export const AGE = {
  brownAt: [0.02, 0.32],
  darkAt: [0.34, 0.64],
  greenAt: [0.64, 1],
  /** Colours of the red-brown and the nearly black oxide, and how much they cover (0-1). */
  brown: [0.23, 0.075, 0.035] as Color,
  brownCover: 0.86,
  dark: [0.034, 0.021, 0.016] as Color,
  darkCover: 0.9,
  /** Old patina is greener than the small spots above. */
  greenDark: [0.035, 0.1, 0.075] as Color,
  greenLight: [0.2, 0.42, 0.32] as Color,
  /** Patina level where green begins, when it first shows and at 100 years. Lower = more green. */
  greenFirst: 1.08,
  greenStart: 0.3,
  greenSoftness: 0.24,
  /** How dull the oxides are, and how much metal shine is left under them. */
  brownRoughness: 0.56,
  darkRoughness: 0.74,
  brownMetal: 0.7,
  darkMetal: 0.3,
  /** How unevenly the surface ages. */
  uneven: 0.3,
};

// --- The journey (crystal, atom and nucleus). Also chosen by eye. ---

/** Page colours, as CSS hex. Keep in step with the classes in the page files. */
export const JOURNEY = {
  copper: "#d98a5b",
  hotCopper: "#f6c9a4",
  /** The one cool accent. It always means "look here". */
  verdigris: "#73c7b5",
  crystalAtom: "#a8522b",
  proton: "#d0713f",
  neutron: "#8d8079",
  /** Dots drawn per electron in the cloud. */
  dotsPerElectron: 2200,
};

// The angle part of each orbital, as textbooks draw them. x, y and z are a
// direction of length 1. The squares of a full set add up to the same number in
// every direction, which is why a full subshell is round.

export type Shape = { name: string; wave: (x: number, y: number, z: number) => number };
export type Kind = "s" | "p" | "d";

export const ORBITAL_SHAPES: Record<Kind, Shape[]> = {
  s: [{ name: "s", wave: () => 1 }],
  p: [
    { name: "p_x", wave: (x) => Math.sqrt(3) * x },
    { name: "p_y", wave: (_, y) => Math.sqrt(3) * y },
    { name: "p_z", wave: (_, __, z) => Math.sqrt(3) * z },
  ],
  d: [
    { name: "d_xy", wave: (x, y) => Math.sqrt(15) * x * y },
    { name: "d_xz", wave: (x, _, z) => Math.sqrt(15) * x * z },
    { name: "d_yz", wave: (_, y, z) => Math.sqrt(15) * y * z },
    { name: "d_x²−y²", wave: (x, y) => (Math.sqrt(15) / 2) * (x * x - y * y) },
    { name: "d_z²", wave: (_, __, z) => (Math.sqrt(5) / 2) * (3 * z * z - 1) },
  ],
};

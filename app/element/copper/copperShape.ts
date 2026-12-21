import { BufferAttribute, BufferGeometry } from "three";

// The nugget is described as a "distance field": a function that says how far
// any point is from the surface (negative = inside the metal). That lets us
// melt lumps together and carve pits, then wrap the result in triangles.

type Vec3 = readonly [number, number, number];

// Rounded lumps, laid out to follow the outline in reference/copper-front.jpg.
const LUMPS: { at: Vec3; size: Vec3 }[] = [
  { at: [0.1, 0.0, 0.0], size: [0.78, 0.62, 0.4] },
  { at: [-0.85, 0.62, 0.02], size: [0.3, 0.33, 0.28] },
  { at: [-0.42, 0.84, -0.04], size: [0.27, 0.24, 0.24] },
  { at: [-0.5, 0.45, 0.0], size: [0.36, 0.34, 0.26] },
  { at: [0.36, 0.52, 0.05], size: [0.42, 0.34, 0.33] },
  { at: [0.74, 0.34, -0.06], size: [0.3, 0.34, 0.3] },
  { at: [0.88, 0.14, 0.02], size: [0.23, 0.23, 0.24] },
  { at: [0.88, -0.44, 0.08], size: [0.32, 0.31, 0.31] },
  { at: [0.42, -0.7, 0.05], size: [0.38, 0.34, 0.34] },
  { at: [-0.14, -0.6, 0.13], size: [0.37, 0.39, 0.35] },
  { at: [-0.72, -0.14, -0.05], size: [0.27, 0.37, 0.29] },
  { at: [0.2, 0.08, 0.18], size: [0.5, 0.3, 0.26] },
  { at: [-0.2, 0.05, -0.27], size: [0.42, 0.34, 0.2] },
  { at: [0.42, -0.3, -0.25], size: [0.36, 0.3, 0.2] },
];

// Creases pressed gently into the surface, following the photos. Each one is
// deepest near its middle and fades out at both ends.
const FOLDS: { path: Vec3[]; width: number; depth: number }[] = [
  // Front.
  { path: [[-0.62, 0.14, 0.19], [-0.55, -0.04, 0.24], [-0.53, -0.22, 0.22], [-0.48, -0.42, 0.18]], width: 0.13, depth: 0.06 },
  { path: [[0.06, -0.14, 0.41], [0.16, -0.34, 0.34], [0.13, -0.56, 0.38], [0.24, -0.86, 0.3]], width: 0.1, depth: 0.05 },
  { path: [[-0.12, -0.06, 0.4], [-0.16, -0.22, 0.36], [-0.08, -0.42, 0.43]], width: 0.08, depth: 0.035 },
  { path: [[-0.36, -0.5, 0.4], [-0.28, -0.66, 0.45], [-0.2, -0.84, 0.4]], width: 0.08, depth: 0.04 },
  { path: [[-0.4, 0.28, 0.27], [-0.16, 0.4, 0.28], [0.08, 0.46, 0.32]], width: 0.15, depth: 0.05 },
  { path: [[0.52, -0.2, 0.32], [0.6, -0.42, 0.28], [0.58, -0.66, 0.35]], width: 0.09, depth: 0.04 },
  { path: [[0.5, 0.14, 0.4], [0.66, 0.04, 0.32], [0.86, -0.08, 0.18]], width: 0.09, depth: 0.035 },
  // Back.
  { path: [[0.02, 0.52, -0.23], [0.26, 0.38, -0.32], [0.56, 0.3, -0.32]], width: 0.12, depth: 0.045 },
  { path: [[-0.54, -0.24, -0.28], [-0.24, -0.4, -0.26], [0.1, -0.38, -0.36]], width: 0.1, depth: 0.045 },
  { path: [[0.6, -0.08, -0.36], [0.66, -0.34, -0.4], [0.52, -0.58, -0.33]], width: 0.1, depth: 0.045 },
  { path: [[0, -0.6, -0.21], [0.22, -0.74, -0.24], [0.44, -0.8, -0.27]], width: 0.09, depth: 0.04 },
  { path: [[-0.3, 0.32, -0.39], [-0.4, 0.14, -0.44], [-0.42, -0.02, -0.44]], width: 0.09, depth: 0.035 },
];

// Much faster than Math.hypot, and this runs millions of times.
const length3 = (x: number, y: number, z: number) => Math.sqrt(x * x + y * y + z * z);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function smoothMin(a: number, b: number, k: number) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - (h * h * k) / 4;
}

function hash(x: number, y: number, z: number) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

// Smooth random bumps between -1 and 1. Same result on every visit.
function noise(x: number, y: number, z: number) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);
  const edge = (dy: number, dz: number) => {
    const a = hash(ix, iy + dy, iz + dz);
    return a + (hash(ix + 1, iy + dy, iz + dz) - a) * ux;
  };
  const a = edge(0, 0), b = edge(0, 1);
  const near = a + (edge(1, 0) - a) * uy;
  const far = b + (edge(1, 1) - b) * uy;
  return (near + (far - near) * uz) * 2 - 1;
}

function distanceToLumps(x: number, y: number, z: number) {
  let d = Infinity;
  for (const { at, size } of LUMPS) {
    const px = (x - at[0]) / size[0];
    const py = (y - at[1]) / size[1];
    const pz = (z - at[2]) / size[2];
    const k0 = length3(px, py, pz);
    const k1 = length3(px / size[0], py / size[1], pz / size[2]);
    const lump = k1 < 1e-6 ? -Math.min(...size) : (k0 * (k0 - 1)) / k1;
    d = d === Infinity ? lump : smoothMin(d, lump, 0.14);
  }
  return d;
}

function distanceToNugget(x: number, y: number, z: number) {
  // Bend space a little so nothing is a perfect oval.
  const wx = x + 0.07 * noise(x * 2.3 + 7, y * 2.3, z * 2.3);
  const wy = y + 0.07 * noise(x * 2.3, y * 2.3 + 19, z * 2.3);
  const wz = z + 0.08 * noise(x * 2.3, y * 2.3, z * 2.3 + 31);
  let d = distanceToLumps(wx, wy, wz);

  // Let the creases wander a little so they aren't neat lines.
  const cx = wx + 0.035 * noise(x * 6 + 3, y * 6, z * 6);
  const cy = wy + 0.035 * noise(x * 6, y * 6 + 13, z * 6);
  for (const { path, width, depth } of FOLDS) {
    let nearest = width;
    let along = 0;
    for (let i = 0; i < path.length - 1; i++) {
      const from = path[i], to = path[i + 1];
      const ax = to[0] - from[0], ay = to[1] - from[1], az = to[2] - from[2];
      const px = cx - from[0], py = cy - from[1], pz = wz - from[2];
      const t = clamp01((px * ax + py * ay + pz * az) / (ax * ax + ay * ay + az * az));
      const distance = length3(px - ax * t, py - ay * t, pz - az * t);
      if (distance < nearest) {
        nearest = distance;
        along = (i + t) / (path.length - 1);
      }
    }
    if (nearest >= width) continue;
    const closeness = 1 - nearest / width;
    const fade = 4 * along * (1 - along);
    const uneven = 0.8 + 0.5 * noise(x * 7, y * 7 + 41, z * 7);
    d += depth * closeness * closeness * fade * uneven;
  }

  d += 0.03 * noise(x * 5.5, y * 5.5, z * 5.5);
  d += 0.011 * noise(x * 13, y * 13, z * 13);
  // Scattered small pits.
  const pit = noise(x * 9 + 50, y * 9, z * 9);
  d += 0.05 * Math.max(0, pit - 0.5);
  return d;
}

const STEP = 0.02;
const MIN: Vec3 = [-1.4, -1.25, -0.72];
const MAX: Vec3 = [1.4, 1.25, 0.72];
const BLOCK = 8;

/** Builds the nugget mesh ("surface nets"), plus how sheltered each point is. */
export function createNuggetGeometry() {
  const nx = Math.ceil((MAX[0] - MIN[0]) / STEP) + 1;
  const ny = Math.ceil((MAX[1] - MIN[1]) / STEP) + 1;
  const nz = Math.ceil((MAX[2] - MIN[2]) / STEP) + 1;
  const index = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  const field = new Float32Array(nx * ny * nz);

  // Only measure finely near the surface; far-away blocks get one value.
  for (let bk = 0; bk < nz; bk += BLOCK)
    for (let bj = 0; bj < ny; bj += BLOCK)
      for (let bi = 0; bi < nx; bi += BLOCK) {
        const half = (BLOCK / 2) * STEP;
        const middle = distanceToLumps(
          MIN[0] + bi * STEP + half,
          MIN[1] + bj * STEP + half,
          MIN[2] + bk * STEP + half,
        );
        const far = Math.abs(middle) > 0.38;
        for (let k = bk; k < Math.min(bk + BLOCK, nz); k++)
          for (let j = bj; j < Math.min(bj + BLOCK, ny); j++)
            for (let i = bi; i < Math.min(bi + BLOCK, nx); i++)
              field[index(i, j, k)] = far
                ? middle
                : distanceToNugget(MIN[0] + i * STEP, MIN[1] + j * STEP, MIN[2] + k * STEP);
      }

  // One vertex in every grid cell the surface passes through.
  const positions: number[] = [];
  const cellVertex = new Int32Array(nx * ny * nz).fill(-1);
  const corner = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let inside = 0;
        for (let c = 0; c < 8; c++) {
          corner[c] = field[index(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))];
          if (corner[c] < 0) inside++;
        }
        if (inside === 0 || inside === 8) continue;
        let sx = 0, sy = 0, sz = 0, crossings = 0;
        for (let a = 0; a < 8; a++)
          for (let bit = 1; bit <= 4; bit <<= 1) {
            if (a & bit) continue;
            const b = a | bit;
            if (corner[a] < 0 === corner[b] < 0) continue;
            const t = corner[a] / (corner[a] - corner[b]);
            sx += (a & 1) + (bit === 1 ? t : 0);
            sy += ((a >> 1) & 1) + (bit === 2 ? t : 0);
            sz += (a >> 2) + (bit === 4 ? t : 0);
            crossings++;
          }
        cellVertex[index(i, j, k)] = positions.length / 3;
        positions.push(
          MIN[0] + (i + sx / crossings) * STEP,
          MIN[1] + (j + sy / crossings) * STEP,
          MIN[2] + (k + sz / crossings) * STEP,
        );
      }

  // Two triangles around every grid edge that crosses the surface.
  const triangles: number[] = [];
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (flip) triangles.push(a, c, b, a, d, c);
    else triangles.push(a, b, c, a, c, d);
  };
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const here = field[index(i, j, k)] < 0;
        const v = (di: number, dj: number, dk: number) =>
          cellVertex[index(i - di, j - dj, k - dk)];
        if (here !== field[index(i + 1, j, k)] < 0)
          quad(v(0, 1, 1), v(0, 0, 1), v(0, 0, 0), v(0, 1, 0), !here);
        if (here !== field[index(i, j + 1, k)] < 0)
          quad(v(1, 0, 1), v(1, 0, 0), v(0, 0, 0), v(0, 0, 1), !here);
        if (here !== field[index(i, j, k + 1)] < 0)
          quad(v(1, 1, 0), v(0, 1, 0), v(0, 0, 0), v(1, 0, 0), !here);
      }

  // Exact surface directions, and a 0-1 "how deep in a crease" value.
  const normals = new Float32Array(positions.length);
  const cavity = new Float32Array(positions.length / 3);
  const e = 0.012;
  for (let n = 0; n < cavity.length; n++) {
    const x = positions[n * 3], y = positions[n * 3 + 1], z = positions[n * 3 + 2];
    const gx = distanceToNugget(x + e, y, z) - distanceToNugget(x - e, y, z);
    const gy = distanceToNugget(x, y + e, z) - distanceToNugget(x, y - e, z);
    const gz = distanceToNugget(x, y, z + e) - distanceToNugget(x, y, z - e);
    const length = length3(gx, gy, gz) || 1;
    const dx = gx / length, dy = gy / length, dz = gz / length;
    normals.set([dx, dy, dz], n * 3);
    let shelter = 0;
    for (const h of [0.06, 0.14, 0.26])
      shelter += Math.max(0, 1 - distanceToNugget(x + dx * h, y + dy * h, z + dz * h) / h);
    cavity[n] = clamp01(shelter / 3);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute("normal", new BufferAttribute(normals, 3));
  geometry.setAttribute("cavity", new BufferAttribute(cavity, 1));
  geometry.setIndex(triangles);
  geometry.computeBoundingSphere();
  return geometry;
}

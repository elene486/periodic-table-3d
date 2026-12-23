// Runs in the background, so the page stays usable while the shape is built.
import { buildNuggetMesh } from "./copperShape";

const { positions, normals, cavity, triangles } = buildNuggetMesh();
self.postMessage(
  { positions, normals, cavity, triangles },
  { transfer: [positions.buffer, normals.buffer, cavity.buffer, triangles.buffer] },
);

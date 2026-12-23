"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Group, InstancedMesh, MathUtils, Matrix4, Quaternion, Vector3 } from "three";
import { useFrame } from "@react-three/fiber";
import { JOURNEY } from "../copperSettings";
import { CELL, type View } from "./view";

// Copper's face-centered cubic pattern, 3 cells wide. Positions are in cells.
const CELLS = 3;
const RADIUS = Math.SQRT2 / 4; // atoms touch along the diagonal of each face

type Atom = { at: Vector3; block: number };

// Atoms slip along flat layers where x + y + z is the same. We cut the crystal
// into three blocks between such layers.
const blockOf = (sum: number) => (sum < 2.5 ? 0 : sum < 5.5 ? 1 : 2);

function buildAtoms() {
  const cell: Atom[] = [];
  const rest: Atom[] = [];
  for (let i = 0; i <= CELLS * 2; i++)
    for (let j = 0; j <= CELLS * 2; j++)
      for (let k = 0; k <= CELLS * 2; k++) {
        if ((i + j + k) % 2) continue;
        const at = new Vector3(i / 2, j / 2, k / 2);
        const inCell = Math.min(at.x, at.y, at.z) >= CELLS - 1;
        (inCell ? cell : rest).push({ at, block: blockOf(at.x + at.y + at.z) });
      }
  return { cell, rest };
}

// One slip moves a block by one atom spacing. Atoms roll through the hollow
// between their neighbors, so the path has two halves.
const HALF_1 = new Vector3(2, -1, -1).divideScalar(6);
const HALF_2 = new Vector3(1, -2, 1).divideScalar(6);

function slipOffset(amount: number, block: number, out: Vector3) {
  const steps = block - 1; // the middle block stays put
  return out
    .set(0, 0, 0)
    .addScaledVector(HALF_1, Math.min(1, amount * 2) * steps)
    .addScaledVector(HALF_2, Math.max(0, amount * 2 - 1) * steps);
}

const CENTER = new Vector3().setScalar(CELLS / 2);
// Stand the cube on its corner, so the sliding layers lie flat, then lean it
// forward to show the glowing cell on top.
const UPRIGHT = new Quaternion()
  .setFromAxisAngle(new Vector3(1, 0, 0), 0.5)
  .multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), 0.35))
  .multiply(new Quaternion().setFromUnitVectors(new Vector3(1, 1, 1).normalize(), new Vector3(0, 1, 0)));

const EDGES = [0, 1, 2].flatMap((axis) =>
  [0, 1].flatMap((a) =>
    [0, 1].map((b) => {
      const at = [0.5, 0.5, 0.5];
      at[(axis + 1) % 3] = a;
      at[(axis + 2) % 3] = b;
      const rotation: [number, number, number] = axis === 0 ? [0, 0, Math.PI / 2] : axis === 2 ? [Math.PI / 2, 0, 0] : [0, 0, 0];
      return { at: at.map((n) => n + CELLS - 1) as [number, number, number], rotation };
    }),
  ),
);

export default function CrystalLevel({ view, bent, onReady }: { view: View; bent: boolean; onReady: (level: number) => void }) {
  const group = useRef<Group>(null);
  const cellMesh = useRef<InstancedMesh>(null);
  const restMesh = useRef<InstancedMesh>(null);
  const frame = useRef<Group>(null);
  const slip = useRef(-1);
  const atoms = useMemo(() => buildAtoms(), []);

  useEffect(() => onReady(1), [onReady]);
  useLayoutEffect(() => view.redraw(), [view, bent]);

  useFrame((_, delta) => {
    const visible = view.depth() > 0.5 && view.depth() < 1.5;
    group.current!.visible = visible;
    group.current!.scale.setScalar(view.scaleOf(1) * CELL);

    const goal = bent ? 1 : 0;
    const before = slip.current;
    if (before === goal) return;
    let next = before < 0 || view.isReduced() ? goal : MathUtils.damp(before, goal, 2.6, Math.min(delta, 0.05));
    if (Math.abs(next - goal) < 0.001) next = goal;
    slip.current = next;

    const matrix = new Matrix4();
    const offset = new Vector3();
    for (const [mesh, list] of [[cellMesh.current!, atoms.cell], [restMesh.current!, atoms.rest]] as const) {
      list.forEach(({ at, block }, i) => {
        slipOffset(next, block, offset).add(at);
        mesh.setMatrixAt(i, matrix.makeTranslation(offset));
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
    slipOffset(next, 2, frame.current!.position);
    if (next !== goal) view.redraw();
  });

  return (
    <group ref={group} quaternion={UPRIGHT} visible={false}>
      <group position={CENTER.clone().negate()}>
        <instancedMesh ref={restMesh} args={[undefined, undefined, atoms.rest.length]}>
          <sphereGeometry args={[RADIUS, 32, 20]} />
          <meshStandardMaterial color={JOURNEY.crystalAtom} metalness={1} roughness={0.42} />
        </instancedMesh>
        <instancedMesh ref={cellMesh} args={[undefined, undefined, atoms.cell.length]}>
          <sphereGeometry args={[RADIUS, 32, 20]} />
          <meshStandardMaterial color={JOURNEY.copper} metalness={0.7} roughness={0.35} emissive={JOURNEY.copper} emissiveIntensity={0.55} />
        </instancedMesh>
        <group ref={frame}>
          {EDGES.map(({ at, rotation }, i) => (
            // Drawn on top of the atoms, so the whole cell outline can be seen.
            <mesh key={i} position={at} rotation={rotation} renderOrder={2}>
              <cylinderGeometry args={[0.022, 0.022, 1, 8]} />
              <meshBasicMaterial color={JOURNEY.verdigris} depthTest={false} transparent toneMapped={false} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}

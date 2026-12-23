"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Color, Group, InstancedMesh, MathUtils, Matrix4, Vector3 } from "three";
import { useFrame } from "@react-three/fiber";
import { JOURNEY } from "../copperSettings";
import { NUCLEUS_RMS, type View } from "./view";

const PROTONS = 29;
const TOTAL = 65; // copper-65; copper-63 hides the last two

// Pull balls towards the center, shake them, and push overlapping ones apart
// until they pack into a tight ball.
function packBalls() {
  const golden = Math.PI * (3 - Math.sqrt(5));
  const direction = (i: number, out: Vector3) => {
    const y = 1 - (2 * ((i * 0.7548777) % 1));
    const flat = Math.sqrt(1 - y * y);
    return out.set(flat * Math.cos(i * golden), y, flat * Math.sin(i * golden));
  };
  const balls = Array.from({ length: TOTAL }, (_, i) =>
    direction(i + 1, new Vector3()).multiplyScalar(5 * Math.cbrt((i + 1) / TOTAL)),
  );
  const gap = new Vector3();
  const ROUNDS = 260;
  for (let round = 0; round < ROUNDS; round++) {
    const shake = 0.35 * Math.max(0, 1 - round / (ROUNDS * 0.7));
    balls.forEach((ball, i) => {
      ball.multiplyScalar(0.96).addScaledVector(direction(i * 7 + round * 13 + 1, gap), shake);
    });
    for (let pass = 0; pass < 6; pass++)
      for (let a = 0; a < TOTAL; a++)
        for (let b = a + 1; b < TOTAL; b++) {
          gap.subVectors(balls[a], balls[b]);
          const overlap = 2 - gap.length();
          if (overlap <= 0) continue;
          gap.setLength(overlap / 2);
          balls[a].add(gap);
          balls[b].sub(gap);
        }
  }
  // Scale so the average (rms) radius matches the measured one. Each ball has
  // radius 1 so far, and adds 3/5 of its own radius squared.
  const spread = balls.reduce((sum, ball) => sum + ball.lengthSq(), 0) / TOTAL + 3 / 5;
  const radius = NUCLEUS_RMS / Math.sqrt(spread);
  for (const ball of balls) ball.multiplyScalar(radius);

  // The two extra neutrons go on the side facing the viewer.
  const facing = [...balls].sort((a, b) => b.z + 0.3 * b.y - (a.z + 0.3 * a.y));
  const extra = [facing[0], facing.find((ball) => ball.distanceTo(facing[0]) > radius * 3) ?? facing[1]];
  const others = balls.filter((ball) => !extra.includes(ball));
  // Mix protons and neutrons evenly through the ball.
  const kind = others.map((_, i) => Math.floor(((i + 1) * PROTONS) / 63) > Math.floor((i * PROTONS) / 63));
  return { radius, balls: [...others, ...extra], kind };
}

export default function NucleusLevel({ view, extraNeutrons, onReady }: { view: View; extraNeutrons: boolean; onReady: (level: number) => void }) {
  const group = useRef<Group>(null);
  const mesh = useRef<InstancedMesh>(null);
  const added = useRef(-1);
  const { radius, balls, kind } = useMemo(() => packBalls(), []);

  useEffect(() => onReady(3), [onReady]);
  useLayoutEffect(() => view.redraw(), [view, extraNeutrons]);
  useLayoutEffect(() => {
    const color = new Color();
    balls.forEach((_, i) =>
      mesh.current!.setColorAt(i, color.set(i >= 63 ? JOURNEY.verdigris : kind[i] ? JOURNEY.proton : JOURNEY.neutron)),
    );
    mesh.current!.instanceColor!.needsUpdate = true;
  }, [balls, kind]);

  useFrame((_, delta) => {
    group.current!.visible = view.depth() > 2.15;
    group.current!.scale.setScalar(view.scaleOf(3));

    const goal = extraNeutrons ? 1 : 0;
    const before = added.current;
    if (before === goal) return;
    let next = before < 0 || view.isReduced() ? goal : MathUtils.damp(before, goal, 5, Math.min(delta, 0.05));
    if (Math.abs(next - goal) < 0.002) next = goal;
    const matrix = new Matrix4();
    const at = new Vector3();
    balls.forEach((ball, i) => {
      const extra = i >= 63;
      // The extra neutrons fly in from outside.
      at.copy(ball).multiplyScalar(extra ? 1 + 1.2 * (1 - next) : 1);
      const size = extra ? next : 1;
      mesh.current!.setMatrixAt(i, matrix.makeScale(size, size, size).setPosition(at));
    });
    mesh.current!.instanceMatrix.needsUpdate = true;
    added.current = next;
    if (next !== goal) view.redraw();
  });

  return (
    <group ref={group} visible={false}>
      <instancedMesh ref={mesh} args={[undefined, undefined, TOTAL]} frustumCulled={false}>
        <sphereGeometry args={[radius, 40, 26]} />
        <meshStandardMaterial roughness={0.45} metalness={0.05} />
      </instancedMesh>
    </group>
  );
}

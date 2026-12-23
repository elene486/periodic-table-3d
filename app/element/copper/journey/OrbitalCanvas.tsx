"use client";

import { useEffect, useMemo, useRef } from "react";
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, Group, MathUtils, SRGBColorSpace } from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { JOURNEY } from "../copperSettings";
import ConnectionWatch from "./ConnectionWatch";
import { ORBITAL_SHAPES, type Kind } from "./orbitals";

const AROUND = 128;
const DOWN = 80;
/** Chemists point z up. In our 3D space, y is up. */
const AXES = [
  { name: "x", at: [0, 0, 1] },
  { name: "y", at: [1, 0, 0] },
  { name: "z", at: [0, 1, 0] },
] as const;

/** A ball made of points we can push in and out. Points at the seam are shared, so it stays smooth. */
function buildBall() {
  const directions: number[] = [];
  for (let j = 0; j <= DOWN; j++)
    for (let i = 0; i < AROUND; i++) {
      const a = (j / DOWN) * Math.PI;
      const b = (i / AROUND) * 2 * Math.PI;
      directions.push(Math.sin(a) * Math.sin(b), Math.cos(a), Math.sin(a) * Math.cos(b));
    }
  const triangles: number[] = [];
  for (let j = 0; j < DOWN; j++)
    for (let i = 0; i < AROUND; i++) {
      const [a, b] = [j * AROUND + i, j * AROUND + ((i + 1) % AROUND)];
      triangles.push(a, a + AROUND, b, b, a + AROUND, b + AROUND);
    }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(directions.length), 3));
  geometry.setAttribute("color", new BufferAttribute(new Float32Array(directions.length), 3));
  geometry.setIndex(triangles);
  return { geometry, directions, radii: new Float32Array(directions.length / 3) };
}

/** `all` adds the shapes one by one. Phase has no meaning for the sum, so it gets one color. */
function Orbital({ kind, index, all, still }: { kind: Kind; index: number; all: boolean; still: boolean }) {
  const ball = useMemo(() => buildBall(), []);
  const parts = useRef(ball);
  const invalidate = useThree((state) => state.invalidate);
  const clock = useRef({ seconds: 0, fresh: true });

  useEffect(() => {
    clock.current.seconds = 0;
    invalidate();
  }, [kind, index, all, invalidate]);
  useEffect(() => () => ball.geometry.dispose(), [ball]);

  useFrame((_, delta) => {
    const c = clock.current;
    const shapes = ORBITAL_SHAPES[kind];
    const end = all ? shapes.length * 0.7 : 0.8;
    if (c.seconds >= end && !c.fresh) return;
    c.seconds = still ? end : Math.min(end, c.seconds + Math.min(delta, 0.05));

    const { geometry, directions, radii } = parts.current;
    const position = geometry.attributes.position as BufferAttribute;
    const color = geometry.attributes.color as BufferAttribute;
    const plus = new Color(JOURNEY.copper);
    const minus = new Color(JOURNEY.verdigris);
    const sum = new Color(JOURNEY.hotCopper);
    const follow = still || c.fresh || c.seconds === end ? 1 : 1 - Math.exp(-9 * Math.min(delta, 0.05));
    for (let i = 0; i < radii.length; i++) {
      const [dx, dy, dz] = [directions[3 * i], directions[3 * i + 1], directions[3 * i + 2]];
      let size = 0;
      let wave = 0;
      if (all)
        shapes.forEach((shape, n) => {
          size += shape.wave(dz, dx, dy) ** 2 * MathUtils.smoothstep(c.seconds / 0.7, n, n + 0.9);
        });
      else {
        wave = shapes[index].wave(dz, dx, dy);
        size = wave * wave;
      }
      radii[i] += ((size / shapes.length) * (kind === "s" ? 0.85 : 1.15) - radii[i]) * (all ? 1 : follow);
      position.setXYZ(i, dx * radii[i], dy * radii[i], dz * radii[i]);
      const tint = all ? sum : wave < 0 ? minus : plus;
      color.setXYZ(i, tint.r, tint.g, tint.b);
    }
    position.needsUpdate = true;
    color.needsUpdate = true;
    geometry.computeVertexNormals();
    c.fresh = false;
    if (c.seconds < end) invalidate();
  });

  return (
    <mesh geometry={ball.geometry} frustumCulled={false}>
      <meshStandardMaterial vertexColors roughness={0.5} side={DoubleSide} />
    </mesh>
  );
}

function AxisLetter({ name, at }: { name: string; at: readonly [number, number, number] }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const pen = canvas.getContext("2d")!;
    pen.font = "500 44px sans-serif";
    pen.fillStyle = "#cbbcb2";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText(name, 32, 32);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }, [name]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <sprite position={[at[0] * 1.32, at[1] * 1.32, at[2] * 1.32]} scale={0.26}>
      <spriteMaterial map={texture} transparent />
    </sprite>
  );
}

function Turning({ turn, children }: { turn: { yaw: number; pitch: number }; children: React.ReactNode }) {
  const group = useRef<Group>(null);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    group.current!.rotation.set(turn.pitch, turn.yaw, 0);
    invalidate();
  }, [turn, invalidate]);
  return <group ref={group}>{children}</group>;
}

export default function OrbitalCanvas(props: { kind: Kind; index: number; all: boolean; still: boolean; turn: { yaw: number; pitch: number }; onLost: () => void }) {
  const { turn, onLost, ...orbital } = props;
  return (
    <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [0, 0, 4.7], fov: 35 }} style={{ pointerEvents: "none" }}>
      <ConnectionWatch onLost={onLost} />
      <ambientLight intensity={1.1} />
      <directionalLight position={[-2, 4, 5]} intensity={2.6} />
      <Turning turn={turn}>
        <Orbital {...orbital} />
        {AXES.map(({ name, at }) => (
          <group key={name}>
            <mesh position={[0, 0, 0]} rotation={name === "x" ? [Math.PI / 2, 0, 0] : name === "y" ? [0, 0, Math.PI / 2] : [0, 0, 0]}>
              <cylinderGeometry args={[0.006, 0.006, 2.4, 6]} />
              <meshBasicMaterial color="#cbbcb2" transparent opacity={0.45} />
            </mesh>
            <AxisLetter name={name} at={at} />
          </group>
        ))}
      </Turning>
    </Canvas>
  );
}

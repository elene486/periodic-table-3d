"use client";

import { useEffect, useRef } from "react";
import { JOURNEY } from "../copperSettings";
import { ORBITAL_SHAPES, type Kind } from "./orbitals";

const AROUND = 60;
const DOWN = 40;
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const [PLUS, MINUS, SUM] = [JOURNEY.copper, JOURNEY.verdigris, JOURNEY.hotCopper].map(rgb);

type Point = [number, number, number];

/** The same shapes as OrbitalCanvas, painted without the graphics card. */
export default function FlatOrbital({ kind, index, all, turn }: { kind: Kind; index: number; all: boolean; turn: { yaw: number; pitch: number } }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current!;
    function paint() {
      const { clientWidth: width, clientHeight: height } = element;
      const sharp = Math.min(2, window.devicePixelRatio);
      element.width = width * sharp;
      element.height = height * sharp;
      const pen = element.getContext("2d")!;
      pen.setTransform(sharp, 0, 0, sharp, width * sharp / 2, height * sharp / 2);
      const unit = height * 0.34;
      const [cy, sy, cp, sp] = [Math.cos(turn.yaw), Math.sin(turn.yaw), Math.cos(turn.pitch), Math.sin(turn.pitch)];
      // Chemists point z up. On screen, y is up and z comes towards us.
      const place = (x: number, y: number, z: number): Point => {
        const [across, up, near] = [y * cy + x * sy, z, x * cy - y * sy];
        return [across, up * cp - near * sp, up * sp + near * cp];
      };

      const shapes = ORBITAL_SHAPES[kind];
      const points: { at: Point; wave: number }[] = [];
      for (let j = 0; j <= DOWN; j++)
        for (let i = 0; i <= AROUND; i++) {
          const [a, b] = [(j / DOWN) * Math.PI, (i / AROUND) * 2 * Math.PI];
          const [x, y, z] = [Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)];
          const wave = all ? 1 : shapes[index].wave(x, y, z);
          const size = all ? shapes.reduce((sum, shape) => sum + shape.wave(x, y, z) ** 2, 0) : wave * wave;
          const r = (size / shapes.length) * (kind === "s" ? 0.85 : 1.15);
          points.push({ at: place(x * r, y * r, z * r), wave });
        }

      type Piece = { near: number; draw: () => void };
      const pieces: Piece[] = [];
      for (let j = 0; j < DOWN; j++)
        for (let i = 0; i < AROUND; i++) {
          const k = j * (AROUND + 1) + i;
          const corners = [points[k], points[k + 1], points[k + AROUND + 2], points[k + AROUND + 1]];
          const [a, b, c, d] = corners.map((corner) => corner.at);
          // Which way this piece faces, for the light.
          const [u, v] = [c.map((n, m) => n - a[m]), d.map((n, m) => n - b[m])];
          const facing = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
          const long = Math.hypot(...facing);
          if (long < 1e-9) continue;
          const side = facing[2] < 0 ? -1 : 1;
          const light = Math.max(0, (side * (-0.3 * facing[0] + 0.6 * facing[1] + 0.74 * facing[2])) / long);
          const tint = all ? SUM : corners.reduce((sum, corner) => sum + corner.wave, 0) < 0 ? MINUS : PLUS;
          const color = `rgb(${tint.map((n) => Math.round(n * (0.42 + 0.62 * light))).join(" ")})`;
          pieces.push({
            near: a[2] + b[2] + c[2] + d[2],
            draw() {
              pen.beginPath();
              for (const [x, y] of [a, b, c, d]) pen.lineTo(x * unit, -y * unit);
              pen.closePath();
              pen.fillStyle = pen.strokeStyle = color;
              pen.lineWidth = 0.7;
              pen.fill();
              pen.stroke();
            },
          });
        }

      // The axes, in short pieces, so the shape can hide parts of them.
      const axes = [["x", 1, 0, 0], ["y", 0, 1, 0], ["z", 0, 0, 1]] as const;
      for (const [name, x, y, z] of axes) {
        for (let i = -20; i < 20; i++) {
          const [from, to] = [i, i + 1].map((n) => place((x * n * 1.2) / 20, (y * n * 1.2) / 20, (z * n * 1.2) / 20));
          pieces.push({
            near: 2 * (from[2] + to[2]),
            draw() {
              pen.beginPath();
              pen.moveTo(from[0] * unit, -from[1] * unit);
              pen.lineTo(to[0] * unit, -to[1] * unit);
              pen.strokeStyle = "rgb(203 188 178 / 0.5)";
              pen.lineWidth = 1;
              pen.stroke();
            },
          });
        }
        const end = place(x * 1.32, y * 1.32, z * 1.32);
        pieces.push({
          near: 4 * end[2],
          draw() {
            pen.fillStyle = "#cbbcb2";
            pen.font = "500 14px sans-serif";
            pen.textAlign = "center";
            pen.textBaseline = "middle";
            pen.fillText(name, end[0] * unit, -end[1] * unit);
          },
        });
      }
      pieces.sort((a, b) => a.near - b.near).forEach((piece) => piece.draw());
    }
    const resize = new ResizeObserver(paint);
    resize.observe(element);
    return () => resize.disconnect();
  }, [kind, index, all, turn]);

  return <canvas ref={canvas} className="pointer-events-none block h-full w-full" />;
}

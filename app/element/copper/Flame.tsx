"use client";

import { useEffect, useRef } from "react";

const WIDTH = 260;
const HEIGHT = 340;
const PUFFS = 90;
/** Outer and inner colors, chosen by eye to match "blue-green" and "green". */
const COLORS = [
  ["20,190,150", "120,255,215"],
  ["40,185,60", "170,255,140"],
];

function puff(color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const pen = canvas.getContext("2d")!;
  const glow = pen.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, `rgba(${color},0.55)`);
  glow.addColorStop(1, `rgba(${color},0)`);
  pen.fillStyle = glow;
  pen.fillRect(0, 0, 64, 64);
  return canvas;
}

/** Soft puffs of light that rise, sway and shrink. Drawn in 2D, so it is light work. */
export default function Flame({ kind }: { kind: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current!;
    const pen = element.getContext("2d")!;
    const [outer, inner] = COLORS[kind].map(puff);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function draw(seconds: number) {
      pen.setTransform(2, 0, 0, 2, 0, 0);
      pen.clearRect(0, 0, WIDTH, HEIGHT);
      // The burner, and a wire holding the sample.
      pen.fillStyle = "#5c4a41";
      pen.fillRect(WIDTH / 2 - 17, HEIGHT - 50, 34, 50);
      pen.fillStyle = "#81756e";
      pen.fillRect(WIDTH / 2 - 20, HEIGHT - 54, 40, 7);
      pen.strokeStyle = "#cbbcb2";
      pen.lineWidth = 1.5;
      pen.beginPath();
      pen.moveTo(WIDTH, HEIGHT - 96);
      pen.lineTo(WIDTH / 2 + 5, HEIGHT - 92);
      pen.stroke();

      pen.globalCompositeOperation = "lighter";
      for (const [image, tall, wide, strength] of [[outer, 235, 78, 0.2], [inner, 105, 34, 0.13]] as const)
        for (let i = 0; i < PUFFS; i++) {
          const life = (i / PUFFS + seconds * (0.75 + (i % 7) * 0.05)) % 1;
          const sway = Math.sin(seconds * 3 + life * 5) * 11 * life + Math.sin(seconds * 7 + i) * 3 * life;
          // Widest a little above the burner, then narrowing to a tip.
          const body = Math.sin(Math.PI * Math.min(1, 0.22 + life * 0.78));
          const size = wide * (0.35 + 0.65 * body);
          const x = WIDTH / 2 + sway + Math.sin(i * 12.9898) * 13 * body - size / 2;
          pen.globalAlpha = strength * (1 - life) ** 0.8 * Math.min(1, life * 8);
          pen.drawImage(image, x, HEIGHT - 60 - life * tall - size / 2, size, size * 1.35);
        }
      pen.globalAlpha = 1;
      pen.globalCompositeOperation = "source-over";
      // The sample, on top so the glow doesn't hide it.
      pen.fillStyle = "#d98a5b";
      pen.beginPath();
      pen.arc(WIDTH / 2 + 2, HEIGHT - 92, 5, 0, 7);
      pen.fill();
    }

    if (still) return draw(1.3);
    let frame = requestAnimationFrame(function tick(now) {
      draw(now / 1000);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [kind]);
  return (
    <canvas
      ref={canvas}
      width={WIDTH * 2}
      height={HEIGHT * 2}
      role="img"
      aria-label={`Animated burner flame colored ${kind ? "green" : "blue-green"} by copper`}
      className="mx-auto h-full"
    />
  );
}

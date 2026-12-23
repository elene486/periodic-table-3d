"use client";

import { useEffect, useMemo, useRef } from "react";
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Group, MathUtils, ShaderMaterial } from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { EFFECTIVE_CHARGE } from "../copperFacts";
import { JOURNEY } from "../copperSettings";
import { BOHR, placeOf, type Layout, type View } from "./view";

// Each dot is one place an electron might be found. Dots are spread using a
// simple textbook model (Slater-type orbitals) and the published pull on each
// subshell. Full subshells, and s subshells, are round, so the cloud is too.

const SUBSHELLS = [
  { name: "1s", n: 1, electrons: 2 },
  { name: "2s", n: 2, electrons: 2 },
  { name: "2p", n: 2, electrons: 6 },
  { name: "3s", n: 3, electrons: 2 },
  { name: "3p", n: 3, electrons: 6 },
  { name: "3d", n: 3, electrons: 9 },
  { name: "4s", n: 4, electrons: 2 },
] as const;

/** Typing steps: one per subshell, then the electron that moves from 4s to 3d. */
export const LAST_STEP = SUBSHELLS.length;
const STEP_SECONDS = 0.8;

const spread = SUBSHELLS.map(({ name, n }) => (n * BOHR) / EFFECTIVE_CHARGE[name]);
/** Most likely distance from the center, in picometers. */
const PEAK = SUBSHELLS.map(({ n }, i) => n * spread[i]);

// A fixed list of "random" numbers, so the cloud looks the same every visit.
function randomizer(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildCloud() {
  const random = randomizer(29);
  const distance = (shell: number) => {
    // Chance of being at distance r is r^2n × e^(-2r / spread).
    let sum = 0;
    for (let k = 0; k < 2 * SUBSHELLS[shell].n + 1; k++) sum -= Math.log(1 - random());
    return (sum * spread[shell]) / 2;
  };
  const place: number[] = [];
  const radii: number[] = [];
  const shells: number[] = [];
  SUBSHELLS.forEach(({ electrons }, shell) => {
    for (let e = 0; e < electrons; e++) {
      const moves = shell === 6 && e === 1;
      for (let i = 0; i < JOURNEY.dotsPerElectron; i++) {
        const z = random() * 2 - 1;
        const angle = random() * 2 * Math.PI;
        const flat = Math.sqrt(1 - z * z);
        place.push(flat * Math.cos(angle), z, flat * Math.sin(angle));
        const r = distance(shell);
        radii.push(r, moves ? distance(5) : r);
        shells.push(shell, moves ? 1 : 0);
      }
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(place), 3));
  geometry.setAttribute("radii", new BufferAttribute(new Float32Array(radii), 2));
  geometry.setAttribute("shell", new BufferAttribute(new Float32Array(shells), 2));
  return geometry;
}

function buildMaterial() {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uStep: { value: 0 },
      uShift: { value: 0 },
      uOpacity: { value: 1 },
      uPixels: { value: 1 },
      uCrowding: { value: 1 },
      uInner: { value: new Color(JOURNEY.hotCopper) },
      uOuter: { value: new Color(JOURNEY.copper) },
      uAccent: { value: new Color(JOURNEY.verdigris) },
    },
    vertexShader: /* glsl */ `
      attribute vec2 radii;
      attribute vec2 shell;
      uniform float uStep, uShift, uPixels, uOpacity, uCrowding;
      uniform vec3 uInner, uOuter, uAccent;
      varying vec4 vColor;
      void main() {
        float moves = shell.y;
        vec3 p = position * mix(radii.x, radii.y, uShift);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        float shown = clamp(uStep - shell.x, 0.0, 1.0);
        // The newest subshell burns brighter, then settles.
        float fresh = shown * (1.0 - clamp(uStep - shell.x - 1.0, 0.0, 1.0));
        // Inner subshells are crowded, so their dots are fainter. The outer one is
        // thin, so its dots are big and soft, like mist.
        float outer = step(5.5, shell.x) * (1.0 - moves * uShift);
        float settled = mix((0.012 + 0.012 * shell.x) * uCrowding, 0.15, outer);
        float strength = mix(settled, mix(0.4 * uCrowding, 0.2, outer), fresh) + moves * 0.3 * uShift * uCrowding;
        vec3 color = mix(uInner, uOuter, min(1.0, shell.x / 4.0));
        color = mix(color, uAccent, moves * smoothstep(0.0, 0.25, uShift));
        vColor = vec4(color, shown * strength * uOpacity);
        gl_PointSize = uPixels * mix(2.4 + fresh, 12.0, outer);
      }`,
    fragmentShader: /* glsl */ `
      varying vec4 vColor;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        gl_FragColor = vec4(vColor.rgb, vColor.a * smoothstep(0.5, 0.1, d));
        #include <colorspace_fragment>
      }`,
  });
}

export default function AtomLevel({
  view,
  layout,
  play,
  onStep,
  onReady,
}: {
  view: View;
  layout: Layout;
  /** Goes up by one each time the viewer asks to see it again. */
  play: number;
  onStep: (step: number) => void;
  onReady: (level: number) => void;
}) {
  const group = useRef<Group>(null);
  const geometry = useMemo(() => buildCloud(), []);
  const material = useMemo(() => buildMaterial(), []);
  const uniforms = useRef(material.uniforms);
  const dpr = useThree((state) => state.viewport.dpr);
  const clock = useRef({ played: -1, seconds: 0, step: -1, scale: 0 });

  useEffect(() => onReady(2), [onReady]);
  useEffect(() => view.redraw(), [view, play]);
  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);

  useFrame(({ size }, delta) => {
    const c = clock.current;
    const depth = view.depth();
    group.current!.visible = depth > 1.5 && depth < 2.95;

    const end = LAST_STEP * STEP_SECONDS + 2.4;
    const near = Math.abs(depth - 2) < 0.2;
    const skip = view.isReduced() || depth > 2.4;
    if (c.played !== play && (near || skip)) {
      c.played = play;
      c.seconds = 0;
    }
    // Skip to the finished atom without motion, or when passing by.
    if (c.played === play && skip) c.seconds = end;
    if (c.played === play && c.seconds < end) c.seconds = Math.min(end, c.seconds + Math.min(delta, 0.05));

    const steps = c.played === play ? c.seconds / STEP_SECONDS : 0;
    const shift = MathUtils.smoothstep(c.seconds, LAST_STEP * STEP_SECONDS + 0.7, end);
    const done = c.seconds >= end;
    const u = uniforms.current;
    u.uStep.value = Math.min(steps, LAST_STEP + 1);
    u.uShift.value = c.played === play ? shift : 0;
    u.uOpacity.value = 1 - MathUtils.smoothstep(depth, 2.45, 2.95);
    u.uPixels.value = dpr;
    // Dots overlap more on a small screen, so draw them fainter.
    u.uCrowding.value = Math.min(1.2, ((layout === "phone" ? placeOf(view, layout, size.width, size.height).size : size.height) / 780) ** 1.5);

    // Start close to the center and pull back as bigger subshells appear.
    const shell = Math.min(LAST_STEP - 1, Math.floor(steps));
    const wanted = Math.log(0.72 / PEAK[done ? LAST_STEP - 1 : shell]);
    if (c.scale === 0 || view.isReduced() || c.seconds === 0) c.scale = wanted;
    else c.scale = MathUtils.damp(c.scale, wanted, 5, Math.min(delta, 0.05));
    const scale = Math.exp(c.scale);
    view.setAtomScale(scale);
    group.current!.scale.setScalar(scale * view.scaleOf(2));

    const step = steps === 0 ? 0 : shift > 0.05 ? LAST_STEP + 1 : Math.min(LAST_STEP, Math.floor(steps) + 1);
    if (step !== c.step) {
      c.step = step;
      onStep(step);
    }
    if ((near && !done) || Math.abs(c.scale - wanted) > 0.001) view.redraw();
  });

  return (
    <group ref={group} visible={false}>
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}

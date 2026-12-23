import { MeshStandardMaterial } from "three";
import * as settings from "./copperSettings";

const { SHOW_PATINA, COLORS, METALNESS, ROUGHNESS, TARNISH, BUMPS, CREASES, PATINA, AGE } = settings;

// Three's standard metal material, with the copper colour, tarnish, green
// patina and fine hammered texture painted by code. Working per pixel keeps
// the surface sharp when you zoom in, with no image files to download.
// To change the look, edit copperSettings.ts. This file only does the drawing.

// Write settings as shader code, which needs a decimal point in every number.
const num = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n));
const rgb = (c: readonly number[]) => `vec3(${c.map(num).join(", ")})`;

const HELPERS = /* glsl */ `
varying vec3 vNuggetPosition;
varying float vCavity;
uniform mat3 normalMatrix;
uniform float uAge;

float nuggetHash(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}
float nuggetNoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  i += 100.0;
  return mix(
    mix(mix(nuggetHash(i), nuggetHash(i + vec3(1,0,0)), f.x),
        mix(nuggetHash(i + vec3(0,1,0)), nuggetHash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(nuggetHash(i + vec3(0,0,1)), nuggetHash(i + vec3(1,0,1)), f.x),
        mix(nuggetHash(i + vec3(0,1,1)), nuggetHash(i + vec3(1,1,1)), f.x), f.y),
    f.z);
}
// Turning each layer to a new angle hides the noise's square grid.
const mat3 nuggetTurn = mat3(0.0, 0.8, 0.6, -0.8, 0.36, -0.48, -0.6, -0.48, 0.64);
float nuggetFbm(vec3 p) {
  vec3 q = nuggetTurn * p;
  vec3 r = nuggetTurn * q;
  return 0.5 * nuggetNoise(q) + 0.3 * nuggetNoise(r * 2.13 + 11.0) + 0.2 * nuggetNoise(nuggetTurn * r * 4.41 + 27.0);
}
// Fine surface height. Detail smaller than a pixel fades out to avoid sparkle.
float nuggetHeight(vec3 p, float pixel) {
  vec3 q = nuggetTurn * p;
  vec3 r = nuggetTurn * q;
  vec3 s = nuggetTurn * r;
  float h = ${num(BUMPS.large.height)} * nuggetNoise(q * ${num(BUMPS.large.density)});
  h += ${num(BUMPS.medium.height)} * nuggetNoise(r * ${num(BUMPS.medium.density)} + 5.0) * (1.0 - smoothstep(0.2, 0.6, pixel * ${num(BUMPS.medium.density)}));
  h += ${num(BUMPS.fine.height)} * nuggetNoise(s * ${num(BUMPS.fine.density)} + 9.0) * (1.0 - smoothstep(0.2, 0.6, pixel * ${num(BUMPS.fine.density)}));
  return h;
}
`;

const SURFACE = /* glsl */ `
#include <color_fragment>
vec3 nuggetP = vNuggetPosition;
float nuggetPixel = length(fwidth(nuggetP));
float crease = smoothstep(${num(CREASES.start)}, ${num(CREASES.full)}, vCavity);

float tarnish = clamp(smoothstep(${num(TARNISH.start)}, ${num(TARNISH.full)}, nuggetFbm(nuggetP * ${num(TARNISH.density)} + 3.0)) * ${num(TARNISH.strength)} + crease * ${num(TARNISH.creaseStrength)}, 0.0, 1.0);
vec3 copper = mix(${rgb(COLORS.clean)}, ${rgb(COLORS.tarnished)}, tarnish);
copper = mix(copper, ${rgb(COLORS.crease)}, crease * ${num(COLORS.creaseStrength)});
copper *= ${num(COLORS.brightnessMin)} + ${num(COLORS.brightnessRange)} * nuggetNoise(nuggetP * ${num(COLORS.brightnessDensity)});

float patinaShape = nuggetFbm(nuggetP * ${num(PATINA.density)} + 40.0) + ${num(PATINA.raggedness)} * nuggetFbm(nuggetP * 30.0);
float patinaArea = nuggetFbm(nuggetP * 1.5 + 71.0);
float patinaLevel = patinaShape + ${num(PATINA.creaseBoost)} * crease + ${num(PATINA.clustering)} * (patinaArea - 0.5);
float patina = smoothstep(${num(PATINA.start)}, ${num(PATINA.full)}, patinaLevel) * ${SHOW_PATINA ? "1.0" : "0.0"};

// Aging: each oxide covers the one before. Some spots, and the creases, go first.
float ageHere = uAge + ${num(AGE.uneven)} * (nuggetFbm(nuggetP * 2.1 + 17.0) - 0.5 + 0.25 * crease) * smoothstep(0.0, 0.12, uAge) * (1.0 - smoothstep(0.6, 1.0, uAge));
float brownOxide = smoothstep(${num(AGE.brownAt[0])}, ${num(AGE.brownAt[1])}, ageHere) * step(0.0001, uAge);
float darkOxide = smoothstep(${num(AGE.darkAt[0])}, ${num(AGE.darkAt[1])}, ageHere);
float oxideShade = 0.7 + 0.6 * nuggetFbm(nuggetP * 9.0 + 23.0);
copper = mix(copper, ${rgb(AGE.brown)} * oxideShade, brownOxide * ${num(AGE.brownCover)});
copper = mix(copper, ${rgb(AGE.dark)} * oxideShade, darkOxide * ${num(AGE.darkCover)});
// The green spreads out from the same spots and creases as the patina above.
float green = smoothstep(${num(AGE.greenAt[0])}, ${num(AGE.greenAt[1])}, uAge);
float greenStart = mix(${num(AGE.greenFirst)}, ${num(AGE.greenStart)}, green);
float agedPatina = smoothstep(greenStart, greenStart + ${num(AGE.greenSoftness)}, patinaLevel) * step(0.0001, green);
vec3 patinaColor = mix(${rgb(PATINA.dark)}, ${rgb(PATINA.light)}, nuggetFbm(nuggetP * 24.0 + 8.0) * 1.3 - 0.15);
vec3 agedColor = mix(${rgb(AGE.greenDark)}, ${rgb(AGE.greenLight)}, clamp(nuggetFbm(nuggetP * 5.0 + 8.0) * 2.6 + nuggetFbm(nuggetP * 22.0 + 31.0) * 1.2 - 1.45 - 0.5 * crease, 0.0, 1.0));
patinaColor = mix(patinaColor, agedColor, step(patina, agedPatina) * step(0.0001, uAge));
patina = max(patina, agedPatina);

diffuseColor.rgb = mix(copper, patinaColor, patina);
`;

const ROUGHNESS_CODE = /* glsl */ `
float roughnessFactor = mix(${num(ROUGHNESS.clean)}, ${num(ROUGHNESS.tarnished)}, tarnish) + ${num(ROUGHNESS.variation)} * (nuggetNoise(nuggetP * ${num(ROUGHNESS.variationDensity)}) - 0.5);
// Broad patches, from worn and polished (-1) to dull (+1).
float roughPatch = smoothstep(0.32, 0.68, nuggetFbm(nuggetP * ${num(ROUGHNESS.patchDensity)} + 57.0)) * 2.0 - 1.0;
roughnessFactor = clamp(roughnessFactor + ${num(ROUGHNESS.patches)} * roughPatch, ${num(ROUGHNESS.smoothest)}, 1.0);
roughnessFactor = mix(roughnessFactor, ${num(AGE.brownRoughness)}, brownOxide);
roughnessFactor = mix(roughnessFactor, ${num(AGE.darkRoughness)}, darkOxide);
roughnessFactor = mix(roughnessFactor, ${num(PATINA.roughness)}, patina);
`;

const METALNESS_CODE = /* glsl */ `
float metalnessFactor = metalness * mix(mix(1.0, ${num(AGE.brownMetal)}, brownOxide), ${num(AGE.darkMetal)}, darkOxide) * (1.0 - patina);
`;

const BUMPS_CODE = /* glsl */ `
#include <normal_fragment_maps>
{
  float e = max(0.0025, nuggetPixel * 0.7);
  float h0 = nuggetHeight(nuggetP, nuggetPixel);
  vec3 slope = vec3(
    nuggetHeight(nuggetP + vec3(e, 0.0, 0.0), nuggetPixel) - h0,
    nuggetHeight(nuggetP + vec3(0.0, e, 0.0), nuggetPixel) - h0,
    nuggetHeight(nuggetP + vec3(0.0, 0.0, e), nuggetPixel) - h0) / e;
  slope = normalMatrix * slope;
  slope -= normal * dot(slope, normal);
  normal = normalize(normal - slope);
}
`;

// Creases receive less reflected light.
const SHADING = /* glsl */ `
#include <aomap_fragment>
float nuggetShade = 1.0 - ${num(CREASES.shadow)} * smoothstep(${num(CREASES.shadowStart)}, ${num(CREASES.shadowFull)}, vCavity);
reflectedLight.indirectDiffuse *= nuggetShade;
reflectedLight.indirectSpecular *= nuggetShade;
`;

/** `age` goes from 0 (new) to 1 (100 years outside) and can change on every frame. */
export function createCopperMaterial(age: { value: number }) {
  const material = new MeshStandardMaterial({ metalness: METALNESS });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uAge = age;
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
attribute float cavity;
varying vec3 vNuggetPosition;
varying float vCavity;`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
vNuggetPosition = position;
vCavity = cavity;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${HELPERS}`)
      .replace("#include <color_fragment>", SURFACE)
      .replace("#include <roughnessmap_fragment>", ROUGHNESS_CODE)
      .replace("#include <metalnessmap_fragment>", METALNESS_CODE)
      .replace("#include <normal_fragment_maps>", BUMPS_CODE)
      .replace("#include <aomap_fragment>", SHADING);
  };
  material.customProgramCacheKey = () => `nugget-${JSON.stringify(settings)}`;
  return material;
}

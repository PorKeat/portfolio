// Rebuilds every hero character asset from the source portrait and vector mask:
//   public/character/hero-character-masked.webp  masked figure (poster / fallback)
//   public/character/hero-character-face.webp    unmasked figure (revealed on hover)
//   public/character/hero-mask.webp              mask-only RGBA layer (pixel-dissolves in 3D)
// usage: node design/tools/prepare-character.mjs
import { execFileSync } from "node:child_process";
import { readFileSync, statSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = dirname(fileURLToPath(import.meta.url));
const design = resolve(here, "..");
const root = resolve(design, "..");
const out = (f) => resolve(design, "out", f);
const tools = (f) => resolve(here, f);
const node = process.execPath;

const kb = (p) => `${(statSync(p).size / 1024).toFixed(0)} KB`;

// 1. Lift the subject from the original checkerboard portrait (macOS Vision).
execFileSync("swift", [tools("cutout.swift"), resolve(design, "refs/portrait-original.jpg"), out("portrait-cutout.png")], {
  stdio: "inherit",
});

// 2. Clean the trapped checkerboard between the wispy hair strands — unmasked face.
execFileSync(node, [tools("clean-cutout2.mjs"), out("portrait-cutout.png"), out("portrait-face-clean.png")], {
  stdio: "inherit",
});

// 3. Composite the vector mask over the cutout, then clean the same hair fringe.
execFileSync(
  node,
  [tools("compose.mjs"), out("portrait-cutout.png"), resolve(design, "mask/mask.svg"), out("portrait-masked.png"), out("_preview_masked.jpg"), "#f2f0eb"],
  { stdio: "inherit" },
);
execFileSync(node, [tools("clean-cutout2.mjs"), out("portrait-masked.png"), out("portrait-masked-clean2.png")], {
  stdio: "inherit",
});
rmSync(out("_preview_masked.jpg"), { force: true });

// 4. Export web assets.
const charDir = resolve(root, "public/character");
const masked = await sharp(out("portrait-masked-clean2.png"))
  .webp({ quality: 88, alphaQuality: 95, effort: 6 })
  .toFile(resolve(charDir, "hero-character-masked.webp"));
const face = await sharp(out("portrait-face-clean.png"))
  .webp({ quality: 88, alphaQuality: 95, effort: 6 })
  .toFile(resolve(charDir, "hero-character-face.webp"));
const maskLayer = await sharp(readFileSync(resolve(design, "mask/mask.svg")))
  .webp({ quality: 90, alphaQuality: 96, effort: 6 })
  .toFile(resolve(charDir, "hero-mask.webp"));

console.log(
  `hero-character-masked.webp ${masked.width}x${masked.height} ${kb(resolve(charDir, "hero-character-masked.webp"))}` +
    `\nhero-character-face.webp ${face.width}x${face.height} ${kb(resolve(charDir, "hero-character-face.webp"))}` +
    `\nhero-mask.webp ${maskLayer.width}x${maskLayer.height} ${kb(resolve(charDir, "hero-mask.webp"))}`,
);

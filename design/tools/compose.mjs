// Composite the vector mask over the cutout/portrait and emit previews.
// usage: node compose.mjs <base.png|jpg> <mask.svg> <out.png> <preview.jpg> [bg]
import sharp from "sharp";
import { readFileSync } from "node:fs";

const [, , basePath, maskPath, outPath, previewPath, bg = "#d9d2c5"] = process.argv;
const maskSvg = readFileSync(maskPath);

const meta = await sharp(basePath).metadata();
const base = sharp(basePath);
const overlay = Buffer.from(maskSvg);
const composed = await base
  .composite([{ input: overlay, top: 0, left: 0 }])
  .png()
  .toBuffer();
await sharp(composed).toFile(outPath);

const { width, height } = meta;
await sharp({ create: { width, height, channels: 3, background: bg } })
  .composite([{ input: composed }])
  .jpeg({ quality: 88 })
  .toFile(previewPath);
console.log("wrote", outPath, previewPath);

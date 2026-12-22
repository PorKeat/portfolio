// Builds the 404 oni avatar WebP from the user-provided masked portrait.
// Source: design/refs/avatar-oni-mask.png (avatar in a full crimson/obsidian oni mask).
import sharp from "sharp";
import { statSync } from "node:fs";

const source = "design/refs/avatar-oni-mask.png";
const meta = await sharp(source).metadata();
if (!meta.width || !meta.height) throw new Error("Could not read source dimensions");

// Centre-crop to the 4:5 frame used by the 404 figure, then resize to 880×1100.
const ratio = 4 / 5;
const height = Math.min(meta.height, Math.round(meta.width / ratio));
const width = Math.round(height * ratio);
const left = Math.round((meta.width - width) / 2);
const top = Math.round((meta.height - height) / 2);

await sharp(source)
  .extract({ left, top, width, height })
  .resize(880, 1100)
  .webp({ quality: 82, effort: 6 })
  .toFile("public/character/avatar-oni.webp");

const kb = Math.round(statSync("public/character/avatar-oni.webp").size / 1024);
console.log(`wrote public/character/avatar-oni.webp 880x1100 ${kb} KB (cropped ${width}x${height} from ${meta.width}x${meta.height})`);

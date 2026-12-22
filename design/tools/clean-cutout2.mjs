// Removes baked-in checkerboard / white background trapped inside the wispy
// hair silhouette of the Vision cutout while keeping dark hair strands opaque.
// usage: node clean-cutout2.mjs <in.png> <out.png>
import sharp from "sharp";

const [, , inPath, outPath] = process.argv;

const { data, info } = await sharp(inPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height, channels } = info;
if (channels !== 4) throw new Error("expected RGBA");
const N = width * height;

const smoothstep = (e0, e1, x) => {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

// --- alpha channel as grayscale, blurred to build a "core" mask ---
const alpha0 = Buffer.alloc(N);
for (let i = 0; i < N; i++) alpha0[i] = data[i * 4 + 3];

async function blurredAlpha(sigma) {
  const res = await sharp(alpha0, { raw: { width, height, channels: 1 } })
    .blur(sigma)
    .raw()
    .toBuffer({ resolveWithObject: true });
  let buf = res.data;
  if (buf.length !== N) {
    const step = buf.length / N;
    if (!Number.isInteger(step)) throw new Error("unexpected blurred size");
    const sq = Buffer.alloc(N);
    for (let i = 0; i < N; i++) sq[i] = buf[i * step];
    buf = sq;
  }
  return buf;
}

const coreBlur = await blurredAlpha(9);
const out = Buffer.from(data);
let removed = 0;

for (let i = 0; i < N; i++) {
  const a = alpha0[i] / 255;
  if (a === 0) continue;
  const core = smoothstep(0.86, 0.985, coreBlur[i] / 255); // 1 = deep inside the silhouette
  const band = 1 - core;
  if (band <= 0.001) continue;

  const r = out[i * 4], g = out[i * 4 + 1], b = out[i * 4 + 2];
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  const lum = mx / 255;
  const sat = (mx - mn) / Math.max(mx, 1);

  const bright = smoothstep(0.68, 0.86, lum);
  const neutral = 1 - smoothstep(0.05, 0.13, sat);
  const kill = band * bright * neutral;

  if (kill > 0.01) {
    const newA = Math.round(a * (1 - kill) * 255);
    if (out[i * 4 + 3] !== newA) removed++;
    out[i * 4 + 3] = newA;
  }
}

await sharp(out, { raw: { width, height, channels: 4 } }).png().toFile(outPath);
console.log("wrote", outPath, "adjusted pixels:", removed);

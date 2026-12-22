// Renders a labelled coordinate grid over an image region for precise vector alignment.
// usage: node grid.mjs <in> <out> [x y w h] [step] [scale]
import sharp from "sharp";

const [, , input, output, xs = "0", ys = "0", ws = "1254", hs = "1254", ss = "50", sc = "1"] =
  process.argv;
const x0 = +xs, y0 = +ys, w = +ws, h = +hs, step = +ss, scale = +sc;

let lines = "";
for (let x = Math.ceil(x0 / step) * step; x <= x0 + w; x += step) {
  const major = x % (step * 2) === 0;
  lines += `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y0 + h}" stroke="${major ? "#00e5ff" : "#00e5ff"}" stroke-opacity="${major ? 0.55 : 0.28}" stroke-width="1"/>`;
  lines += `<text x="${x + 3}" y="${y0 + 16}" font-family="monospace" font-size="16" fill="#ff2d95" font-weight="bold">${x}</text>`;
}
for (let y = Math.ceil(y0 / step) * step; y <= y0 + h; y += step) {
  const major = y % (step * 2) === 0;
  lines += `<line x1="${x0}" y1="${y}" x2="${x0 + w}" y2="${y}" stroke="#00e5ff" stroke-opacity="${major ? 0.55 : 0.28}" stroke-width="1"/>`;
  lines += `<text x="${x0 + 4}" y="${y - 3}" font-family="monospace" font-size="16" fill="#ff2d95" font-weight="bold">${y}</text>`;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x0} ${y0} ${w} ${h}">${lines}</svg>`;
const base = sharp(input).extract({ left: x0, top: y0, width: w, height: h });
const buf = await base.composite([{ input: Buffer.from(svg) }]).png().toBuffer();
await sharp(buf).resize(Math.round(w * scale), Math.round(h * scale)).png().toFile(output);
console.log("wrote", output);

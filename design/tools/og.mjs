// Builds public/og.jpg (1200x630) from the masked character + an SVG poster.
import sharp from "sharp";
import { readFileSync } from "node:fs";

const W = 1200, H = 630;
const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#f2f0eb"/>
  <!-- top bar -->
  <g transform="translate(56,42)">
    <rect width="34" height="34" rx="9" fill="#0d0e11"/>
    <path d="M9 9.5 H25 L26.3 15.6 L22.8 20.8 L17 25.4 L11.2 20.8 L7.7 15.6 Z" fill="#f2f0eb"/>
    <path d="M11.2 15 L14.6 16.4 L16.4 15.5 M22.8 15 L19.4 16.4 L17.6 15.5" stroke="#ff4a1c" stroke-width="2" stroke-linecap="round" fill="none"/>
    <text x="46" y="23" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="18" font-weight="600" fill="#0d0e11">Seng Porkeat</text>
    <text x="168" y="23" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="18" font-weight="500" fill="#6b675f">/ Alex KGM</text>
  </g>
  <text x="1144" y="66" text-anchor="end" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="17" font-weight="500" fill="#6b675f">sengporkeat.com</text>

  <!-- headline -->
  <g font-family="Impact, Haettenschweiler, Arial Narrow, Helvetica Neue, sans-serif" font-weight="700" fill="#0d0e11" letter-spacing="-1">
    <text x="52" y="292" font-size="152">SENG</text>
    <text x="52" y="424" font-size="152">PORKEAT</text>
  </g>

  <!-- role lines -->
  <rect x="56" y="482" width="44" height="5" fill="#ff4a1c"/>
  <text x="56" y="526" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="24" font-weight="600" fill="#0d0e11">DevOps &amp; Cloud Engineer</text>
  <text x="56" y="556" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="18" font-weight="500" fill="#6b675f">Kubernetes tooling · CI/CD engines · secret managers</text>
  <text x="56" y="592" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="17" font-weight="600" fill="#c9320b">Phnom Penh, Cambodia · 137 public repositories on GitHub</text>

  <!-- accent tick -->
  <rect x="0" y="0" width="12" height="${H}" fill="#ff4a1c"/>
</svg>`;

const character = readFileSync("public/character/hero-character-masked.webp");
const charMeta = await sharp(character).metadata();
const charHeight = 606;
const charWidth = Math.round((charMeta.width / charMeta.height) * charHeight);

const base = await sharp(Buffer.from(svg)).png().toBuffer();

await sharp(base)
  .composite([
    {
      input: await sharp(character).resize(charWidth, charHeight).toBuffer(),
      left: W - charWidth - 10,
      top: H - charHeight + 18,
    },
  ])
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile("public/og.jpg");
console.log("wrote public/og.jpg");

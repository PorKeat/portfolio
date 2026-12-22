// Builds public/og.jpg (1200x630) from the masked character + an SVG poster.
import sharp from "sharp";
import { readFileSync } from "node:fs";

const W = 1200, H = 630;
const MARK_X = 54, MARK_Y = 40, MARK_SIZE = 38;
const github = JSON.parse(readFileSync("src/data/github.generated.json", "utf8"));
const repoCount = github.totals?.repos ?? 0;

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#f2f0eb"/>
  <!-- top bar: brand mark is composited from src/app/icon.svg -->
  <g>
    <text x="104" y="65" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="18" font-weight="600" fill="#0d0e11">Seng Porkeat</text>
    <text x="221" y="65" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="18" font-weight="500" fill="#6b675f">/ Alex KGM</text>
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
  <text x="56" y="592" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="17" font-weight="600" fill="#c9320b">Phnom Penh, Cambodia · ${repoCount} public repositories on GitHub</text>

  <!-- accent tick -->
  <rect x="0" y="0" width="12" height="${H}" fill="#ff4a1c"/>
</svg>`;

const character = readFileSync("public/character/hero-character-masked.webp");
const charMeta = await sharp(character).metadata();
const charHeight = 606;
const charWidth = Math.round((charMeta.width / charMeta.height) * charHeight);

const mark = await sharp(readFileSync("src/app/icon.svg"), { density: 1024 })
  .resize(MARK_SIZE, MARK_SIZE)
  .png()
  .toBuffer();

const base = await sharp(Buffer.from(svg)).png().toBuffer();

await sharp(base)
  .composite([
    {
      input: await sharp(character).resize(charWidth, charHeight).toBuffer(),
      left: W - charWidth - 10,
      top: H - charHeight + 18,
    },
    {
      input: mark,
      left: MARK_X,
      top: MARK_Y,
    },
  ])
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile("public/og.jpg");
console.log(`wrote public/og.jpg (${repoCount} repos, new brand mark)`);

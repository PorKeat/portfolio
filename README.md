# sengporkeat.com — editorial portfolio for Seng Porkeat (Alex KGM)

A light, editorial portfolio for **Seng Porkeat**, a DevOps & cloud engineer in Phnom Penh.
The hero pairs a 3D/WebGL masked character with the kind of layout usually reserved for magazine
covers; the work section is driven by real repositories from GitHub.

## Stack

| Layer | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| Styling | Tailwind CSS v4, shadcn/ui (Radix primitives) |
| Motion | GSAP + ScrollTrigger + SplitText, Lenis smooth scroll |
| Components | React Bits (SplitText, SpotlightCard, GlareHover, CountUp, ScrollReveal, ShinyText, ClickSpark) copied into `src/components/reactbits` |
| 3D hero | Three.js via `@react-three/fiber` + `@react-three/drei` (orthographic stage, orbital halo, pointer tilt, scroll parallax) |
| Data | GitHub GraphQL/REST through the `gh` CLI → `src/data/github.generated.json` |
| Fonts | Anton (display), Geist (text), JetBrains Mono (terminal/code) |

## Getting started

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm build && pnpm start
```

## Refreshing GitHub data

Repository counts, stars, followers, the language split and per-project stats come from GitHub.

```bash
gh auth status                 # requires the gh CLI to be logged in
node scripts/fetch-github.mjs  # rewrites src/data/github.generated.json
```

Curated project copy (taglines, highlights, stack lists) lives in `src/data/projects.ts`; site copy
lives in `src/data/site.ts`.

## Project structure

```
src/
  app/                 layout (fonts, metadata), page, globals.css (design tokens), icon.svg
  components/
    site/              hero (+ WebGL stage), nav, marquee, about, work, toolbox, contact, footer
    reactbits/         vendored React Bits components (reactbits.dev registry, TS + Tailwind)
    ui/                shadcn/ui components (button, dialog, sheet, tabs, tooltip, sonner, …)
  data/                projects.ts, site.ts, github.generated.json
  lib/                 utils (cn), scroll helpers
public/
  character/           hero-character.webp (masked cutout, transparent)
  projects/            project media (webp, 1440×900)
  og.jpg               social preview
design/                source assets & reproducible tools (not shipped)
  refs/                original portrait
  mask/mask.svg        vector half-face mask (obsidian shell, vermilion emissives)
  covers/              Inko & LynxCI editorial covers (SVG → webp)
  tools/               cutout.swift (Vision subject lift), compose.mjs, clean-cutout2.mjs, og.mjs
scripts/
  fetch-github.mjs     gh → src/data/github.generated.json
  shots.mjs, qa.mjs    Playwright visual / interaction QA helpers (dev only)
```

## How the hero is made

1. **Portrait → cutout.** The original illustration (`design/refs/portrait-original.jpg`) is lifted
   from its baked-in checkerboard with macOS Vision (`design/tools/cutout.swift`), then
   `design/tools/clean-cutout2.mjs` removes the light checkerboard trapped between the wispy hair
   strands while keeping dark strands opaque.
2. **Mask.** `design/mask/mask.svg` is a hand-built vector half-face mask aligned to the illustration:
   faceted obsidian plates, vent slits, vermilion chevrons and a bridge badge. `compose.mjs`
   composites it over the cutout to produce `public/character/hero-character.webp` (≈112 KB, alpha).
3. **Stage.** `src/components/site/hero-stage.tsx` renders the cutout on an orthographic R3F canvas
   with an orbital ring halo, ground shadow, pointer-driven tilt and a gentle idle float. The static
   `<Image>` poster sits underneath and is the fallback for reduced motion, no WebGL or no JS.
4. **Motion.** `hero.tsx` runs the GSAP intro (nav, SplitText name, meta, CTAs, stage) and scrub
   parallax; Lenis is wired into the GSAP ticker in `smooth-scroll.tsx`.

Ruby-red accent note: the brand accent `#ff4a1c` is used for fields/shapes with ink text on top
(5.7:1), and `--brand-deep` `#c9320b` for accent-coloured text on paper (4.6:1).

## Accessibility & performance notes

- `prefers-reduced-motion`: Lenis, GSAP intros, ScrollTrigger reveals, React Bits animations and the
  WebGL stage are skipped; the static poster and all content remain.
- Keyboard: skip link, visible focus rings, Radix dialogs/sheets/tabs with titles and labels.
- Hero image is ~112 KB WebP with alpha; project media are 32–41 KB WebP at 1440×900.
- No contact backend: the form composes a `mailto:` draft; the email can be copied with one click.

## Deploy

Static-friendly Next.js app; deploy to Vercel (or any Node host). Point `sengporkeat.com` at it after
replacing the previous `Resonance` build. `metadataBase` and canonical URLs assume `https://sengporkeat.com`.

## Credits

- Portrait & character concept: provided by Seng Porkeat; mask vector and composite by this project.
- Project visuals: screenshots/marketing art from the KubeView, nexora, Orbitask and Shachi
  repositories; Inko and LynxCI covers drawn for this site (`design/covers`).
- React Bits components © their authors (reactbits.dev), vendored under `src/components/reactbits`.

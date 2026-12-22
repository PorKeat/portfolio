# sengporkeat.com — editorial portfolio for Seng Porkeat (Alex KGM)

A light, editorial portfolio for **Seng Porkeat**, a DevOps & cloud engineer in Phnom Penh.
The hero pairs a 3D/WebGL masked character with the kind of layout usually reserved for magazine
covers; the work section is driven by real repositories from GitHub.

## Stack

| Layer | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| Styling | Tailwind CSS v4, shadcn/ui (Radix primitives) |
| Motion | GSAP + ScrollTrigger; hero name rises with pure CSS characters; Lenis smooth scroll (desktop, lazy-loaded) |
| Components | React Bits (SpotlightCard, GlareHover, ScrollReveal, ShinyText, ClickSpark), a lightweight GSAP CountUp, and shadcn/ui primitives |
| 3D hero | Three.js via `@react-three/fiber` + `@react-three/drei` (orthographic stage with separate face + mask layers, orbital halo, pointer tilt, scroll-driven parallax) |
| Data | GitHub GraphQL/REST through the `gh` CLI → `src/data/github.generated.json` (profile, repos, languages, latest commits, contribution calendar) |
| Command palette | shadcn `Command` (cmdk) inside a Dialog — `⌘K` / `Ctrl+K` |
| Fonts | Anton (display), Geist (text), JetBrains Mono (terminal/code) |

## Getting started

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm build && pnpm start
```

## Refreshing GitHub data

Repository counts, stars, followers, the language split, the latest commit per flagship repo, the
contribution heatmap and per-project stats come from GitHub.

```bash
gh auth status                 # requires the gh CLI to be logged in
node scripts/fetch-github.mjs  # rewrites src/data/github.generated.json
```

Curated project copy (taglines, highlights, stack lists) lives in `src/data/projects.ts`; site copy
lives in `src/data/site.ts`.

## Project structure

```
src/
  app/                 layout (fonts, metadata, robots, manifest), page, not-found, robots.ts,
                       sitemap.ts, manifest.ts, globals.css (design tokens), icon.svg, apple-icon.png
  components/
    site/              hero (+ WebGL stage), nav, marquee, about, work, toolbox, contact, footer
    reactbits/         vendored React Bits components (reactbits.dev registry, TS + Tailwind)
    ui/                shadcn/ui components (button, dialog, sheet, tabs, tooltip, sonner, …)
  app/api/contact/     POST route: validation, honeypot/rate limit, Resend → FormSubmit delivery
  data/                projects.ts, site.ts, github.generated.json
  lib/                 utils (cn), scroll helpers, notify (lazy sonner toasts)
public/
  character/           hero-character-masked.webp (poster/fallback), hero-character-face.webp
                       (unmasked face), hero-mask.webp (mask-only RGBA layer),
                       avatar-oni.webp (404 full crimson/obsidian oni-mask glitch avatar, 880×1100)
  projects/            project media (webp, 1440×900)
  seng-porkeat-cv.pdf  downloadable CV (linked from hero, contact, footer, palette)
  og.jpg               social preview (1200×630, new brand mark + live repo count)
  icon-192.png, icon-512.png  PWA manifest icons
  icon.svg, apple-icon.png    favicon + iOS home-screen icon
design/                source assets & reproducible tools (not shipped)
  refs/                original portrait, avatar-oni-mask.png (user-provided avatar in a full
                       crimson/obsidian oni mask — source for the 404 figure)
  mask/mask.svg        vector half-face mask (obsidian shell, vermilion emissives)
  raw-projects/        source screenshots (KubeView, Nexora, Shachi, Orbitask app, Inko live /app,
                       LynxCI local workspace)
  tools/               prepare-character.mjs (rebuilds every hero asset), cutout.swift (Vision
                       subject lift), compose.mjs, clean-cutout2.mjs, og.mjs,
                       prepare-oni-avatar.mjs (4:5 crop + WebP for the 404 oni avatar)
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
   composites it over the cutout. `node design/tools/prepare-character.mjs` rebuilds everything:
   - `hero-character-masked.webp` — masked figure (poster / reduced-motion / CSS fallback)
   - `hero-character-face.webp` — the same cutout without the mask
   - `hero-mask.webp` — mask-only RGBA at the same 1254×1254 canvas
3. **Stage.** `src/components/site/hero-stage.tsx` renders the face texture on one plane and the
   mask layer on a second plane in front, plus an ember-glow orbital halo (tapered main arc with a
   shoulder gap, dotted inner orbit, fine upper-left accent arc, warm bloom), orbiting ember /
   ink-satellite / pixel-diamond markers and the ground shadow. The mask
   material is a custom **pixel-dissolve shader** (`MASK_FRAGMENT`): on hover (or tap / click /
   keyboard toggle) the mask breaks into a 72×72 grid of square cells that shrink, drift upward
   with a diagonal sweep plus per-cell randomness, burn vermilion at their edges and linger as a
   few accent embers before vanishing — revealing the face plane underneath. Leaving the figure
   runs the same shader in reverse, reassembling the mask pixel by pixel. Without WebGL or with
   reduced motion the static images crossfade by CSS instead. The keyboard/touch/hover control is
   a real `<button>` hotspot over the head with `aria-pressed`.
4. **Motion.** The hero name rises character by character in pure CSS (`.hero-char` delays, no
   runtime plugin). `hero.tsx` runs the GSAP intro (nav, meta, CTAs, stage), then one
   scrubbed master `ScrollTrigger` timeline per breakpoint: "SENG"/"PORKEAT", meta rows, stats rail,
   pill and the figure wrapper each leave the viewport at their own speed. The same trigger writes
   `0..1` progress into a ref the canvas reads every frame, so the halo expands/spins and the
   figure leans in sync with the DOM. `marquee.tsx` accelerates with scroll velocity and eases back.
   The intro and the scrub tweens both use explicit `fromTo` values (the scrub fromValues are the
   resting, visible hero and render with `immediateRender: false`; the stage exit only touches the
   parallax wrapper), so rewinding or landing at progress 0 always restores the visible hero no
   matter how fast you scroll back. When the page is reloaded mid-scroll the intro is skipped and
   the scrub takes over immediately.
5. **Section parallax.** Work cards drift their screenshots inside the browser frame and move the
   heading against its intro column; Toolbox and Contact use the same opposing-drift pattern
   (`gsap.matchMedia`, desktop amplitudes only). Everything is transform/opacity only and skipped
   under `prefers-reduced-motion`.

## Sections (top to bottom)

1. **Hero** — editorial name + masked 3D figure (see above).
2. **Marquee** — scroll-velocity tech ticker.
3. **About** — scrub-revealed statement, terminal card, fact sheet, education.
4. **Always on. (`#status`)** — DevOps status-page band on `paper-deep`: dark console card with a
   live Phnom Penh clock (GMT+7), current availability, the latest commit per flagship repo
   (linkable), and "currently building" chips; beside it a **Latest commits** feed and a **GitHub
   contribution heatmap** (367 real days, vermilion quartiles, SVG cells that pop in as a wave).
5. **Selected work (`#work`)** — dark field with filterable SpotlightCards and case-study dialogs.
6. **How I ship (`#process`)** — a pinned horizontal GSAP scene (desktop) with four steps —
   *Understand → Architect → Build → Operate* — each with a real artefact (one-line briefs, the
   KubeView layer stack, build surfaces, a CI pipeline). Scroll scrubs the track with a hold on
   each step, a progress rail, and step labels that light up as you move. On tablet/mobile and
   under reduced motion the panels stack and reveal in place.
7. **Toolbox (`#toolbox`)** — live language split, skill groups, open-source counters.
8. **Contact (`#contact`)** — orange field, copy-email, real message form (`POST /api/contact` →
   Resend, honeypot + rate limit + mailto fallback), socials, CV download.
9. **Footer** — giant wordmark, links, back to top.

### UI polish layer

- **Navigation** (`nav.tsx`, `sticky-nav.tsx`, `nav-sheet.tsx`): the hero keeps it quiet — plain
  editorial links with a vermilion hover hairline, one text-free search button with a `⌘K` hint and a
  single "Let's talk" pill (GitHub and the alias live in the hero/footer, not the bar). After the
  hero a **floating adaptive glass pill** glides in, hides on scroll-down and returns on scroll-up.
  It switches light/dark glass over paper, ink and brand fields, slides a tint under the active
  section (`aria-current="location"`), carries a vermilion scroll-progress hairline along its base,
  and collapses to an animated two-line hamburger that opens a dark editorial drawer (`NavSheet`)
  below `lg`.
- **First-load pixel wipe** (`page-wipe.tsx`): 10×6 ink tiles peel away diagonally in pure CSS
  (~0.6s, hidden under reduced motion). A static paper **grain** (`body::after`) sits over the page
  and the orange contact field carries a faint dot grid.
- **Hero:** availability pill is a two-tone capsule (pixel mark + label + ink "Let's talk" chip, no
  green dot). The hover instruction stays quietly under the CTA on desktop (and as a tap chip on the
  stage for touch); no floating tooltip pops over the portrait. Alongside the orange "Get in touch"
  button sits a quiet outlined **Download CV** button. The halo behind the figure is an ember-glow
  orbit rather than a plain ring.
- **Marquee:** vermilion strip with ink type/stars; slows almost to a stop on hover, accelerates
  with scroll velocity and briefly reverses when scrolling back up.
- **About:** words ignite `--brand-deep` as the scrub statement passes.
- **Status band:** heatmap gains month ticks, a ring on today's cell and a cursor-following tooltip
  ("5 contributions · Dec 19, 2026").
- **Process scene:** an oversized step numeral sits fully inside each copy column above its label
  (never cropped or overlapping the artefact card), the pinned stage starts below the floating nav
  so the "How I ship" heading is never covered, artefact pieces cascade in when a step becomes
  active, incoming panels settle with a slight scale/opacity and the rail steps are buttons that
  scroll straight to that step.
- **Work:** filter buttons use a sliding pill with per-category counts; project browser frames tilt
  (~4°) with a cursor glare; the case-study dialog is an editorial split (media column / scrollable
  content) with previous/next buttons, `←`/`→` keys and a counter.
- **Headings:** every section h2 rises out of a clip (`rise-heading.tsx`), matching the hero name.
- **Contact:** form posts to `/api/contact` with Sending… / Message sent (live region) / error +
  prefilled mailto fallback states; hidden honeypot field and a 700ms submit-timing trap; submit
  button uses dark ink on brand for AA contrast on the orange field (focus rings there switch to ink).
- **Footer:** wordmark rises from a clip on scroll and **pixel-shatters into embers** on hover; the
  sign-off line shows the live Phnom Penh time + availability, and the Elsewhere list includes
  Download CV (PDF).

### Command palette (`⌘K` / `Ctrl+K`)

A global shadcn `Command` dialog mounted in `providers.tsx`:
- **Jump to** — every section anchor (smooth scroll incl. the pinned Process scene)
- **Projects** — fuzzy search the six case studies and open the existing dialog directly
  (dispatches `pf:open-project`, which `work.tsx` listens for)
- **Elsewhere** — GitHub, LinkedIn, Telegram, copy email (toast) and mailto
The nav has a visible trigger (icon-only on small screens); the palette is fully keyboard driven
(`↑ ↓`, `Enter`, `Esc`).

## Accessibility & performance notes

- **Mobile performance:** below 1280px (or coarse pointer) the WebGL hero stage never loads — the
  poster/face images crossfade in CSS from the same hover/tap state. On desktop the 3D chunk
  (`three`, R3F, drei) is dynamically imported only after load + browser idle. Lenis is desktop-only
  and lazy; the command palette, sonner toasts and Lenis are split out; `motion/react` was replaced
  by a small GSAP CountUp. Mobile Lighthouse Performance measured 92 / TBT 340ms (was 75 / 1.22s).
- `prefers-reduced-motion`: Lenis, GSAP intros, ScrollTrigger reveals/parallax, React Bits
  animations, the WebGL stage and the pinned Process scene are skipped; the static poster, all
  content, the status band and the Process panels (stacked, no pin) remain visible, and the hero
  mask still toggles on hover/tap via a CSS crossfade.
- Hover-only interactions have keyboard and touch equivalents: the hero figure is a focusable
  button (Enter/Space toggles the mask, `aria-pressed` reflects state) and tapping toggles it on
  touch devices.
- Keyboard: skip link, visible focus rings, Radix dialogs/sheets/tabs with titles and labels.
- Hero image is ~112 KB WebP with alpha; project media are 24–58 KB WebP at 1440×900.
- Contact form: `POST /api/contact` validates name/email/message, drops honeypot/speedy submissions
  silently, rate-limits 5 requests per 10 minutes per IP, and sends via **Resend** to
  `alexkgm2412@gmail.com` (override with `CONTACT_TO_EMAIL`). Required env: `RESEND_API_KEY`.
  Optional: `CONTACT_FROM_EMAIL` (defaults to `Seng Porkeat Portfolio <onboarding@resend.dev>`,
  which Resend only delivers to the account owner's inbox — verify `sengporkeat.com` in Resend and
  switch to `Seng Porkeat <contact@sengporkeat.com>` for any recipient) and `RESEND_API_URL` (for
  local mock testing). Without the key the API answers 503 and the client shows a prefilled mailto
  fallback; the email can also be copied in one click.

## SEO & sharing

- **Metadata:** unique title/description, canonical URL, Open Graph + Twitter cards, `en_US` locale,
  explicit `robots` directives (`index, follow`, large image previews, unlimited snippets), theme
  colour and iOS web-app title. `metadataBase` resolves every relative URL to `https://sengporkeat.com`.
- **Structured data:** one JSON-LD `@graph` on the home page with `WebSite`, `ProfilePage` and
  `Person` (job title, location, education, `sameAs`, `knowsAbout`, `subjectOf` → the CV PDF, image
  and contact email).
- **Crawlability:** `robots.ts` (allow all + sitemap + host), `sitemap.ts`, and `manifest.ts` with
  192/512 icons. A styled `not-found.tsx` returns HTTP 404 with `noindex`: editorial 404 copy on the
  left and a right-hand **glitch avatar** (portrait under a full crimson-and-obsidian oni mask with
  huge curved horns, burning eyes, carved cheek ridges and a fanged maw). CSS paints two RGB-split channel layers over the image with
  slice bursts, a scanline sweep, HUD chips (`SIGNAL LOST`, `IDENTITY // CORRUPTED`) and a hover
  glitch surge; reduced motion keeps a static split. The right figure scales with viewport height
  (488px wide at 1440×900) over orbit rings, corner ticks and a ghost 404; the left adds quick
  links to sections that do exist and RGB tears on the ghost numeral; a scrolling signal ticker
  bridges the content to the footer. Compact rules keep the whole page on one screen at 1280×720
  and 1024×768. Rebuild the optimized portrait with `node design/tools/prepare-oni-avatar.mjs`.
- **Icons:** `icon.svg` favicon, 180px `apple-icon.png`, 192/512 manifest icons generated from the
  same vector mark.
- **Social preview:** `node design/tools/og.mjs` rebuilds `public/og.jpg` using `src/app/icon.svg`
  and the current repo count from `src/data/github.generated.json`.
- **CV:** `public/seng-porkeat-cv.pdf` — linked from the hero, contact section, footer and the ⌘K
  palette with descriptive "Download CV (PDF)" text.

## Deploy

Live at **https://sengporkeat.com** on Vercel (team `porkeats-projects`, project `portfolio`,
Next.js preset, Node 24.x). The project is linked to `PorKeat/portfolio` `main`, so pushes to `main`
deploy automatically; manual deploy with `vercel --prod --scope porkeats-projects`.
`sengporkeat.com` is the production alias, `www.sengporkeat.com` 307-redirects to it, and the old
`Resonance` deployment remains in the project's history for rollback via `vercel rollback`.
`metadataBase` and canonical URLs assume `https://sengporkeat.com`.

## Credits

- Portrait & character concept: provided by Seng Porkeat; mask vector and composite by this project.
- Brand mark (`mask-mark.tsx`, reused as the favicon in `src/app/icon.svg`): obsidian squircle with a
  warm ember underglow, ivory folded faceplate and a continuous vermilion visor with a diamond nose.
- Project visuals: real screenshots of KubeView, Nexora, Shachi, Orbitask (the light "Demo" board,
  padded to 16:10 with its own top-bar and gradient colours), the Inko app (captured from `/app`
  with the Properties sidebar and sample board open) and **LynxCI** (captured from a local LynxCI
  run — Vue workspace served by the Go server with a local agent and a Gitea forge — showing the
  KubeView repository cockpit after real pushes, including one failed lint run; source capture at
  `design/raw-projects/lynxci-workspace.png`). Card and dialog media display every screenshot in
  full 16:10 (object-fit, no crop or zoom).
- CV: Seng Porkeat's supplied PDF (`seng-porkeat-cv.pdf`), served as-is.
- 404 oni avatar: user-provided avatar artwork in a full crimson-and-obsidian demon mask
  (`design/refs/avatar-oni-mask.png`), centre-cropped to 4:5 and optimized to WebP by
  `design/tools/prepare-oni-avatar.mjs`.
- React Bits components © their authors (reactbits.dev), vendored under `src/components/reactbits`.

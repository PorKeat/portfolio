// Dev-only visual QA helper: opens the local site in Chrome and captures
// per-section screenshots at desktop / tablet / mobile widths.
// usage: node scripts/shots.mjs [url] [widths] [--sections about,work,toolbox,contact]
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const url = process.argv[2] ?? "http://localhost:3210/";
const widths = (process.argv[3] ?? "1440,768,390").split(",").map(Number);
const outDir = resolve("design/shots");
mkdirSync(outDir, { recursive: true });

const CHROME =
  process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--hide-scrollbars"],
});

const errors = [];
for (const width of widths) {
  const height = width >= 1200 ? 900 : width >= 760 ? 1024 : 844;
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    reducedMotion: "no-preference",
  });
  const page = await context.newPage();
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`[${width}] ${msg.text().slice(0, 300)}`);
  });
  page.on("pageerror", (err) => errors.push(`[${width}] pageerror: ${String(err).slice(0, 300)}`));

  await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(2600);

  // hero
  await page.screenshot({ path: `${outDir}/w${width}-hero.png` });

  for (const id of ["about", "work", "toolbox", "contact"]) {
    const y = await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      if (!el) return -1;
      window.__lenis?.scrollTo(el, { immediate: true, force: true });
      if (!window.__lenis) el.scrollIntoView({ behavior: "instant", block: "start" });
      return Math.round(window.scrollY);
    }, `#${id}`);
    await page.waitForTimeout(1400);
    const after = await page.evaluate(() => Math.round(window.scrollY));
    console.log(`  #${id}: scrollY ${y} -> ${after}`);
    await page.screenshot({ path: `${outDir}/w${width}-${id}.png` });
  }

  // footer end
  await page.evaluate(() => {
    window.scrollTo(0, document.documentElement.scrollHeight);
    window.__lenis?.scrollTo("bottom", { immediate: true });
  });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${outDir}/w${width}-footer.png` });

  // overflow diagnostics
  const diag = await page.evaluate(() => {
    const de = document.documentElement;
    const offenders = [];
    if (de.scrollWidth > window.innerWidth + 1) {
      for (const el of document.querySelectorAll("body *")) {
        const r = el.getBoundingClientRect();
        if (r.right > window.innerWidth + 2 && r.width > 0 && getComputedStyle(el).position !== "fixed") {
          const cs = getComputedStyle(el);
          if (cs.overflowX === "visible" || cs.overflow === "visible") {
            offenders.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} right=${Math.round(r.right)}`);
          }
        }
      }
    }
    return { scrollWidth: de.scrollWidth, innerWidth: window.innerWidth, scrollHeight: de.scrollHeight, offenders: offenders.slice(0, 6) };
  });
  console.log(`width ${width}:`, JSON.stringify(diag));
  await context.close();
}

await browser.close();
console.log("console errors:", errors.length ? errors : "none");

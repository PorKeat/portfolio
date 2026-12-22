// Dev-only interaction QA: filters, case-study dialog, mobile menu, copy + form.
// usage: node scripts/qa.mjs [url]
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const url = process.argv[2] ?? "http://localhost:3210/";
const out = "design/shots";
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  args: ["--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"],
});

const errors = [];
const log = (...a) => console.log(...a);

// ---------- desktop ----------
{
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && errors.push("desktop: " + m.text().slice(0, 200)));
  page.on("pageerror", (e) => errors.push("desktop pageerror: " + String(e).slice(0, 200)));
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(1800);

  // filter: DevOps
  await page.evaluate(() => window.__lenis?.scrollTo("#work", { immediate: true, force: true }));
  await page.waitForTimeout(700);
  await page.getByRole("tab", { name: "DevOps" }).click();
  await page.waitForTimeout(900);
  log("filter DevOps → rows:", await page.locator("#work article h3").count(), await page.locator("#work article h3").allTextContents());
  await page.screenshot({ path: `${out}/qa-work-filter.png` });

  await page.getByRole("tab", { name: "Products" }).click();
  await page.waitForTimeout(900);
  log("filter Products → rows:", await page.locator("#work article h3").count(), await page.locator("#work article h3").allTextContents());
  await page.getByRole("tab", { name: "All" }).click();
  await page.waitForTimeout(500);

  // open case study dialog
  await page.locator("#work article h3 button").first().click();
  await page.waitForTimeout(600);
  const dialogTitle = await page.locator('[data-slot="dialog-content"] [data-slot="dialog-title"]').innerText();
  log("dialog title →", dialogTitle);
  await page.screenshot({ path: `${out}/qa-dialog.png` });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  log("dialog closed →", (await page.locator('[data-slot="dialog-content"]').count()) === 0);

  // copy email
  await page.evaluate(() => window.__lenis?.scrollTo("#contact", { immediate: true, force: true }));
  await page.waitForTimeout(600);
  await page.getByRole("button", { name: "Copy email address" }).click();
  await page.waitForTimeout(400);
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  log("clipboard →", clip);
  const toast = await page.locator("[data-sonner-toast]").count();
  log("toast count →", toast);

  // form fill + submit (mailto)
  await page.getByRole("textbox", { name: "Name", exact: true }).fill("QA Tester");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill("qa@example.com");
  await page.getByRole("textbox", { name: "Message", exact: true }).fill("Hello from the automated check.");
  await page.getByRole("button", { name: /Send message/ }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/qa-contact-submitted.png` });
  const nameVal = await page.getByRole("textbox", { name: "Name", exact: true }).inputValue();
  log("form reset after submit →", nameVal === "");

  // nav anchor click
  await page.evaluate(() => window.__lenis?.scrollTo(0, { immediate: true, force: true }));
  await page.waitForTimeout(500);
  await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "About", exact: true }).click();
  await page.waitForTimeout(1500);
  const aboutTop = await page.evaluate(() => Math.round(document.querySelector("#about").getBoundingClientRect().top));
  log("nav About click → #about top =", aboutTop, "scrollY =", await page.evaluate(() => Math.round(scrollY)));
  await ctx.close();
}

// ---------- mobile menu ----------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push("mobile pageerror: " + String(e).slice(0, 200)));
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/qa-mobile-menu.png` });
  const links = await page.locator('[data-slot="sheet-content"] nav a').allInnerTexts();
  log("mobile menu links →", links.map((s) => s.trim()));
  await ctx.close();
}

// ---------- hero scroll-return regression (copy must come back after scrolling up) ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push("return pageerror: " + String(e).slice(0, 200)));
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(2600);

  const readHero = () =>
    page.evaluate(() => {
      const els = Array.from(document.querySelectorAll(".hero-fade, .hero-rail, .hero-pill"));
      const bad = els.filter((el) => {
        const cs = getComputedStyle(el);
        return cs.visibility === "hidden" || Number(cs.opacity) < 0.92 || Math.abs(new DOMMatrixReadOnly(cs.transform).m42) > 4;
      });
      return { y: Math.round(scrollY), total: els.length, badCount: bad.length };
    });

  // steady scroll down a few screens and back to the top
  for (let i = 0; i < 16; i++) {
    await page.mouse.wheel(0, 260);
    await page.waitForTimeout(70);
  }
  await page.waitForTimeout(900);
  for (let i = 0; i < 34; i++) {
    await page.mouse.wheel(0, -260);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(1500);
  log("scroll down + back →", JSON.stringify(await readHero()));

  // fast flick down and straight back up
  await page.mouse.move(700, 450);
  for (let i = 0; i < 20; i++) {
    await page.mouse.wheel(0, 320);
    await page.waitForTimeout(25);
  }
  await page.waitForTimeout(350);
  for (let i = 0; i < 46; i++) {
    await page.mouse.wheel(0, -320);
    await page.waitForTimeout(25);
  }
  await page.waitForTimeout(1800);
  log("fast flick down + back →", JSON.stringify(await readHero()));
  await page.screenshot({ path: `${out}/qa-hero-return.png` });

  // jump to bottom then straight back to top via the nav logo
  await page.evaluate(() => window.__lenis?.scrollTo(document.documentElement.scrollHeight, { immediate: true, force: true }));
  await page.waitForTimeout(500);
  await page.evaluate(() => window.__lenis?.scrollTo(0, { duration: 0.9, force: true }));
  await page.waitForTimeout(2000);
  log("jump bottom + back →", JSON.stringify(await readHero()));

  // scroll interrupted during the intro, then back up
  const page2 = await ctx.newPage();
  await page2.goto(url, { waitUntil: "domcontentloaded" });
  await page2.waitForTimeout(250);
  for (let i = 0; i < 8; i++) {
    await page2.mouse.wheel(0, 300);
    await page2.waitForTimeout(40);
  }
  await page2.waitForTimeout(400);
  for (let i = 0; i < 16; i++) {
    await page2.mouse.wheel(0, -300);
    await page2.waitForTimeout(40);
  }
  await page2.waitForTimeout(2200);
  const state2 = await page2.evaluate(() => {
    const els = Array.from(document.querySelectorAll(".hero-fade, .hero-rail, .hero-pill"));
    return {
      y: Math.round(scrollY),
      bad: els.filter((el) => {
        const cs = getComputedStyle(el);
        return cs.visibility === "hidden" || Number(cs.opacity) < 0.92;
      }).length,
    };
  });
  log("intro-interrupted down + back →", JSON.stringify(state2));
  await page2.close();
  await ctx.close();
}

// ---------- reduced motion ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push("reduced pageerror: " + String(e).slice(0, 200)));
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${out}/qa-reduced-hero.png` });
  const hidden = await page.evaluate(() =>
    Array.from(document.querySelectorAll("main h1, main h2, main h3, main p")).filter((el) => {
      const cs = getComputedStyle(el);
      return cs.visibility === "hidden" || cs.opacity === "0";
    }).length,
  );
  const canvasCount = await page.locator("canvas").count();
  log("reduced motion → hidden text blocks:", hidden, "| canvases:", canvasCount);
  await ctx.close();
}

await browser.close();
log("errors:", errors.length ? errors : "none");

"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, Clock3, Download } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { github } from "@/data/github";
import { navLinks, site } from "@/data/site";
import { scrollToHash } from "@/lib/scroll";
import { GitHubIcon, LinkedInIcon, TelegramIcon } from "./icons";
import { MaskMark } from "./mask-mark";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const socialLinks = [
  { label: "GitHub", href: site.github, Icon: GitHubIcon },
  { label: "LinkedIn", href: site.linkedin, Icon: LinkedInIcon },
  { label: "Telegram", href: site.telegram, Icon: TelegramIcon },
];

const WORDMARK = Array.from("Seng Porkeat");

const TIME_FMT = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Phnom_Penh",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function Footer() {
  const [time, setTime] = useState("--:--");
  const footerRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const markWrapRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLParagraphElement>(null);
  const burstRef = useRef<HTMLDivElement>(null);
  const playingRef = useRef(false);

  // Live Phnom Penh time for the sign-off line.
  useEffect(() => {
    const update = () => setTime(TIME_FMT.format(new Date()));
    const first = window.setTimeout(update, 40);
    const id = window.setInterval(update, 15000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  useEffect(
    () => () => {
      burstRef.current?.replaceChildren();
    },
    [],
  );

  // Wordmark rises out of its clipping mask, scrubbed to the footer's arrival.
  useGSAP(
    () => {
      const wrap = markWrapRef.current;
      const word = wordRef.current;
      if (!wrap || !word) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        word,
        { yPercent: 106, scale: 0.985, transformOrigin: "0% 100%" },
        {
          yPercent: 0,
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: wrap, start: "top 98%", end: "top 46%", scrub: 1 },
        },
      );
    },
    { scope: stageRef },
  );

  // Footer columns and meta line settle in behind the wordmark.
  useGSAP(
    () => {
      const footer = footerRef.current;
      if (!footer) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(".footer-col", {
        y: 24,
        autoAlpha: 0,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.09,
        scrollTrigger: { trigger: ".footer-grid", start: "top 92%", once: true },
      });
      gsap.from(".footer-meta", {
        y: 14,
        autoAlpha: 0,
        duration: 0.6,
        ease: "power3.out",
        scrollTrigger: { trigger: ".footer-meta", start: "top 98%", once: true },
      });
    },
    { scope: footerRef },
  );

  // Hovering the wordmark pixel-shatters a few letters and throws embers.
  const playWordmark = () => {
    if (playingRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(hover: none)").matches) return;
    const word = wordRef.current;
    const burst = burstRef.current;
    if (!word || !burst) return;
    const letters = Array.from(word.querySelectorAll<HTMLElement>(".word-letter"));
    if (!letters.length) return;
    playingRef.current = true;

    const palette = ["#ff4a1c", "#ff8a4c", "#f2f0eb", "#f2f0eb"];
    const squares: HTMLElement[] = [];
    for (let i = 0; i < 26; i++) {
      const square = document.createElement("span");
      const size = 5 + Math.floor(Math.random() * 9);
      square.style.cssText = `position:absolute;left:${(Math.random() * 96).toFixed(2)}%;top:${(18 + Math.random() * 62).toFixed(2)}%;width:${size}px;height:${size}px;background:${palette[i % palette.length]};pointer-events:none;border-radius:1px;`;
      burst.appendChild(square);
      squares.push(square);
    }

    const tl = gsap.timeline({
      onComplete: () => {
        squares.forEach((square) => square.remove());
        playingRef.current = false;
      },
    });
    tl.to(
      letters,
      {
        autoAlpha: 0.12,
        yPercent: () => gsap.utils.random(-30, 24),
        duration: 0.14,
        ease: "power2.in",
        stagger: { each: 0.008, from: "random" },
      },
      0,
    )
      .to(
        letters,
        {
          autoAlpha: 1,
          yPercent: 0,
          duration: 0.36,
          ease: "power3.out",
          stagger: { each: 0.012, from: "random" },
        },
        0.2,
      )
      .to(
        squares,
        {
          autoAlpha: 0,
          y: () => gsap.utils.random(-96, -36),
          x: () => gsap.utils.random(-44, 44),
          scale: 0.2,
          rotation: () => gsap.utils.random(-70, 70),
          duration: () => gsap.utils.random(0.55, 0.9),
          ease: "power2.out",
          stagger: 0.012,
        },
        0.02,
      );
  };

  return (
    <footer ref={footerRef} className="field-ink relative overflow-hidden pt-16 pb-8 md:pt-24 md:pb-10">
      <div className="frame">
        <div ref={stageRef} className="relative" onPointerEnter={playWordmark}>
          <div ref={markWrapRef} className="overflow-hidden pb-[0.04em] -mb-[0.04em]">
            <p
              ref={wordRef}
              className="display-face flex whitespace-nowrap text-[13.1vw] leading-[0.8] text-paper lg:text-[clamp(96px,12.8vw,204px)]"
            >
              <span className="sr-only">Seng Porkeat</span>
              {WORDMARK.map((char, index) => (
                <span
                  key={index}
                  className="word-letter inline-block"
                  aria-hidden="true"
                  style={{ willChange: "transform" }}
                >
                  {char === " " ? "\u00A0" : char}
                </span>
              ))}
            </p>
          </div>
          <div ref={burstRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10" />
        </div>

        <div className="footer-grid mt-12 grid gap-10 border-t border-paper/12 pt-10 md:mt-16 md:grid-cols-12">
          <div className="footer-col md:col-span-5">
            <div className="flex items-center gap-2.5">
              <MaskMark className="size-9" />
              <span className="text-[15px] font-semibold text-paper">Seng Porkeat</span>
              <span className="border-l border-paper/15 pl-2.5 text-[12.5px] text-dark-muted">
                Alex KGM
              </span>
            </div>
            <p className="mt-4 max-w-[38ch] text-[15px] leading-[1.65] text-paper/70">
              DevOps &amp; cloud engineer in Phnom Penh, shipping pipelines, platforms and interfaces.
            </p>
            <p className="mt-4 flex items-start gap-2 text-[14px] font-medium leading-relaxed text-paper/85">
              <Clock3 className="mt-[3px] size-4 shrink-0 text-brand" aria-hidden="true" />
              <span>
                <span className="font-mono tabular-nums text-paper">{time}</span> in Phnom Penh ·{" "}
                <span className="text-paper/65">{site.availability.toLowerCase()}</span>
              </span>
            </p>
          </div>

          <nav className="footer-col md:col-span-3" aria-label="Footer">
            <p className="text-[13px] font-medium text-dark-muted">Sections</p>
            <ul className="mt-4 space-y-2.5">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(event) => {
                      event.preventDefault();
                      scrollToHash(link.href);
                    }}
                    className="text-[15.5px] font-medium text-paper/85 transition-colors hover:text-brand"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer-col md:col-span-4">
            <p className="text-[13px] font-medium text-dark-muted">Elsewhere</p>
            <ul className="mt-4 space-y-2.5">
              {socialLinks.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-2.5 text-[15.5px] font-medium text-paper/85 transition-colors hover:text-brand"
                  >
                    <Icon className="size-4 text-paper/55 transition-colors group-hover:text-brand" />
                    {label}
                    <ArrowUpRight className="size-3.5 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-70" />
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={`mailto:${site.email}`}
                  className="text-[15.5px] font-medium text-paper/85 transition-colors hover:text-brand"
                >
                  {site.email}
                </a>
              </li>
              <li>
                <a
                  href={site.cv}
                  download="Seng-Porkeat-CV.pdf"
                  type="application/pdf"
                  className="group inline-flex items-center gap-2.5 text-[15.5px] font-medium text-paper/85 transition-colors hover:text-brand"
                >
                  <Download className="size-4 text-paper/55 transition-colors group-hover:text-brand" />
                  Download CV (PDF)
                </a>
              </li>
            </ul>

            <button
              type="button"
              onClick={() => scrollToHash("#top")}
              className="group mt-7 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-paper/20 px-5 text-[14px] font-medium text-paper transition-colors hover:border-paper hover:bg-paper hover:text-ink"
            >
              Back to top
              <ArrowUp className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>

        <div className="footer-meta mt-12 flex flex-col gap-3 border-t border-paper/12 pt-6 text-[13px] text-paper/70 md:flex-row md:items-center md:justify-between">
          <p>© 2026 Seng Porkeat (Alex KGM) · {site.location}</p>
          <p className="text-paper/60">
            Next.js 16 · GSAP · React Bits · Three.js · shadcn/ui · {github.totals.repos} repos via gh
          </p>
        </div>
      </div>
    </footer>
  );
}

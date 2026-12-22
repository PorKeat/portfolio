"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArrowDown,
  ArrowUpRight,
  BriefcaseBusiness,
  GraduationCap,
  MapPin,
  MousePointer2,
} from "lucide-react";
import CountUp from "@/components/reactbits/CountUp";
import GlareHover from "@/components/reactbits/GlareHover";
import ShinyText from "@/components/reactbits/ShinyText";
import SplitText from "@/components/reactbits/SplitText";
import { github } from "@/data/github";
import { heroIntro, site } from "@/data/site";
import { scrollToHash } from "@/lib/scroll";
import { Nav } from "./nav";
import { PixelMark } from "./pixel-mark";

const HeroStage = dynamic(() => import("./hero-stage"), { ssr: false });

gsap.registerPlugin(ScrollTrigger, useGSAP);

type PointerState = { x: number; y: number };

const stats = [
  { value: github.totals.repos, label: "Public repositories" },
  { value: github.totals.stars, label: "GitHub stars" },
  { value: github.profile.followers, label: "Followers" },
];

const metaRows = [
  { icon: MapPin, text: site.location },
  { icon: BriefcaseBusiness, text: `${site.role} · ${site.secondRole}` },
  { icon: GraduationCap, text: "MIS at SETEC Institute · Software Expert Training at ISTAD" },
];

const HERO_ALT =
  "Illustrated portrait of Seng Porkeat in a black suit and white shirt, wearing a matte-black angular half-face mask with glowing vermilion chevrons.";

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const pointerRef = useRef<PointerState>({ x: 0, y: 0 });
  const scrollRef = useRef(0);
  const [posterVisible, setPosterVisible] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [locked, setLocked] = useState(false);
  const [idleHint, setIdleHint] = useState(false);
  const [everRevealed, setEverRevealed] = useState(false);
  const revealed = hovered || locked;
  const markRevealed = () => {
    setEverRevealed(true);
    setIdleHint(false);
  };

  // After a few quiet seconds the figure nudges first-time visitors to hover.
  useEffect(() => {
    if (everRevealed) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(() => setIdleHint(true), reduce ? 0 : 5200);
    return () => window.clearTimeout(id);
  }, [everRevealed]);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const next = pointerRef.current;
      next.x = (event.clientX / window.innerWidth - 0.5) * 2;
      next.y = -((event.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const handleStageReady = useCallback(() => setPosterVisible(false), []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return;

      const startedAtTop = Math.abs(window.scrollY) < 24;

      // Intro — explicit fromTo tweens so the resting state (y 0, autoAlpha 1) is
      // always known and can never be captured as "hidden" by the scrub below.
      if (startedAtTop) {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.fromTo(".hero-nav", { y: -22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7 }, 0)
          .fromTo(
            ".hero-fade",
            { y: 26, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.85, stagger: 0.09 },
            0.5,
          )
          .fromTo(
            ".hero-stage",
            { y: 64, autoAlpha: 0, scale: 0.975, transformOrigin: "50% 100%" },
            { y: 0, autoAlpha: 1, scale: 1, duration: 1.2 },
            0.3,
          )
          .fromTo(
            ".hero-rail",
            { x: 20, autoAlpha: 0 },
            { x: 0, autoAlpha: 1, duration: 0.8, stagger: 0.08 },
            0.85,
          )
          .fromTo(".hero-pill", { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7 }, 1.15);
      }

      // Scrub timelines: explicit resting FROM values, immediateRender off, and the
      // stage exit only touches the parallax wrapper (so the intro on .hero-stage
      // never shares a property with it). Playing forward, rewinding, or landing at
      // progress 0 from any direction therefore always restores the visible hero.
      const mm = gsap.matchMedia();

      const makeScrollTrigger = () => ({
        trigger: section,
        start: "top top",
        end: "bottom top",
        scrub: 1.15,
        onUpdate: (self: ScrollTrigger) => {
          scrollRef.current = self.progress;
        },
      });

      const REST = { y: 0, autoAlpha: 1 };
      const STAGE_REST = { yPercent: 0, scale: 1, transformOrigin: "50% 100%" };

      mm.add("(min-width: 1280px)", () => {
        const scrollTl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: makeScrollTrigger() });
        scrollTl
          .fromTo(
            ".hero-line-1",
            { yPercent: 0, xPercent: 0, autoAlpha: 1 },
            { yPercent: -16, xPercent: -2, autoAlpha: 0, immediateRender: false },
            0,
          )
          .fromTo(
            ".hero-line-2",
            { yPercent: 0, xPercent: 0, autoAlpha: 1 },
            { yPercent: -30, xPercent: 3.5, autoAlpha: 0, immediateRender: false },
            0,
          )
          .fromTo(
            ".hero-fade",
            REST,
            { y: -88, autoAlpha: 0, immediateRender: false },
            0,
          )
          .fromTo(
            ".hero-rail",
            REST,
            { y: -150, autoAlpha: 0, immediateRender: false },
            0,
          )
          .fromTo(".hero-pill", REST, { y: 26, autoAlpha: 0, immediateRender: false }, 0)
          .fromTo(
            ".hero-stage-parallax",
            STAGE_REST,
            { yPercent: -10.5, scale: 0.94, immediateRender: false },
            0,
          );
        return () => {
          scrollRef.current = 0;
        };
      });

      mm.add("(max-width: 1279px)", () => {
        const scrollTl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: makeScrollTrigger() });
        scrollTl
          .fromTo(
            ".hero-line-1",
            { yPercent: 0, xPercent: 0, autoAlpha: 1 },
            { yPercent: -10, xPercent: -1.5, autoAlpha: 0, immediateRender: false },
            0,
          )
          .fromTo(
            ".hero-line-2",
            { yPercent: 0, xPercent: 0, autoAlpha: 1 },
            { yPercent: -18, xPercent: 2, autoAlpha: 0, immediateRender: false },
            0,
          )
          .fromTo(
            ".hero-fade",
            REST,
            { y: -52, autoAlpha: 0, immediateRender: false },
            0,
          )
          .fromTo(
            ".hero-stage-parallax",
            STAGE_REST,
            { yPercent: -6, scale: 0.96, immediateRender: false },
            0,
          );
        return () => {
          scrollRef.current = 0;
        };
      });

      return () => {
        mm.revert();
        scrollRef.current = 0;
      };
    },
    { scope: sectionRef },
  );

  const desktopHint = revealed
    ? locked
      ? "Click the figure again to put the mask back on."
      : "Click the figure to keep the face unmasked."
    : "Hover the mask — the face is underneath.";
  const touchHint = revealed
    ? "Tap the figure again to put the mask back on."
    : "Tap the mask to reveal the face.";

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative min-h-[100svh] overflow-hidden bg-paper"
      aria-labelledby="hero-title"
    >
      <Nav />

      <div className="frame relative flex min-h-[100svh] flex-col pb-8 xl:pb-10">
        {/* ── Copy column ───────────────────────────────────────────── */}
        <div className="hero-copy relative z-20 pt-[104px] xl:max-w-[42%] xl:pt-[clamp(92px,12.5vh,136px)]">
          <h1
            id="hero-title"
            className="display-face text-ink"
            style={{ fontSize: "clamp(4.6rem, min(11.35vw, 17.6vh), 10.9rem)" }}
            aria-label="Seng Porkeat"
          >
            <span className="hero-line-1 block">
              <SplitText
                text="SENG"
                tag="span"
                splitType="chars"
                delay={46}
                duration={1.05}
                trigger="load"
                effect="rise"
                ease="power4.out"
                textAlign="left"
              />
            </span>
            <span className="hero-line-2 block">
              <SplitText
                text="PORKEAT"
                tag="span"
                splitType="chars"
                delay={34}
                duration={1.05}
                trigger="load"
                effect="rise"
                ease="power4.out"
                textAlign="left"
              />
            </span>
          </h1>

          <div className="hero-fade mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-[15px] font-medium text-ink/80 xl:mt-5">
            <span className="text-ink">DevOps &amp; Cloud Engineer</span>
            <span className="hidden h-4 w-px bg-ink/20 sm:inline-block" />
            <span className="hidden sm:inline">Phnom Penh, Cambodia</span>
            <span className="inline-flex items-center gap-2 rounded-full bg-ink/[0.06] px-3 py-1.5 text-[13px] text-ink sm:hidden">
              <PixelMark />
              Open to opportunities
            </span>
          </div>

          <ul className="hero-fade mt-5 space-y-2.5 text-[14.5px] text-ink/75">
            {metaRows.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-2.5">
                <Icon className="mt-0.5 size-[16px] shrink-0 text-ink/55" strokeWidth={2} />
                <span>{text}</span>
              </li>
            ))}
          </ul>

          <p className="hero-fade mt-6 max-w-[44ch] text-[17px] leading-[1.6] text-ink/85 xl:mt-5 xl:text-[18px]">
            {heroIntro}
          </p>

          <div className="hero-fade mt-7 flex flex-wrap items-center gap-3 xl:mt-6">
            <GlareHover
              width="auto"
              height="auto"
              background="transparent"
              borderRadius="999px"
              glareColor="#ffffff"
              glareOpacity={0.35}
              glareAngle={-32}
              glareSize={220}
              transitionDuration={720}
              className="!m-0 !border-0 !bg-transparent !p-0"
            >
              <a
                href="#work"
                onClick={(event) => {
                  event.preventDefault();
                  scrollToHash("#work");
                }}
                className="group inline-flex h-12 items-center gap-2 rounded-full bg-brand px-6 text-[15px] font-semibold text-brand-ink transition-colors hover:bg-ink hover:text-paper"
              >
                See selected work
                <ArrowDown className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" />
              </a>
            </GlareHover>

            <a
              href="#contact"
              onClick={(event) => {
                event.preventDefault();
                scrollToHash("#contact");
              }}
              className="group inline-flex h-12 items-center gap-2 rounded-full border border-ink/20 px-6 text-[15px] font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
            >
              Get in touch
              <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>

          <p className="hero-fade mt-5 hidden items-start gap-2 text-[13.5px] leading-relaxed text-muted-ink xl:mt-4 xl:flex">
            <MousePointer2 className="mt-[3px] size-3.5 shrink-0 text-brand-deep" aria-hidden="true" />
            <span>
              <span className="hidden xl:inline">{desktopHint}</span>
              <span className="xl:hidden">{touchHint}</span>
            </span>
          </p>
        </div>

        {/* ── Character stage: in-flow on small screens, absolute in hero on desktop ── */}
        <div className="hero-stage-parallax pointer-events-none relative z-10 order-2 mx-auto mt-6 h-[min(106vw,470px)] w-full max-w-[540px] xl:absolute xl:inset-y-auto xl:bottom-0 xl:left-[30%] xl:right-[6%] xl:top-[64px] xl:order-none xl:mt-0 xl:h-auto xl:w-auto xl:max-w-none">
          <div className="hero-stage relative h-full w-full">
            <div className="hero-figure group/fig absolute inset-0" data-revealed={revealed}>
              {posterVisible && (
                <>
                  <Image
                    src="/character/hero-character.webp"
                    alt={HERO_ALT}
                    fill
                    priority
                    sizes="(min-width: 1280px) 60vw, (min-width: 640px) 540px, 90vw"
                    draggable={false}
                    className="pointer-events-none select-none object-contain object-bottom transition-opacity duration-500 ease-out group-hover/fig:opacity-0 group-data-[revealed=true]/fig:opacity-0 motion-reduce:transition-none"
                  />
                  <Image
                    src="/character/hero-character-face.webp"
                    alt=""
                    aria-hidden="true"
                    fill
                    priority
                    sizes="(min-width: 1280px) 60vw, (min-width: 640px) 540px, 90vw"
                    draggable={false}
                    className="pointer-events-none select-none object-contain object-bottom opacity-0 transition-opacity duration-500 ease-out group-hover/fig:opacity-100 group-data-[revealed=true]/fig:opacity-100 motion-reduce:transition-none"
                  />
                </>
              )}
              <HeroStage
                pointerRef={pointerRef as RefObject<PointerState>}
                scrollRef={scrollRef}
                revealed={revealed}
                onReady={handleStageReady}
                className="absolute inset-0"
              />
              {/* Hover / tap / keyboard target covering the head & mask */}
              <button
                type="button"
                className="mask-hotspot pointer-events-auto absolute left-1/2 top-[6%] z-20 h-[64%] w-[66%] -translate-x-1/2 cursor-pointer rounded-[48%] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand sm:w-[58%] xl:top-[2%] xl:h-[68%] xl:w-[56%]"
                aria-pressed={revealed}
                aria-label={revealed ? "Put the mask back on" : "Reveal the face under the mask"}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") {
                    setHovered(true);
                    markRevealed();
                  }
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType === "mouse") setHovered(false);
                }}
                onClick={() => {
                  setLocked((value) => !value);
                  markRevealed();
                }}
              />
              {/* First-visit nudge above the head (desktop, after a quiet beat) */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute left-1/2 top-[1.5%] z-20 hidden -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-ink/12 bg-paper px-3.5 py-1.5 text-[12.5px] font-medium text-ink/75 shadow-[0_14px_30px_-18px_rgba(13,14,17,0.55)] transition-all duration-500 xl:inline-flex ${
                  idleHint && !revealed ? "translate-y-0 opacity-100" : "translate-y-1.5 opacity-0"
                }`}
              >
                <MousePointer2 className="size-3.5 text-brand-deep" />
                Hover the mask to unmask
              </span>
              {/* Mobile / tablet hint sitting on the stage itself */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-ink/12 bg-paper/95 px-3 py-1.5 text-[12px] font-medium text-ink/75 shadow-[0_10px_24px_-14px_rgba(13,14,17,0.5)] xl:hidden"
              >
                <MousePointer2 className="size-3 text-brand-deep" />
                {revealed
                  ? locked
                    ? "Tap the figure again to mask up"
                    : "Tap the figure to keep it unmasked"
                  : "Tap the mask to reveal the face"}
              </span>
            </div>
          </div>
        </div>

        {/* ── Mobile stats strip ─────────────────────────────────────── */}
        <div className="order-3 mt-auto flex items-end justify-between gap-6 pt-8 xl:hidden">
          <dl className="flex flex-1 items-start justify-between gap-4">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="sr-only">{stat.label}</dt>
                <dd className="font-display text-[36px] leading-none text-ink">
                  <CountUp to={stat.value} duration={1.6} delay={0.6} />
                </dd>
                <p className="mt-1.5 text-[12.5px] text-muted-ink">{stat.label}</p>
              </div>
            ))}
          </dl>
          <a
            href={site.github}
            target="_blank"
            rel="noreferrer"
            className="pointer-events-auto inline-flex items-center gap-1 pb-1 text-[13.5px] font-medium text-ink/75 transition-colors hover:text-brand-deep"
          >
            GitHub
            <ArrowUpRight className="size-3.5" />
          </a>
        </div>

        {/* ── Desktop stats rail (top right) ─────────────────────────── */}
        <aside className="absolute right-[clamp(20px,4.4vw,64px)] top-[clamp(112px,15vh,150px)] z-20 hidden w-[190px] flex-col items-end text-right xl:flex">
          {stats.map((stat) => (
            <div key={stat.label} className="hero-rail mb-7">
              <span className="block font-display text-[44px] leading-[0.9] text-ink">
                <CountUp to={stat.value} duration={1.7} delay={0.8} />
              </span>
              <span className="mt-1.5 block text-[13.5px] text-muted-ink">{stat.label}</span>
            </div>
          ))}
          <a
            href={site.github}
            target="_blank"
            rel="noreferrer"
            className="hero-rail group pointer-events-auto inline-flex items-center gap-1.5 border-b border-ink/25 pb-1 text-[14.5px] font-medium text-ink transition-colors hover:border-brand hover:text-brand-deep"
          >
            github.com/PorKeat
            <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
          <p className="hero-rail mt-10 hidden text-[12.5px] leading-relaxed text-muted-ink 2xl:block">
            {site.coords}
            <br />
            Portfolio — 2026
          </p>
        </aside>

        {/* ── Desktop availability pill overlapping the figure ───────── */}
        <a
          href="#contact"
          onClick={(event) => {
            event.preventDefault();
            scrollToHash("#contact");
          }}
          className="hero-pill group absolute bottom-7 left-1/2 z-30 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-ink/12 bg-paper py-2 pl-4 pr-2 text-[14px] shadow-[0_24px_50px_-24px_rgba(13,14,17,0.65)] transition-[border-color,box-shadow] duration-500 hover:border-ink/30 hover:shadow-[0_28px_60px_-24px_rgba(13,14,17,0.78)] xl:inline-flex"
        >
          <PixelMark className="mr-0.5" />
          <ShinyText
            text="Open to new opportunities"
            color="#4a4741"
            shineColor="#0d0e11"
            speed={3.2}
            className="pl-1.5 pr-1 text-[14px] font-medium"
          />
          <span className="ml-1.5 inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-[13.5px] font-semibold text-paper transition-colors duration-300 group-hover:bg-brand group-hover:text-brand-ink">
            Let&apos;s talk
            <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </a>
      </div>
    </section>
  );
}

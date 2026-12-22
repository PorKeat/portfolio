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
} from "lucide-react";
import CountUp from "@/components/reactbits/CountUp";
import GlareHover from "@/components/reactbits/GlareHover";
import ShinyText from "@/components/reactbits/ShinyText";
import SplitText from "@/components/reactbits/SplitText";
import { github } from "@/data/github";
import { heroIntro, site } from "@/data/site";
import { scrollToHash } from "@/lib/scroll";
import { Nav } from "./nav";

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

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const pointerRef = useRef<PointerState>({ x: 0, y: 0 });
  const [posterVisible, setPosterVisible] = useState(true);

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

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".hero-nav", { y: -22, autoAlpha: 0, duration: 0.7 })
        .from(".hero-fade", { y: 26, autoAlpha: 0, duration: 0.85, stagger: 0.09 }, 0.5)
        .from(
          ".hero-stage",
          { y: 64, autoAlpha: 0, scale: 0.975, transformOrigin: "50% 100%", duration: 1.2 },
          0.3,
        )
        .from(".hero-rail", { x: 20, autoAlpha: 0, duration: 0.8, stagger: 0.08 }, 0.85)
        .from(".hero-pill", { y: 18, autoAlpha: 0, duration: 0.7 }, 1.15);

      // Scroll parallax: the figure lingers while the copy leaves first.
      gsap.to(".hero-stage-parallax", {
        yPercent: -7,
        ease: "none",
        scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to(".hero-copy", {
        yPercent: -6,
        ease: "none",
        scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: true },
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative min-h-[100svh] overflow-hidden bg-paper"
      aria-labelledby="hero-title"
    >
      <Nav />

      <div className="frame relative flex min-h-[100svh] flex-col pb-8 lg:pb-10">
        {/* ── Copy column ───────────────────────────────────────────── */}
        <div className="hero-copy relative z-20 pt-[104px] lg:pt-[clamp(116px,15vh,150px)] lg:max-w-[64%]">
          <h1
            id="hero-title"
            className="display-face text-ink"
            style={{ fontSize: "clamp(4.6rem, 11.35vw, 10.9rem)" }}
            aria-label="Seng Porkeat"
          >
            <span className="block">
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
            <span className="block">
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

          <div className="hero-fade mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-[15px] font-medium text-ink/80 lg:mt-7">
            <span className="text-ink">DevOps &amp; Cloud Engineer</span>
            <span className="hidden h-4 w-px bg-ink/20 sm:inline-block" />
            <span className="hidden sm:inline">Phnom Penh, Cambodia</span>
            <span className="inline-flex items-center gap-2 rounded-full bg-ink/[0.06] px-3 py-1 text-[13px] text-ink sm:hidden">
              <span className="relative flex size-2">
                <span className="brand-ring absolute inline-flex size-full rounded-full bg-emerald-500" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-600" />
              </span>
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

          <p className="hero-fade mt-6 max-w-[46ch] text-[17px] leading-[1.6] text-ink/85 lg:text-[18px]">
            {heroIntro}
          </p>

          <div className="hero-fade mt-7 flex flex-wrap items-center gap-3">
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
        </div>

        {/* ── Character stage: in-flow on small screens, absolute in hero on desktop ── */}
        <div className="hero-stage-parallax pointer-events-none relative z-10 order-2 mx-auto mt-6 h-[min(106vw,470px)] w-full max-w-[540px] lg:absolute lg:inset-y-auto lg:bottom-0 lg:left-[30%] lg:right-[6%] lg:top-[64px] lg:order-none lg:mt-0 lg:h-auto lg:w-auto lg:max-w-none">
          <div className="hero-stage relative h-full w-full">
            <Image
              src="/character/hero-character.webp"
              alt="Illustrated portrait of Seng Porkeat in a black suit and white shirt, wearing a matte-black angular half-face mask with glowing vermilion chevrons."
              fill
              priority
              sizes="(min-width: 1024px) 60vw, 90vw"
              draggable={false}
              className={`select-none object-contain object-bottom transition-opacity duration-300 ${
                posterVisible ? "opacity-100" : "opacity-0"
              }`}
            />
            <HeroStage
              pointerRef={pointerRef as RefObject<PointerState>}
              onReady={handleStageReady}
              className="absolute inset-0"
            />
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
            className="pointer-events-auto inline-flex items-center gap-1 pb-1 text-[13.5px] font-medium text-ink/75 transition-colors hover:text-brand"
          >
            GitHub
            <ArrowUpRight className="size-3.5" />
          </a>
        </div>

        {/* ── Desktop stats rail (top right) ─────────────────────────── */}
        <aside className="absolute right-[clamp(20px,4.4vw,64px)] top-[clamp(122px,16vh,158px)] z-20 hidden w-[190px] flex-col items-end text-right xl:flex">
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
            className="hero-rail pointer-events-auto group inline-flex items-center gap-1.5 border-b border-ink/25 pb-1 text-[14.5px] font-medium text-ink transition-colors hover:border-brand hover:text-brand"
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
          className="hero-pill absolute bottom-7 left-1/2 z-30 hidden -translate-x-1/2 items-center gap-3 rounded-full border border-ink/10 bg-paper py-2.5 pl-4 pr-5 text-[14px] shadow-[0_18px_40px_-22px_rgba(13,14,17,0.55)] transition-colors hover:border-ink/30 lg:inline-flex"
        >
          <span className="relative flex size-2">
            <span className="brand-ring absolute inline-flex size-full rounded-full bg-emerald-500" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-600" />
          </span>
          <ShinyText
            text="Open to new opportunities"
            color="#4a4741"
            shineColor="#0d0e11"
            speed={3.2}
            className="text-[14px] font-medium"
          />
          <span className="h-4 w-px bg-ink/15" />
          <span className="inline-flex items-center gap-1 font-semibold text-ink">
            Let&apos;s talk
            <ArrowUpRight className="size-4 text-brand" />
          </span>
        </a>
      </div>
    </section>
  );
}

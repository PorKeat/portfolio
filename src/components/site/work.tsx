"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink, Star } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { github, repoStats } from "@/data/github";
import {
  earlierProjects,
  projectFilters,
  projects,
  type Project,
  type ProjectCategory,
} from "@/data/projects";
import { site } from "@/data/site";
import { GitHubIcon } from "./icons";
import { Reveal } from "./reveal";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Filter = "all" | ProjectCategory;

const cardStyle: CSSProperties = {
  ["--spotlight-card-surface" as string]: "#131418",
  ["--spotlight-card-border" as string]: "rgba(241, 238, 231, 0.09)",
  ["--spotlight-card-shadow" as string]: "none",
};

function ProjectCard({
  project,
  index,
  onOpen,
}: {
  project: Project;
  index: number;
  onOpen: (project: Project) => void;
}) {
  const stats = repoStats(project.repoName.split("/")[1] ?? project.slug);
  const reversed = index % 2 === 1;
  const frameRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLSpanElement>(null);

  // Subtle mouse-tracking tilt + glare on the browser frame (fine pointers only).
  const handleFrameMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const frame = frameRef.current;
    if (!frame || event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = frame.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    gsap.to(frame, {
      rotationX: -py * 3.6,
      rotationY: px * 4.5,
      transformPerspective: 950,
      duration: 0.55,
      ease: "power2.out",
      overwrite: "auto",
    });
    if (glareRef.current) {
      glareRef.current.style.setProperty("--gx", `${((px + 0.5) * 100).toFixed(1)}%`);
      glareRef.current.style.setProperty("--gy", `${((py + 0.5) * 100).toFixed(1)}%`);
    }
  };
  const handleFrameLeave = () => {
    if (!frameRef.current) return;
    gsap.to(frameRef.current, {
      rotationX: 0,
      rotationY: 0,
      duration: 0.7,
      ease: "power3.out",
      overwrite: "auto",
    });
  };

  return (
    <SpotlightCard
      theme="dark"
      spotlightColor={project.accent}
      spotlightSize={520}
      intensity={0.14}
      softness={0.78}
      borderGlow={0.4}
      proximity={120}
      smoothing={0.25}
      style={cardStyle}
      className="!p-5 sm:!p-7 lg:!p-9"
    >
      <article className="grid items-center gap-7 lg:grid-cols-12 lg:gap-10">
        {/* media */}
        <div className={`lg:col-span-7 ${reversed ? "lg:order-2" : "lg:order-1"}`}>
          <button
            type="button"
            onClick={() => onOpen(project)}
            className="group relative block w-full cursor-pointer text-left"
            aria-label={`Open case study for ${project.name}`}
          >
            <div
              ref={frameRef}
              onPointerMove={handleFrameMove}
              onPointerLeave={handleFrameLeave}
              className="browser-frame relative will-change-transform"
            >
              <span
                ref={glareRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 rounded-[14px] opacity-0 mix-blend-screen transition-opacity duration-500 group-hover:opacity-100"
                style={{
                  background:
                    "radial-gradient(340px circle at var(--gx, 50%) var(--gy, 50%), rgba(255,255,255,0.17), transparent 65%)",
                }}
              />
              <div className="browser-bar flex h-9 items-center gap-2 px-4">
                <span className="flex gap-1.5" aria-hidden="true">
                  <span className="size-2 rounded-full bg-white/15" />
                  <span className="size-2 rounded-full bg-white/15" />
                  <span className="size-2 rounded-full bg-white/15" />
                </span>
                <span className="mx-auto max-w-[70%] flex-1 truncate rounded-md bg-black/25 px-3 py-1 text-center font-mono text-[11.5px] text-paper/55">
                  {project.repoName}
                </span>
                <span className="hidden text-[11.5px] tabular-nums text-paper/55 sm:inline">
                  {project.year}
                </span>
              </div>
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0b0c10]">
                <Image
                  src={project.image}
                  alt={project.imageAlt}
                  fill
                  sizes="(min-width: 1024px) 56vw, 92vw"
                  className="work-shot object-cover object-top"
                />
                <span
                  className="pointer-events-none absolute inset-0 bg-[#05060a]/0 transition-colors duration-500 group-hover:bg-[#05060a]/20"
                  aria-hidden="true"
                />
                <span className="pointer-events-none absolute bottom-4 left-4 inline-flex translate-y-2 items-center gap-1.5 rounded-full bg-paper px-4 py-2 text-[13px] font-semibold text-ink opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  Open case study
                  <ArrowUpRight className="size-3.5" />
                </span>
              </div>
            </div>
          </button>
        </div>

        {/* copy */}
        <div className={`lg:col-span-5 ${reversed ? "lg:order-1" : "lg:order-2"}`}>
          <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] font-medium text-paper/60">
            <span className="inline-flex items-center gap-2">
              <span
                className="size-1.5 rounded-full"
                style={{ background: project.accent }}
                aria-hidden="true"
              />
              {project.kind}
            </span>
            <span aria-hidden="true">·</span>
            <span>{project.year}</span>
            {stats && stats.stars > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Star className="size-3.5 fill-current" style={{ color: project.accent }} />
                  {stats.stars}
                </span>
              </>
            )}
          </p>

          <h3 className="display-face mt-3 text-[clamp(38px,3.8vw,58px)] text-paper">
            <button
              type="button"
              onClick={() => onOpen(project)}
              className="cursor-pointer text-left transition-colors hover:text-brand"
            >
              {project.name}
            </button>
          </h3>
          <p className="mt-2 text-[18px] font-medium leading-snug text-paper/90 sm:text-[19px]">
            {project.tagline}
          </p>
          <p className="mt-3.5 text-[15px] leading-[1.65] text-paper/65">{project.summary}</p>

          <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Tech stack">
            {project.stack.slice(0, 6).map((tool) => (
              <li
                key={tool}
                className="rounded-full border border-paper/14 px-2.5 py-1 text-[12px] font-medium text-paper/70"
              >
                {tool}
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpen(project)}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-paper px-5 text-[14px] font-semibold text-ink transition-colors hover:bg-brand hover:text-brand-ink"
            >
              Case study
              <ArrowUpRight className="size-4" />
            </button>
            {project.live && (
              <a
                href={project.live}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-paper/22 px-5 text-[14px] font-medium text-paper transition-colors hover:border-paper hover:bg-paper/10"
              >
                Live site
                <ExternalLink className="size-3.5" />
              </a>
            )}
            <a
              href={project.repo}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full px-3 text-[14px] font-medium text-paper/65 transition-colors hover:text-paper"
              aria-label={`${project.name} source code on GitHub`}
            >
              <GitHubIcon className="size-4" />
              Source
            </a>
          </div>
        </div>
      </article>
    </SpotlightCard>
  );
}

export function Work() {
  const [filter, setFilter] = useState<Filter>("all");
  const [active, setActive] = useState<Project | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const firstCardPass = useRef(true);
  const activeIndex = active ? projects.findIndex((project) => project.slug === active.slug) : -1;

  const counts = useMemo(() => {
    const map: Record<Filter, number> = { all: projects.length, platform: 0, devops: 0, product: 0 };
    for (const project of projects) map[project.category] += 1;
    return map;
  }, []);

  const stepProject = (direction: 1 | -1) => {
    if (!active) return;
    const index = projects.findIndex((project) => project.slug === active.slug);
    if (index < 0) return;
    setActive(projects[(index + direction + projects.length) % projects.length]);
  };

  // Sliding pill behind the active filter tab.
  useEffect(() => {
    const list = listRef.current;
    const indicator = indicatorRef.current;
    if (!list || !indicator) return;
    const move = () => {
      const tab = list.querySelector<HTMLElement>('[data-active], [data-state="active"], [aria-selected="true"]');
      if (!tab) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      gsap.to(indicator, {
        x: tab.offsetLeft,
        y: tab.offsetTop,
        width: tab.offsetWidth,
        height: tab.offsetHeight,
        duration: reduced ? 0 : 0.45,
        ease: "power3.out",
        overwrite: "auto",
      });
    };
    const raf = window.requestAnimationFrame(move);
    window.addEventListener("resize", move);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", move);
    };
  }, [filter]);

  // Opposing drift on the section heading vs. the intro column + scrubbed
  // depth inside every project frame.
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const trigger = section.querySelector(".work-head");
      if (!trigger) return;
      const pass = {
        ease: "none" as const,
        scrollTrigger: { trigger, start: "top bottom", end: "bottom top", scrub: 1 },
      };
      gsap.fromTo(".work-title", { y: 36 }, { y: -36, ...pass });
      gsap.fromTo(".work-lead", { y: 64 }, { y: -18, ...pass });

      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        const shots = gsap.utils.toArray<HTMLElement>(".work-shot");
        shots.forEach((img) => {
          const frame = img.closest(".browser-frame");
          if (!frame) return;
          gsap.fromTo(
            img,
            { yPercent: -3, scale: 1.07 },
            {
              yPercent: 3,
              scale: 1.03,
              ease: "none",
              scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: 1 },
            },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  // Project cards enter with a deeper stagger; filter changes replay the wave.
  useGSAP(
    () => {
      const grid = gridRef.current;
      if (!grid) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const cards = Array.from(grid.querySelectorAll<HTMLElement>(".work-card"));
      if (!cards.length) return;
      const firstPass = firstCardPass.current;
      firstCardPass.current = false;
      gsap.fromTo(
        cards,
        { y: 48, autoAlpha: 0, scale: 0.985 },
        {
          y: 0,
          autoAlpha: 1,
          scale: 1,
          duration: 0.95,
          ease: "expo.out",
          stagger: 0.09,
          ...(firstPass
            ? { scrollTrigger: { trigger: grid, start: "top 88%", once: true } }
            : { delay: 0.04 }),
        },
      );
    },
    { scope: gridRef, dependencies: [filter], revertOnUpdate: true },
  );

  const filtered = useMemo(
    () => (filter === "all" ? projects : projects.filter((p) => p.category === filter)),
    [filter],
  );

  useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 420);
    return () => window.clearTimeout(id);
  }, [filter]);

  // Opened from the global ⌘K command palette.
  useEffect(() => {
    const onOpenProject = (event: Event) => {
      const slug = (event as CustomEvent<string>).detail;
      const project = projects.find((item) => item.slug === slug);
      if (project) setActive(project);
    };
    window.addEventListener("pf:open-project", onOpenProject);
    return () => window.removeEventListener("pf:open-project", onOpenProject);
  }, []);

  return (
    <section id="work" ref={sectionRef} className="field-ink section-pad relative">
      <div className="frame">
        <Reveal className="work-head grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2 className="work-title display-face text-[clamp(50px,7vw,108px)] text-paper">
              Selected work
            </h2>
          </div>
          <div className="work-lead lg:col-span-5 lg:pb-2">
            <p className="max-w-[46ch] text-[16px] leading-[1.65] text-paper/70">
              Six builds from 2026: platforms, CI engines and products, shipped end to end.
            </p>
            <a
              href={site.github}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-[14.5px] font-medium text-paper underline decoration-brand decoration-2 underline-offset-[5px] transition-colors hover:text-brand"
            >
              All {github.totals.repos} repositories on GitHub
              <ArrowUpRight className="size-4" />
            </a>
          </div>
        </Reveal>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 lg:mt-12">
          <div
            ref={listRef}
            role="group"
            aria-label="Filter projects by category"
            className="relative isolate flex h-auto max-w-full flex-nowrap items-center justify-start gap-1 overflow-x-auto rounded-full border border-paper/15 bg-transparent p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <span
              ref={indicatorRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 -z-10 rounded-full bg-paper"
              style={{ width: 0, height: 0 }}
            />
            {projectFilters.map((item) => {
              const active = filter === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  data-active={active ? "true" : undefined}
                  onClick={() => setFilter(item.value)}
                  className={`relative h-9 flex-none cursor-pointer rounded-full px-4 text-[13.5px] font-medium transition-colors duration-300 ${
                    active ? "text-ink" : "text-paper/60 hover:text-paper"
                  }`}
                >
                  {item.label}
                  <span aria-hidden="true" className="ml-1.5 text-[11.5px] tabular-nums opacity-55">
                    {counts[item.value]}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="w-full text-right text-[12.5px] tabular-nums text-dark-muted sm:w-auto sm:text-[13px]" aria-live="polite">
            Showing {filtered.length} of {projects.length} projects
          </p>
        </div>

        <div ref={gridRef} className="mt-10 space-y-6 lg:mt-12 lg:space-y-8">
          {filtered.map((project, index) => (
            <div key={`${filter}-${project.slug}`} className="work-card">
              <ProjectCard project={project} index={index} onOpen={setActive} />
            </div>
          ))}
        </div>

        {/* Earlier work */}
        <Reveal className="mt-20 lg:mt-28" stagger={0.08}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h3 className="display-face text-[clamp(32px,3.6vw,50px)] text-paper">Earlier work</h3>
            <p className="text-[14px] text-dark-muted">2024 to 2026 · ISTAD &amp; SETEC</p>
          </div>
          <div className="mt-8 grid gap-8 md:grid-cols-3 md:gap-10">
            {earlierProjects.map((item) => (
              <article key={item.name}>
                <p className="font-display text-[24px] leading-none text-brand">{item.year}</p>
                <h4 className="mt-3 text-[19px] font-semibold tracking-[-0.01em] text-paper">
                  {item.name}
                </h4>
                <p className="mt-1 text-[13.5px] text-paper/60">{item.kind}</p>
                <p className="mt-3 text-[14.5px] leading-[1.65] text-paper/70">{item.blurb}</p>
              </article>
            ))}
          </div>
        </Reveal>
      </div>

      {/* Case study dialog */}
      <Dialog open={active !== null} onOpenChange={(open) => !open && setActive(null)}>
        <DialogContent
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") {
              event.preventDefault();
              stepProject(1);
            } else if (event.key === "ArrowLeft") {
              event.preventDefault();
              stepProject(-1);
            }
          }}
          className="max-h-[88svh] gap-0 overflow-hidden rounded-2xl bg-paper p-0 text-ink ring-0 duration-300 [&_[data-slot=dialog-close]]:top-3 [&_[data-slot=dialog-close]]:right-3 [&_[data-slot=dialog-close]]:z-20 [&_[data-slot=dialog-close]]:size-9 [&_[data-slot=dialog-close]]:bg-ink [&_[data-slot=dialog-close]]:text-paper [&_[data-slot=dialog-close]]:hover:bg-brand [&_[data-slot=dialog-close]]:hover:text-brand-ink sm:max-w-4xl md:grid md:grid-cols-[0.95fr_1.05fr]"
        >
          {active && (
            <>
              {/* Editorial split: full screenshot letterboxed on a dark stage */}
              <div
                key={`media-${active.slug}`}
                className="case-media relative hidden min-h-[560px] flex-col items-center justify-center overflow-hidden bg-[#07090f] md:flex"
              >
                <Image
                  src={active.image}
                  alt={active.imageAlt}
                  width={1440}
                  height={900}
                  sizes="(min-width: 768px) 46vw, 100vw"
                  className="h-auto w-full object-contain"
                />
                <span
                  className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-[#07090f] via-[#07090f]/75 to-transparent px-5 pb-4 pt-14 text-[12px] font-medium text-paper/85"
                  aria-hidden="true"
                >
                  <span className="font-mono">{active.repoName}</span>
                  <span className="tabular-nums">{active.year}</span>
                </span>
              </div>
              <div key={`body-${active.slug}`} className="case-body max-h-[88svh] overflow-y-auto p-6 sm:p-8">
                <div className="relative -mx-6 -mt-6 mb-6 aspect-[16/10] overflow-hidden bg-[#07090f] sm:-mx-8 sm:-mt-8 md:hidden">
                  <Image
                    src={active.image}
                    alt={active.imageAlt}
                    fill
                    sizes="100vw"
                    className="object-contain"
                  />
                </div>
                <p className="text-[13px] font-medium text-brand-deep">
                  {active.kind} · {active.year}
                </p>
                <DialogTitle className="display-face mt-2 text-[clamp(36px,5vw,54px)] leading-[0.9]">
                  {active.name}
                </DialogTitle>
                <DialogDescription className="mt-3 text-[16px] font-medium leading-snug text-ink/85">
                  {active.tagline}
                </DialogDescription>
                <p className="mt-4 text-[15px] leading-[1.7] text-ink/80">{active.description}</p>

                <h4 className="mt-6 text-[15px] font-semibold">What stands out</h4>
                <ul className="mt-3 space-y-2.5">
                  {active.highlights.map((highlight) => (
                    <li key={highlight} className="flex gap-3 text-[14.5px] leading-[1.65] text-ink/80">
                      <span
                        className="mt-[8px] size-1.5 shrink-0 rounded-full"
                        style={{ background: active.accent }}
                        aria-hidden="true"
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>

                <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Tech stack">
                  {active.stack.map((tool) => (
                    <li
                      key={tool}
                      className="rounded-full border border-ink/15 px-3 py-1 text-[12.5px] font-medium text-ink/75"
                    >
                      {tool}
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-wrap gap-3">
                  {active.live && (
                    <a
                      href={active.live}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[14px] font-semibold text-paper transition-colors hover:bg-brand hover:text-brand-ink"
                    >
                      Open live site
                      <ArrowUpRight className="size-4" />
                    </a>
                  )}
                  <a
                    href={active.repo}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/20 px-5 text-[14px] font-medium text-ink transition-colors hover:bg-ink hover:text-paper"
                  >
                    <GitHubIcon className="size-4" />
                    View source on GitHub
                  </a>
                </div>

                {/* Prev / next case study */}
                <div className="mt-8 flex items-center justify-between gap-3 border-t hairline pt-5">
                  <button
                    type="button"
                    onClick={() => stepProject(-1)}
                    className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full py-1.5 pr-3 text-left text-[14px] font-semibold text-ink/80 transition-colors hover:text-ink"
                    aria-label={`Previous case study: ${projects[(activeIndex - 1 + projects.length) % projects.length].name}`}
                  >
                    <ArrowLeft className="size-4 shrink-0 transition-transform duration-300 group-hover:-translate-x-0.5" />
                    <span>
                      <span className="block text-[11.5px] font-normal text-muted-ink">Previous</span>
                      {projects[(activeIndex - 1 + projects.length) % projects.length].name}
                    </span>
                  </button>
                  <span className="font-mono text-[11.5px] tabular-nums text-muted-ink">
                    0{activeIndex + 1} / 0{projects.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepProject(1)}
                    className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full py-1.5 pl-3 text-right text-[14px] font-semibold text-ink/80 transition-colors hover:text-ink"
                    aria-label={`Next case study: ${projects[(activeIndex + 1) % projects.length].name}`}
                  >
                    <span>
                      <span className="block text-[11.5px] font-normal text-muted-ink">Next</span>
                      {projects[(activeIndex + 1) % projects.length].name}
                    </span>
                    <ArrowRight className="size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

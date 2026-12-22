"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, Clock3, GitCommitHorizontal } from "lucide-react";
import CountUp from "@/components/reactbits/CountUp";
import { github } from "@/data/github";
import { projects } from "@/data/projects";
import { site } from "@/data/site";
import { scrollToHash } from "@/lib/scroll";
import { Reveal } from "./reveal";
import { RiseHeading } from "./rise-heading";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const TIME_FMT = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Phnom_Penh",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

const DAY_FMT = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Phnom_Penh",
  weekday: "long",
  month: "short",
  day: "numeric",
});

const SHORT_FMT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const MONTH_FMT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function shortDate(iso: string) {
  return SHORT_FMT.format(new Date(iso));
}

const FOCUS_SLUGS = ["kubeview", "inko", "nexora", "orbitask"];
const REPO_LABELS = new Map(projects.map((project) => [project.slug, project.name]));
const repoLabel = (repo: string) => REPO_LABELS.get(repo.toLowerCase()) ?? repo;
const focusProjects = FOCUS_SLUGS.map((slug) => projects.find((project) => project.slug === slug)).filter(
  (project): project is (typeof projects)[number] => Boolean(project),
);

// Contribution heatmap: one colour per GitHub quartile, in the site's palette.
const LEVEL_FILL = [
  "rgba(13,14,17,0.08)",
  "rgba(13,14,17,0.26)",
  "rgba(255,74,28,0.4)",
  "rgba(255,74,28,0.68)",
  "#ff4a1c",
];

const CELL = 11;
const GAP = 3;
const activity = github.activity.slice(0, 5);
const latest = github.activity[0];
const contributions = github.contributions;
const weeksCount = Math.ceil(contributions.days.length / 7);
const MAP_W = weeksCount * (CELL + GAP) - GAP;
const MAP_H = 7 * (CELL + GAP) - GAP;
const RANGE_LABEL = `${MONTH_FMT.format(new Date(contributions.start))} to ${MONTH_FMT.format(
  new Date(contributions.end),
)}`;
const MONTH_TICK_FMT = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const PRETTY_DATE_FMT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
const MAP_TOP = 18;
const TODAY_DATE = contributions.days[contributions.days.length - 1]?.date;
// One label at the first week column of each month.
const MONTHS = (() => {
  const out: { col: number; label: string }[] = [];
  let last = -1;
  contributions.days.forEach((day, index) => {
    if (index % 7 !== 0) return;
    const d = new Date(day.date);
    const m = d.getUTCMonth();
    if (m !== last) {
      last = m;
      out.push({ col: Math.floor(index / 7), label: MONTH_TICK_FMT.format(d) });
    }
  });
  return out;
})();

export function StatusBand() {
  const sectionRef = useRef<HTMLElement>(null);
  const heatRef = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState("--:--:--");
  const [day, setDay] = useState("");
  const tipRef = useRef<HTMLDivElement>(null);

  const handleHeatMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const tip = tipRef.current;
    if (!tip) return;
    const target = event.target as SVGElement;
    if (!target || target.tagName.toLowerCase() !== "rect") {
      tip.style.opacity = "0";
      return;
    }
    const idx = Number(target.getAttribute("data-i"));
    const item = contributions.days[idx];
    if (!item) {
      tip.style.opacity = "0";
      return;
    }
    const label = `${item.count} contribution${item.count === 1 ? "" : "s"} · ${PRETTY_DATE_FMT.format(new Date(item.date))}`;
    if (tip.textContent !== label) tip.textContent = label;
    const host = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - host.left;
    const y = event.clientY - host.top;
    const width = tip.offsetWidth || 150;
    const clampedX = Math.max(0, Math.min(host.width - width, x - width / 2));
    tip.style.transform = `translate(${clampedX.toFixed(1)}px, ${Math.max(0, y - 44).toFixed(1)}px)`;
    tip.style.opacity = "1";
  };

  const handleHeatLeave = () => {
    if (tipRef.current) tipRef.current.style.opacity = "0";
  };

  // Live Phnom Penh clock (GMT+7, no DST).
  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(TIME_FMT.format(now));
      setDay(DAY_FMT.format(now));
    };
    const first = window.setTimeout(update, 40);
    const id = window.setInterval(update, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const heat = heatRef.current;
      if (!section || !heat) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // Contribution cells pop in as a wave from the first week to the last.
      gsap.from(heat.querySelectorAll(".hm-cell"), {
        autoAlpha: 0,
        scale: 0.25,
        transformOrigin: "50% 50%",
        duration: 0.45,
        ease: "back.out(1.8)",
        stagger: { each: 0.0022, from: "start" },
        scrollTrigger: { trigger: heat, start: "top 84%", once: true },
      });

      gsap.from(".commit-row", {
        x: 18,
        autoAlpha: 0,
        duration: 0.6,
        ease: "power2.out",
        stagger: 0.06,
        scrollTrigger: { trigger: ".commit-list", start: "top 84%", once: true },
      });
      gsap.from(".focus-chip", {
        y: 10,
        scale: 0.88,
        autoAlpha: 0,
        duration: 0.5,
        ease: "back.out(1.7)",
        stagger: 0.055,
        scrollTrigger: { trigger: ".focus-chips", start: "top 92%", once: true },
      });

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const pass = {
          ease: "none" as const,
          scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: 1 },
        };
        gsap.fromTo(".status-title", { y: 24 }, { y: -26, ...pass });
        gsap.fromTo(".status-lead", { y: 44 }, { y: -12, ...pass });
        gsap.fromTo(
          ".status-card",
          { rotationX: 6, scale: 0.975, transformPerspective: 1000, transformOrigin: "50% 100%" },
          {
            rotationX: 0,
            scale: 1,
            duration: 1.05,
            ease: "power3.out",
            stagger: 0.12,
            scrollTrigger: { trigger: ".status-grid", start: "top 76%", once: true },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section id="status" ref={sectionRef} className="section-pad relative bg-paper-deep">
      <div className="frame">
        <Reveal className="status-head grid gap-6 lg:grid-cols-12 lg:items-end">
          <RiseHeading
            as="h2"
            className="status-title display-face text-[clamp(46px,6.2vw,94px)] lg:col-span-6"
          >
            Always on.
          </RiseHeading>
          <p className="status-lead max-w-[48ch] text-[16px] leading-[1.65] text-ink/75 lg:col-span-6 lg:justify-self-end lg:pb-2">
            Local time in Phnom Penh, the last commit, and the year in code.
          </p>
        </Reveal>

        <div className="status-grid mt-12 grid gap-6 lg:mt-14 lg:grid-cols-12">
          {/* Status console */}
          <Reveal className="lg:col-span-5" y={34}>
            <div className="status-card status-console flex h-full flex-col rounded-3xl bg-ink p-6 text-paper sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-[12px] text-dark-muted">status.sengporkeat.com</span>
                <span className="inline-flex items-center gap-2 rounded-full bg-emerald-400/10 px-3 py-1 text-[12.5px] font-medium text-emerald-300">
                  <span className="relative flex size-1.5">
                    <span className="brand-ring absolute inline-flex size-full rounded-full bg-emerald-400" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
                  </span>
                  Live
                </span>
              </div>

              <p className="mt-8 text-[13px] font-medium text-dark-muted">Current state</p>
              <p className="mt-2 text-[clamp(24px,2.5vw,33px)] font-semibold leading-[1.18] tracking-[-0.02em]">
                All systems operational.
                <br />
                <span className="text-paper/55">{site.availability}.</span>
              </p>

              <div className="mt-8 grid gap-7 border-t border-paper/12 pt-6 sm:grid-cols-2">
                <div>
                  <p className="flex items-center gap-1.5 text-[12.5px] text-dark-muted">
                    <Clock3 className="size-3.5" aria-hidden="true" />
                    Local time
                  </p>
                  <p className="mt-2 font-display text-[clamp(34px,3.2vw,46px)] leading-none tracking-[0.03em] tabular-nums">
                    {time}
                  </p>
                  <p className="mt-2.5 text-[12.5px] leading-relaxed text-paper/65">
                    {day || "Phnom Penh"}
                    <br />
                    Phnom Penh · GMT+7
                  </p>
                </div>
                {latest && (
                  <div>
                    <p className="flex items-center gap-1.5 text-[12.5px] text-dark-muted">
                      <GitCommitHorizontal className="size-3.5" aria-hidden="true" />
                      Last commit
                    </p>
                    <a
                      href={latest.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group mt-2 block"
                      aria-label={`Last commit in ${repoLabel(latest.repo)}: ${latest.message}`}
                    >
                      <span className="block font-display text-[clamp(34px,3.2vw,46px)] leading-none text-paper transition-colors group-hover:text-brand">
                        {repoLabel(latest.repo)}
                      </span>
                      <span className="mt-2.5 block text-[12.5px] leading-relaxed text-paper/65">
                        {shortDate(latest.date)} · {latest.sha}
                        <span className="mt-0.5 line-clamp-2 block text-paper/75">{latest.message}</span>
                      </span>
                    </a>
                  </div>
                )}
              </div>

              <div className="mt-8 border-t border-paper/12 pt-6">
                <p className="text-[12.5px] text-dark-muted">Currently building</p>
                <ul className="focus-chips mt-3 flex flex-wrap gap-2">
                  {focusProjects.map((project) => (
                    <li
                      key={project.slug}
                      className="focus-chip inline-flex items-center gap-2 rounded-full border border-paper/15 px-3 py-1.5 text-[13px] font-medium text-paper/85"
                    >
                      <span
                        className="size-1.5 rounded-full"
                        style={{ background: project.accent }}
                        aria-hidden="true"
                      />
                      {project.name}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-1 text-[13.5px]">
                <a
                  href="#contact"
                  onClick={(event) => {
                    event.preventDefault();
                    scrollToHash("#contact");
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold text-paper underline decoration-brand decoration-2 underline-offset-[5px] transition-colors hover:text-brand"
                >
                  Start a project
                  <ArrowUpRight className="size-4" />
                </a>
                <a
                  href={site.github}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-paper/60 transition-colors hover:text-paper"
                >
                  github.com/PorKeat
                </a>
              </div>
            </div>
          </Reveal>

          {/* Activity + heatmap */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            <Reveal y={34}>
              <div className="status-card status-panel rounded-3xl bg-paper p-6 sm:p-8">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h3 className="text-[19px] font-semibold tracking-[-0.01em]">Latest commits</h3>
                  <a
                    href={site.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[13.5px] font-medium text-ink/65 transition-colors hover:text-brand-deep"
                  >
                    Follow on GitHub
                    <ArrowUpRight className="size-3.5" />
                  </a>
                </div>
                <ul className="commit-list mt-4">
                  {activity.map((item) => (
                    <li key={`${item.repo}-${item.sha}`} className="commit-row border-t hairline first:border-t-0">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="group grid grid-cols-[auto_1fr_auto] items-baseline gap-x-3 gap-y-0.5 py-3.5 sm:gap-x-4"
                      >
                        <span className="w-[74px] truncate text-[12px] font-semibold text-muted-ink">
                          {repoLabel(item.repo)}
                        </span>
                        <span
                          className="truncate text-[14.5px] font-medium text-ink transition-colors group-hover:text-brand-deep"
                          title={item.message}
                        >
                          {item.message}
                        </span>
                        <span className="text-[12.5px] tabular-nums text-muted-ink">
                          {shortDate(item.date)}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal y={34} delay={0.06}>
              <div ref={heatRef} className="status-card status-panel rounded-3xl bg-paper p-6 sm:p-8">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h3 className="text-[19px] font-semibold tracking-[-0.01em]">This year in code</h3>
                    <p className="mt-1.5 text-[14px] text-muted-ink">
                      GitHub contributions, past 12 months
                    </p>
                  </div>
                  <p className="flex items-baseline gap-2">
                    <span className="font-display text-[clamp(38px,3.4vw,48px)] leading-none text-ink">
                      <CountUp to={contributions.total} duration={1.8} />
                    </span>
                    <span className="text-[13.5px] text-muted-ink">contributions</span>
                  </p>
                </div>

                <div
                  className="relative mt-6"
                  onPointerMove={handleHeatMove}
                  onPointerLeave={handleHeatLeave}
                >
                  <div
                    ref={tipRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 top-0 z-10 whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-[11.5px] font-medium text-paper opacity-0 shadow-[0_10px_24px_-12px_rgba(13,14,17,0.7)]"
                  />
                  <svg
                    viewBox={`0 0 ${MAP_W} ${MAP_H + MAP_TOP}`}
                    className="h-auto w-full"
                    role="img"
                    aria-label={`GitHub contribution heatmap from ${RANGE_LABEL}: ${contributions.total} contributions across ${contributions.days.length} days.`}
                  >
                    {MONTHS.map((month) => (
                      <text
                        key={`${month.col}-${month.label}`}
                        x={month.col * (CELL + GAP)}
                        y={10}
                        fontSize={11}
                        className="fill-muted-ink"
                      >
                        {month.label}
                      </text>
                    ))}
                    {contributions.days.map((item, index) => {
                      const col = Math.floor(index / 7);
                      const row = index % 7;
                      const isToday = item.date === TODAY_DATE;
                      return (
                        <rect
                          key={item.date}
                          data-i={index}
                          className="hm-cell"
                          x={col * (CELL + GAP)}
                          y={MAP_TOP + row * (CELL + GAP)}
                          width={CELL}
                          height={CELL}
                          rx={2.5}
                          fill={LEVEL_FILL[item.level] ?? LEVEL_FILL[0]}
                          {...(isToday ? { stroke: "#0d0e11", strokeWidth: 1.4, strokeOpacity: 0.6 } : {})}
                        >
                          <title>{`${item.count} contribution${item.count === 1 ? "" : "s"} on ${item.date}`}</title>
                        </rect>
                      );
                    })}
                  </svg>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-muted-ink">
                  <span className="tabular-nums">{RANGE_LABEL}</span>
                  <span className="flex items-center gap-1.5" aria-hidden="true">
                    Less
                    {LEVEL_FILL.map((fill) => (
                      <span
                        key={fill}
                        className="inline-block size-[10px] rounded-[2.5px]"
                        style={{ background: fill }}
                      />
                    ))}
                    More
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

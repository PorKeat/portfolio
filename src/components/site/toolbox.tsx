"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import CountUp from "@/components/reactbits/CountUp";
import { github } from "@/data/github";
import { site, skillGroups } from "@/data/site";
import { Reveal } from "./reveal";
import { RiseHeading } from "./rise-heading";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const BAR_COLORS = ["var(--brand)", "#0d0e11", "#0d0e11", "#55524c", "#8f8a7e", "#b3ada0", "#c9c3b6"];

const stats = [
  { value: github.totals.repos, label: "Public repositories" },
  { value: github.totals.stars, label: "Stars earned" },
  { value: github.totals.forks, label: "Forks" },
  { value: github.profile.followers, label: "Followers" },
];

const DATA_YEAR = github.fetchedAt.slice(0, 4);

export function Toolbox() {
  const sectionRef = useRef<HTMLElement>(null);
  const barsRef = useRef<HTMLUListElement>(null);
  const languages = github.totals.languages.slice(0, 7);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const el = barsRef.current;
      if (!section || !el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.from(el.querySelectorAll(".lang-bar"), {
        scaleX: 0,
        duration: 1.15,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: { trigger: el, start: "top 82%", once: true },
      });

      gsap.from(".skill-group", {
        y: 32,
        autoAlpha: 0,
        duration: 0.85,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: { trigger: ".toolbox-skills", start: "top 84%", once: true },
      });
      gsap.from(".skill-dot", {
        scale: 0,
        duration: 0.55,
        ease: "back.out(2.2)",
        stagger: 0.12,
        scrollTrigger: { trigger: ".toolbox-skills", start: "top 84%", once: true },
      });

      // Gentle layered drift as the section passes the viewport.
      const mm = gsap.matchMedia();
      const drift = {
        ease: "none" as const,
        scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top" as const, scrub: 1 },
      };
      mm.add("(min-width: 1024px)", () => {
        gsap.fromTo(".toolbox-title", { y: 26 }, { y: -30, ...drift });
        gsap.fromTo(".toolbox-lead", { y: 48 }, { y: -16, ...drift });
        gsap.fromTo(".toolbox-card", { y: 34 }, { y: -30, ...drift });
        gsap.fromTo(".toolbox-skills", { y: 58 }, { y: -14, ...drift });
      });
      mm.add("(max-width: 1023px)", () => {
        gsap.fromTo(".toolbox-title", { y: 16 }, { y: -16, ...drift });
        gsap.fromTo(".toolbox-lead", { y: 26 }, { y: -8, ...drift });
      });
      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section id="toolbox" ref={sectionRef} className="section-pad relative bg-paper">
      <div className="frame">
        <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <RiseHeading
            as="h2"
            className="toolbox-title display-face text-[clamp(46px,6.4vw,96px)] lg:col-span-6"
          >
            Toolbox
          </RiseHeading>
          <p className="toolbox-lead max-w-[48ch] text-[16px] leading-[1.65] text-ink/75 lg:col-span-6 lg:justify-self-end lg:pb-2">
            The tools I use to design, ship and run software.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-12 lg:gap-14">
          {/* Real GitHub language split */}
          <Reveal className="lg:col-span-5" y={34}>
            <div className="toolbox-card rounded-3xl bg-paper-deep p-6 sm:p-8">
              <h3 className="text-[19px] font-semibold tracking-[-0.01em]">Where the code lives</h3>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted-ink">
                Bytes by language across {github.totals.repos} public repositories.
              </p>
              <ul ref={barsRef} className="mt-7 space-y-4">
                {languages.map((lang, index) => (
                  <li key={lang.name}>
                    <div className="flex items-baseline justify-between gap-4 text-[14.5px]">
                      <span className="font-medium text-ink">{lang.name}</span>
                      <span className="tabular-nums text-muted-ink">{lang.pct}%</span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-ink/[0.07]">
                      <span
                        className="lang-bar block h-full origin-left rounded-full"
                        style={{
                          width: `${Math.max(lang.pct, 2)}%`,
                          background: BAR_COLORS[Math.min(index, BAR_COLORS.length - 1)],
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          {/* Skill groups */}
          <div className="toolbox-skills grid content-between gap-x-12 gap-y-10 sm:grid-cols-2 lg:col-span-7">
            {skillGroups.map((group) => (
              <div key={group.title} className="skill-group">
                <h3 className="flex items-center gap-2.5 text-[18px] font-semibold tracking-[-0.01em]">
                  <span className="skill-dot size-2 rounded-full bg-brand" aria-hidden="true" />
                  {group.title}
                </h3>
                <p className="mt-2 max-w-[42ch] text-[14.5px] leading-[1.6] text-muted-ink">
                  {group.blurb}
                </p>
                <p className="mt-4 text-[16px] leading-[2] text-ink/85">
                  {group.items.map((item, index) => (
                    <span key={item}>
                      {item}
                      {index < group.items.length - 1 && (
                        <>
                          {" "}
                          <span className="text-ink/35" aria-hidden="true">
                            ·
                          </span>{" "}
                        </>
                      )}
                    </span>
                  ))}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Open-source footprint: real numbers from GitHub */}
        <Reveal className="mt-16 lg:mt-20" stagger={0.07}>
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 border-t hairline pt-8 sm:grid-cols-4 lg:pt-10">
            {stats.map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-[clamp(46px,4.6vw,68px)] leading-[0.88] text-ink">
                  <CountUp to={stat.value} duration={1.6} />
                </p>
                <p className="mt-2.5 text-[14px] text-muted-ink">{stat.label}</p>
              </div>
            ))}
          </div>
          <p className="mt-7 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] text-muted-ink">
            <span>
              From the public GitHub profile, December {DATA_YEAR}. Refresh with{" "}
              <code className="rounded bg-paper-deep px-1.5 py-0.5 font-mono text-[12.5px] text-ink">
                node scripts/fetch-github.mjs
              </code>
              .
            </span>
            <a
              href={site.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-ink underline decoration-brand decoration-2 underline-offset-4 transition-colors hover:text-brand-deep"
            >
              {site.githubHandle}
              <ArrowUpRight className="size-3.5" />
            </a>
          </p>
        </Reveal>
      </div>
    </section>
  );
}

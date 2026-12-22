"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ScrollReveal from "@/components/reactbits/ScrollReveal";
import { aboutFacts, aboutStatement, education, terminalLines } from "@/data/site";
import { Reveal } from "./reveal";
import { RiseHeading } from "./rise-heading";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function TerminalCard() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const lines = el.querySelectorAll(".term-line");
      gsap.from(lines, {
        autoAlpha: 0,
        y: 10,
        duration: 0.45,
        ease: "power2.out",
        stagger: 0.16,
        scrollTrigger: { trigger: el, start: "top 78%", once: true },
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="overflow-hidden rounded-2xl bg-ink text-paper">
      <div className="flex items-center justify-between border-b border-paper/10 px-5 py-3">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-paper/20" />
          <span className="size-2.5 rounded-full bg-paper/20" />
          <span className="size-2.5 rounded-full bg-brand" />
        </span>
        <span className="font-mono text-[12px] text-dark-muted">seng@porkeat — zsh</span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-dark-muted">
          <span className="size-1.5 rounded-full bg-emerald-400" />
          online
        </span>
      </div>
      <div
        className="px-5 py-5 font-mono text-[13px] leading-[1.75] sm:px-6 sm:py-6 sm:text-[14px]"
        role="img"
        aria-label="Terminal snippet: seng porkeat — DevOps and cloud engineer; focus on cloud-native, developer tools and secure delivery; currently building KubeView, Inko and nexora from Phnom Penh; open to new opportunities."
      >
        {terminalLines.map((line) => (
          <div key={line.prompt} className="term-line mb-3 last:mb-0" aria-hidden="true">
            <p>
              <span className="text-brand">➜</span> <span className="text-paper/45">~</span>{" "}
              <span className="text-paper/55">$</span>{" "}
              <span className="text-paper/80">{line.prompt}</span>
            </p>
            <p className={`pl-4 ${line.tone === "accent" ? "text-brand" : "text-paper"}`}>{line.text}</p>
          </div>
        ))}
        <p className="term-line flex items-center gap-2" aria-hidden="true">
          <span className="text-brand">➜</span>
          <span className="text-paper/45">~</span>
          <span className="inline-block h-[15px] w-[8px] animate-pulse bg-brand motion-reduce:animate-none" />
        </p>
      </div>
    </div>
  );
}

export function About() {
  return (
    <section id="about" className="section-pad relative scroll-mt-4 bg-paper">
      <div className="frame">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <RiseHeading as="h2" className="display-face text-[clamp(46px,6vw,84px)]">
            About
          </RiseHeading>
          <p className="max-w-[38ch] text-[15px] leading-relaxed text-muted-ink">
            Engineer, student and maker in Phnom Penh — most at home where infrastructure meets
            product.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-10 border-t hairline pt-10 md:mt-14 md:pt-14 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-8">
            <ScrollReveal
              baseOpacity={0.16}
              baseRotation={0}
              enableBlur={false}
              stagger={0.035}
              smoothing={0.35}
              mode="scrub"
              effect="rise"
              duration={0.9}
              highlightColor="#c9320b"
              containerClassName="!my-0 !font-sans"
              textClassName="!text-[clamp(22px,2.7vw,38px)] !leading-[1.3] !font-medium !tracking-[-0.02em] text-ink"
            >
              {aboutStatement}
            </ScrollReveal>
          </div>

          <Reveal className="lg:col-span-4 lg:pl-4" stagger={0.07}>
            {aboutFacts.map((fact) => (
              <div key={fact.label} className="border-t hairline pt-3.5 pb-5 first:border-t-0 first:pt-0">
                <p className="text-[12.5px] font-medium tracking-[0.02em] text-muted-ink">
                  {fact.label}
                </p>
                <p className="mt-1.5 text-[15px] font-medium leading-snug text-ink">{fact.value}</p>
              </div>
            ))}
          </Reveal>
        </div>

        <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-7" y={34}>
            <TerminalCard />
          </Reveal>

          <Reveal className="lg:col-span-5" y={34} delay={0.08}>
            <h3 className="text-[18px] font-semibold tracking-[-0.01em]">Education</h3>
            <p className="mt-1.5 text-[14px] leading-relaxed text-muted-ink">
              MIS at SETEC Institute · Software Expert Training at ISTAD.
            </p>
            <ol className="mt-6">
              {education.map((item) => (
                <li key={item.year} className="grid grid-cols-[68px_1fr] gap-4 border-t hairline py-4 first:border-t-0 first:pt-0">
                  <span className="font-display text-[28px] leading-none text-brand-deep">{item.year}</span>
                  <div>
                    <p className="text-[15.5px] font-semibold leading-snug">
                      {item.title} <span className="font-normal text-muted-ink">· {item.place}</span>
                    </p>
                    <p className="mt-1 text-[14px] leading-relaxed text-ink/70">{item.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

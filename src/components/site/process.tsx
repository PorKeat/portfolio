"use client";

import { Fragment, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowDown, ArrowRight, Check } from "lucide-react";
import { RiseHeading } from "./rise-heading";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/* ── Step artefacts ─────────────────────────────────────────────────────── */

const BRIEFS = [
  { project: "KubeView", accent: "#f08a42", brief: "“Kubernetes in full view, with no agent in the cluster.”" },
  { project: "Nexora", accent: "#ff7a3d", brief: "“No more secrets pasted into chat.”" },
  { project: "Inko", accent: "#3d7bff", brief: "“A whiteboard that gets out of the way.”" },
];

const LAYERS = [
  { name: "Interface", tech: "Next.js · React 19 · Tailwind 4", note: "static export" },
  { name: "Host", tech: "Tauri 2 · Rust", note: "< 80 MB RAM" },
  { name: "Engine", tech: "Go sidecar · client-go", note: "watch streams" },
  { name: "Cluster", tech: "Kubernetes API", note: "no in-cluster agent" },
];

const BUILD_UI = ["Next.js 16", "React 19", "shadcn/ui", "React Bits", "GSAP", "Tailwind 4"];
const BUILD_ENGINE = ["TypeScript", "Go", "Java 25", "Spring Boot", "Rust", "PostgreSQL"];
const PIPELINE = ["Push", "Build", "Test", "Deploy"];

function BriefArt() {
  return (
    <div className="rounded-3xl border border-paper/12 bg-paper/[0.045] p-6 sm:p-7">
      <p className="font-mono text-[12px] text-paper/45">the one-line brief</p>
      <ul className="mt-5 space-y-4">
        {BRIEFS.map((item) => (
          <li key={item.project} className="art-item flex gap-3.5 border-t border-paper/10 pt-4 first:border-t-0 first:pt-0">
            <span
              className="mt-[7px] size-1.5 shrink-0 rounded-full"
              style={{ background: item.accent }}
              aria-hidden="true"
            />
            <div>
              <p className="text-[13.5px] font-semibold text-paper">{item.project}</p>
              <p className="mt-0.5 text-[15px] leading-[1.55] text-paper/70">{item.brief}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-[13px] text-paper/45">Written before the first commit.</p>
    </div>
  );
}

function ArchitectureArt() {
  return (
    <div className="rounded-3xl border border-paper/12 bg-paper/[0.045] p-6 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[12px] text-paper/45">kubeview, layers that fail independently</p>
        <span className="rounded-full border border-paper/15 px-2.5 py-0.5 text-[11.5px] text-paper/55">
          local-first
        </span>
      </div>
      <ol className="mt-5">
        {LAYERS.map((layer, index) => (
          <li key={layer.name}>
            <div className="art-item flex items-baseline gap-3 rounded-2xl border border-paper/12 bg-ink/60 px-4 py-3 sm:gap-4">
              <span className="w-[62px] shrink-0 font-mono text-[11.5px] text-paper/45 sm:w-[70px]">
                {layer.name}
              </span>
              <span className="text-[13.5px] font-medium text-paper sm:text-[14px]">{layer.tech}</span>
              <span className="ml-auto hidden text-right text-[12px] text-paper/45 md:block">
                {layer.note}
              </span>
            </div>
            {index < LAYERS.length - 1 && (
              <div className="flex justify-center py-1.5 text-paper/30" aria-hidden="true">
                <ArrowDown className="size-3.5" />
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

function BuildArt() {
  return (
    <div className="rounded-3xl border border-paper/12 bg-paper/[0.045] p-6 sm:p-7">
      <p className="font-mono text-[12px] text-paper/45">one repo, two surfaces</p>
      <div className="mt-5">
        <p className="text-[12.5px] font-medium text-paper/50">Interface</p>
        <ul className="mt-2.5 flex flex-wrap gap-1.5">
          {BUILD_UI.map((tool) => (
            <li
              key={tool}
              className="art-item rounded-full border border-paper/15 px-3 py-1.5 text-[13px] font-medium text-paper/80"
            >
              {tool}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-5 border-t border-paper/10 pt-5">
        <p className="text-[12.5px] font-medium text-paper/50">Engine</p>
        <ul className="mt-2.5 flex flex-wrap gap-1.5">
          {BUILD_ENGINE.map((tool) => (
            <li
              key={tool}
              className="art-item rounded-full border border-paper/15 px-3 py-1.5 text-[13px] font-medium text-paper/80"
            >
              {tool}
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-5 border-t border-paper/10 pt-4 text-[13.5px] leading-relaxed text-paper/55">
        Every state designed: loading, empty, error, offline. Keyboard-first and
        reduced-motion safe.
      </p>
    </div>
  );
}

function PipelineArt() {
  return (
    <div className="rounded-3xl border border-paper/12 bg-paper/[0.045] p-6 sm:p-7">
      <p className="font-mono text-[12px] text-paper/45">every push, same routine</p>
      <ol className="mt-5 flex items-center gap-1.5">
        {PIPELINE.map((stage, index) => (
          <Fragment key={stage}>
            <li className="art-item flex flex-1 flex-col items-center gap-1.5 rounded-2xl border border-paper/12 bg-ink/60 px-2 py-3">
              <span className="flex size-5 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
                <Check className="size-3" strokeWidth={3} aria-hidden="true" />
              </span>
              <span className="text-[12.5px] font-medium text-paper sm:text-[13px]">{stage}</span>
            </li>
            {index < PIPELINE.length - 1 && (
              <li className="shrink-0 text-paper/30" aria-hidden="true">
                <ArrowRight className="size-3.5" />
              </li>
            )}
          </Fragment>
        ))}
      </ol>
      <ul className="mt-5 space-y-2.5 border-t border-paper/10 pt-4 text-[13.5px] leading-relaxed text-paper/65">
        <li className="art-item">
          <span className="font-medium text-paper/90">CI/CD:</span> GitHub Actions · Argo CD ·
          Woodpecker / LynxCI
        </li>
        <li className="art-item">
          <span className="font-medium text-paper/90">Secrets:</span> AES-256-GCM envelopes,
          rollbacks, audit logs
        </li>
        <li className="art-item">
          <span className="font-medium text-paper/90">Observability:</span> Prometheus · Grafana ·
          live health checks
        </li>
      </ul>
    </div>
  );
}

/* ── Steps ──────────────────────────────────────────────────────────────── */

type Step = {
  id: string;
  label: string;
  title: string;
  body: string;
  artefact: ReactNode;
};

const STEPS: Step[] = [
  {
    id: "01",
    label: "Understand",
    title: "Find the sharp edge.",
    body: "Every project starts messy. I find the one thing that has to feel effortless, write it as one sentence, and let that sentence decide.",
    artefact: <BriefArt />,
  },
  {
    id: "02",
    label: "Architect",
    title: "Layers first. Cleverness later.",
    body: "I split systems where they can fail independently: interface, typed API, engine. If one layer stalls, the rest keeps talking.",
    artefact: <ArchitectureArt />,
  },
  {
    id: "03",
    label: "Build",
    title: "Boring where it counts.",
    body: "Interface and engine share one repo, designed in every state. Typed end to end, accessible by default.",
    artefact: <BuildArt />,
  },
  {
    id: "04",
    label: "Operate",
    title: "If it isn’t automated, it isn’t done.",
    body: "Every push runs the pipeline. Infrastructure, secrets and audit logs ship with the product, so the 3 a.m. page stays quiet.",
    artefact: <PipelineArt />,
  },
];

export function Process() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const labelsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const stRef = useRef<ScrollTrigger | null>(null);
  const lastActiveRef = useRef(-1);
  const jumpRef = useRef<(index: number) => void>(() => {});

  useGSAP(
    () => {
      const section = sectionRef.current;
      const stage = stageRef.current;
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!section || !stage || !viewport || !track) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const panels = Array.from(track.querySelectorAll<HTMLElement>(".process-panel"));
      if (!panels.length) return;

      // Each panel's artefact pieces cascade in once (when that step becomes active).
      const playStep = (index: number) => {
        const panel = panels[index];
        if (!panel) return;
        const numeral = panel.querySelector<HTMLElement>(".step-numeral");
        if (numeral) {
          gsap.fromTo(
            numeral,
            { yPercent: 22, autoAlpha: 0.35 },
            { yPercent: 0, autoAlpha: 1, duration: 0.65, ease: "power3.out", overwrite: true },
          );
        }
        const items = panel.querySelectorAll<HTMLElement>(".art-item");
        if (!items.length) return;
        gsap.fromTo(
          items,
          { y: 14, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.45, stagger: 0.05, ease: "power2.out", overwrite: true },
        );
      };

      // The scrub timeline has one slot per panel: each slide takes the last 40%
      // of the previous slot and is followed by a hold, so every step rests fully
      // framed before the next one arrives.
      const setActive = (progress: number) => {
        const time = progress * panels.length;
        const index = Math.min(panels.length - 1, Math.max(0, Math.floor(time + 0.0001)));
        if (fillRef.current) fillRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
        if (countRef.current) countRef.current.textContent = `0${index + 1} / 0${panels.length}`;
        labelsRef.current.forEach((label, i) => {
          const on = i === index;
          label?.setAttribute("data-active", String(on));
          if (on) label?.setAttribute("aria-current", "step");
          else label?.removeAttribute("aria-current");
        });
        if (index !== lastActiveRef.current) {
          lastActiveRef.current = index;
          playStep(index);
        }
      };

      // Clicking a rail step scrolls straight to that step's hold position.
      const jumpToStep = (index: number) => {
        const st = stRef.current;
        if (!st) return;
        const y = st.start + ((index + 0.12) / panels.length) * (st.end - st.start);
        const lenis = window.__lenis;
        if (lenis) lenis.scrollTo(y, { duration: 1.1 });
        else window.scrollTo({ top: y, behavior: "auto" });
      };
      jumpRef.current = jumpToStep;

      const mm = gsap.matchMedia();

      // Desktop: pin the stage and scrub horizontally through the four steps.
      mm.add("(min-width: 1024px)", () => {
        const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
        const step = () => distance() / Math.max(1, panels.length - 1);
        setActive(0);

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${distance() + window.innerHeight * 0.45}`,
            pin: stage,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onRefresh: (self) => {
              stRef.current = self;
            },
            onUpdate: (self) => {
              stRef.current = self;
              setActive(self.progress);
            },
          },
        });

        for (let i = 1; i < panels.length; i++) {
          tl.to(track, { x: () => -step() * i, duration: 0.4, ease: "power2.inOut" }, i - 0.4);
          // The incoming panel settles in with a touch of depth.
          tl.fromTo(
            panels[i],
            {
              scale: 0.965,
              autoAlpha: 0.55,
              rotationY: -5,
              clipPath: "inset(0% 0% 0% 9%)",
              transformPerspective: 1100,
              transformOrigin: "50% 50%",
            },
            {
              scale: 1,
              autoAlpha: 1,
              rotationY: 0,
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 0.4,
              ease: "power2.out",
              immediateRender: false,
            },
            i - 0.4,
          );
        }
        // zero-length set at the end pads the last hold to a full slot
        tl.set(track, { x: () => -distance() }, panels.length);

        return () => {
          gsap.set(track, { clearProps: "transform" });
          gsap.set(panels, { clearProps: "transform,opacity,visibility,clipPath" });
          lastActiveRef.current = -1;
          stRef.current = null;
          jumpRef.current = () => {};
          setActive(0);
        };
      });

      // Mobile / tablet: the same panels stack and reveal as you scroll.
      mm.add("(max-width: 1023px)", () => {
        panels.forEach((panel) => {
          gsap.from(panel, {
            y: 36,
            autoAlpha: 0,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: { trigger: panel, start: "top 86%", once: true },
          });
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section id="process" ref={sectionRef} className="field-ink relative">
      <div
        ref={stageRef}
        className="process-stage flex min-h-[100svh] flex-col justify-between bg-ink py-20 lg:h-[100svh] lg:py-0"
      >
        <div className="frame flex w-full flex-1 flex-col pt-2 lg:min-h-0 lg:pt-[92px]">
          <div className="process-head flex shrink-0 flex-wrap items-end justify-between gap-4 lg:gap-8">
            <RiseHeading
              as="h2"
              className="display-face text-[clamp(42px,5.4vw,80px)] leading-[0.84] text-paper"
            >
              How I ship
            </RiseHeading>
            <p className="max-w-[44ch] text-[15.5px] leading-[1.6] text-paper/65">
              Four moves I repeat on every project, from first brief to quiet 3 a.m.
            </p>
          </div>

          <div
            ref={viewportRef}
            className="process-viewport mt-10 lg:mt-6 lg:min-h-0 lg:flex-1 lg:overflow-hidden"
          >
            <div
              ref={trackRef}
              className="process-track flex h-full flex-col gap-16 lg:flex-row lg:gap-0"
            >
              {STEPS.map((step) => (
                <article
                  key={step.id}
                  className="process-panel relative isolate flex w-full shrink-0 flex-col justify-center gap-8 pb-2 lg:h-full lg:flex-row lg:items-center lg:gap-14 lg:pb-0 lg:pr-3"
                  aria-labelledby={`process-${step.id}`}
                >
                  <div className="relative lg:w-[44%]">
                    <span
                      aria-hidden="true"
                      className="step-numeral will-change-transform display-face pointer-events-none block select-none text-[clamp(92px,11.5vw,180px)] leading-[0.74] tracking-[-0.02em] text-paper/[0.1]"
                    >
                      {step.id}
                    </span>
                    <p className="mt-5 flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-paper/55 lg:mt-7">
                      <span className="h-px w-7 bg-brand" aria-hidden="true" />
                      {step.label}
                    </p>
                    <h3
                      id={`process-${step.id}`}
                      className="display-face mt-4 text-[clamp(38px,4.4vw,64px)] leading-[0.9] text-paper"
                    >
                      {step.title}
                    </h3>
                    <p className="mt-5 max-w-[46ch] text-[16px] leading-[1.7] text-paper/70">
                      {step.body}
                    </p>
                  </div>
                  <div className="process-artefact relative lg:w-[56%]">{step.artefact}</div>
                </article>
              ))}
            </div>
          </div>

          <div className="process-rail mt-6 hidden shrink-0 lg:block lg:pb-7">
            <div className="flex items-center gap-5">
              <div className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-paper/12">
                <span
                  ref={fillRef}
                  className="absolute inset-0 origin-left rounded-full bg-brand"
                  style={{ transform: "scaleX(0)" }}
                />
              </div>
              <span ref={countRef} className="font-mono text-[12px] tabular-nums text-paper/55">
                01 / 04
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between gap-4 text-[13px] font-medium">
              {STEPS.map((step, index) => (
                <button
                  key={step.id}
                  type="button"
                  ref={(el) => {
                    labelsRef.current[index] = el;
                  }}
                  onClick={() => jumpRef.current(index)}
                  data-active={index === 0 ? "true" : "false"}
                  aria-label={`Jump to step ${step.id}: ${step.label}`}
                  className="process-rail-label cursor-pointer rounded-sm text-paper/55 transition-colors duration-300 hover:text-paper/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand data-[active=true]:text-paper"
                >
                  <span className="mr-2 text-brand">{step.id}</span>
                  {step.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

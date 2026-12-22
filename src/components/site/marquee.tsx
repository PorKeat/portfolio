"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { marqueeItems } from "@/data/site";

gsap.registerPlugin(ScrollTrigger);

function Star({ className = "text-ink/85" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`mx-6 size-[18px] shrink-0 md:mx-8 md:size-[22px] ${className}`}
      aria-hidden="true"
    >
      <path
        d="M12 0c.7 6.4 5.6 11.3 12 12-6.4.7-11.3 5.6-12 12-.7-6.4-5.6-11.3-12-12C6.4 11.3 11.3 6.4 12 0Z"
        fill="currentColor"
      />
    </svg>
  );
}

const REVERSE_ITEMS = [...marqueeItems].reverse();

/**
 * Dual-row editorial ticker between the hero and About.
 * - vermilion row runs forward, ink/outline row runs the other way
 * - scroll velocity accelerates both, eases back, and shears the rows
 * - the band opens from a clipped seam as it enters the viewport
 */
export function Marquee() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const rowARef = useRef<HTMLDivElement>(null);
  const rowBRef = useRef<HTMLDivElement>(null);
  const trackARef = useRef<HTMLDivElement>(null);
  const trackBRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const rowA = rowARef.current;
    const rowB = rowBRef.current;
    const trackA = trackARef.current;
    const trackB = trackBRef.current;
    if (!wrap || !rowA || !rowB || !trackA || !trackB) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let tick: (() => void) | null = null;
    let hovered = false;
    const onEnter = () => {
      hovered = true;
    };
    const onLeave = () => {
      hovered = false;
    };
    wrap.addEventListener("pointerenter", onEnter);
    wrap.addEventListener("pointerleave", onLeave);

    const ctx = gsap.context(() => {
      const forward = gsap.to(trackA, { xPercent: -50, ease: "none", duration: 46, repeat: -1 });
      const backward = gsap.fromTo(
        trackB,
        { xPercent: -50 },
        { xPercent: 0, ease: "none", duration: 54, repeat: -1 },
      );
      const boost = { value: 0, target: 0 };
      const shearA = gsap.quickTo(rowA, "skewX", { duration: 0.5, ease: "power2.out" });
      const shearB = gsap.quickTo(rowB, "skewX", { duration: 0.5, ease: "power2.out" });

      ScrollTrigger.create({
        trigger: wrap,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          // signed: scrolling back up briefly reverses the ticker
          boost.target = gsap.utils.clamp(-3.5, 5, self.getVelocity() / 900);
        },
      });

      gsap.fromTo(
        wrap,
        { clipPath: "inset(0 10% 0 10%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          ease: "none",
          scrollTrigger: { trigger: wrap, start: "top bottom", end: "top 58%", scrub: 1 },
        },
      );

      tick = () => {
        boost.target *= 0.9;
        boost.value += (boost.target - boost.value) * 0.09;
        const scale = hovered ? 0.14 : 1 + boost.value;
        forward.timeScale(scale);
        backward.timeScale(scale);
        shearA(boost.value * 0.55);
        shearB(-boost.value * 0.55);
      };
      gsap.ticker.add(tick);
    }, wrap);

    return () => {
      if (tick) gsap.ticker.remove(tick);
      wrap.removeEventListener("pointerenter", onEnter);
      wrap.removeEventListener("pointerleave", onLeave);
      ctx.revert();
    };
  }, []);

  return (
    <div ref={wrapRef} className="field-brand relative overflow-hidden border-y border-ink">
      {/* Primary vermilion ticker */}
      <div ref={rowARef} className="marquee-row relative py-4 will-change-transform md:py-5">
        <div ref={trackARef} className="marquee-track flex w-max items-center">
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              className="flex shrink-0 items-center"
              aria-hidden={copy === 1 ? true : undefined}
            >
              {marqueeItems.map((item) => (
                <li key={`${copy}-${item}`} className="flex items-center">
                  <span className="display-face whitespace-nowrap text-[26px] text-ink md:text-[34px]">
                    {item}
                  </span>
                  <Star className="text-ink/85" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      {/* Reverse outline ticker */}
      <div
        ref={rowBRef}
        aria-hidden="true"
        className="marquee-row relative border-t border-ink/25 bg-ink py-2.5 will-change-transform md:py-3"
      >
        <div ref={trackBRef} className="marquee-track flex w-max items-center">
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex shrink-0 items-center" aria-hidden="true">
              {REVERSE_ITEMS.map((item) => (
                <li key={`${copy}-${item}`} className="flex items-center">
                  <span className="display-face whitespace-nowrap text-[19px] text-transparent [-webkit-text-stroke:1px_rgba(242,240,235,0.5)] md:text-[23px]">
                    {item}
                  </span>
                  <Star className="mx-5 size-3.5 text-brand md:mx-6 md:size-4" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}

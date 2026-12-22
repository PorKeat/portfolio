"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { marqueeItems } from "@/data/site";

gsap.registerPlugin(ScrollTrigger);

function Star() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="mx-6 size-[18px] shrink-0 text-ink/85 md:mx-8 md:size-[22px]"
      aria-hidden="true"
    >
      <path
        d="M12 0c.7 6.4 5.6 11.3 12 12-6.4.7-11.3 5.6-12 12-.7-6.4-5.6-11.3-12-12C6.4 11.3 11.3 6.4 12 0Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * Infinite editorial ticker between the hero and the about section.
 * Scroll velocity momentarily accelerates the loop so fast scrolling carries
 * the eye across the seam; it eases back to its cruising speed on its own.
 */
export function Marquee() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const track = trackRef.current;
    if (!wrap || !track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let tick: (() => void) | null = null;
    let hovered = false;
    const onEnter = () => { hovered = true; };
    const onLeave = () => { hovered = false; };
    wrap.addEventListener("pointerenter", onEnter);
    wrap.addEventListener("pointerleave", onLeave);

    const ctx = gsap.context(() => {
      const tween = gsap.to(track, { xPercent: -50, ease: "none", duration: 44, repeat: -1 });
      const boost = { value: 0, target: 0 };

      ScrollTrigger.create({
        trigger: wrap,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          // signed: scrolling back up briefly reverses the ticker
          boost.target = gsap.utils.clamp(-3.5, 5, self.getVelocity() / 900);
        },
      });

      tick = () => {
        boost.target *= 0.9;
        boost.value += (boost.target - boost.value) * 0.09;
        tween.timeScale(hovered ? 0.14 : 1 + boost.value);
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
    <div
      ref={wrapRef}
      className="field-brand relative overflow-hidden border-y border-ink py-5 md:py-6"
    >
      <div ref={trackRef} className="marquee-track flex w-max items-center">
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
                <Star />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

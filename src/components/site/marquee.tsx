"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { marqueeItems } from "@/data/site";

gsap.registerPlugin(useGSAP);

function Star() {
  return (
    <svg viewBox="0 0 24 24" className="mx-6 size-[18px] shrink-0 text-brand md:mx-8 md:size-[22px]" aria-hidden="true">
      <path
        d="M12 0c.7 6.4 5.6 11.3 12 12-6.4.7-11.3 5.6-12 12-.7-6.4-5.6-11.3-12-12C6.4 11.3 11.3 6.4 12 0Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Infinite editorial ticker between the hero and the about section. */
export function Marquee() {
  const wrapRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const inner = wrapRef.current?.querySelector<HTMLElement>(".marquee-track");
      if (!inner) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const tween = gsap.to(inner, {
        xPercent: -50,
        ease: "none",
        duration: 42,
        repeat: -1,
      });
      return () => tween.kill();
    },
    { scope: wrapRef },
  );

  return (
    <div className="field-ink relative overflow-hidden border-y border-ink py-5 md:py-6" ref={wrapRef}>
      <div className="marquee-track flex w-max items-center">
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            className="flex shrink-0 items-center"
            aria-hidden={copy === 1 ? true : undefined}
          >
            {marqueeItems.map((item) => (
              <li key={`${copy}-${item}`} className="flex items-center">
                <span className="display-face whitespace-nowrap text-[26px] text-paper md:text-[34px]">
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

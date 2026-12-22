"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Section heading that rises out of a clipped baseline — the same motion as the
 * hero name, scaled for h2s. Content stays visible without JS / with reduced motion.
 */
export function RiseHeading({
  as: Tag = "span",
  children,
  className = "",
  innerClassName = "",
  delay = 0,
}: {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const inner = el.querySelector<HTMLElement>(".rise-inner");
      if (!inner) return;
      gsap.from(inner, {
        yPercent: 108,
        duration: 1.05,
        delay,
        ease: "power4.out",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      });
    },
    { scope: ref },
  );

  const Comp = Tag;
  return (
    <Comp
      ref={ref}
      className={`inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em] ${className}`}
    >
      <span className={`rise-inner block ${innerClassName}`}>{children}</span>
    </Comp>
  );
}

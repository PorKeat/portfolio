"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** stagger direct children (true) or animate the wrapper as one block (false) */
  stagger?: boolean | number;
  delay?: number;
  y?: number;
  duration?: number;
  start?: string;
  as?: ElementType;
};

/**
 * Scroll-triggered entrance. Content is fully visible without JS; the tween
 * only plays when the block scrolls into view and is skipped for reduced motion.
 */
export function Reveal({
  children,
  className,
  stagger = false,
  delay = 0,
  y = 28,
  duration = 0.9,
  start = "top 88%",
  as: Tag = "div",
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const targets = stagger ? Array.from(el.children) : [el];
      if (!targets.length) return;

      gsap.from(targets, {
        y,
        autoAlpha: 0,
        duration,
        delay,
        ease: "power3.out",
        stagger: typeof stagger === "number" ? stagger : stagger ? 0.09 : 0,
        scrollTrigger: { trigger: el, start, once: true },
      });
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}

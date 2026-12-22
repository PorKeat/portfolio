"use client";

import { useEffect } from "react";
import type Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/**
 * Lenis smooth scrolling wired into the GSAP ticker so ScrollTrigger stays in
 * sync. Desktop fine-pointer only, dynamically imported on idle; phones and
 * prefers-reduced-motion keep native scrolling (no Lenis in the initial JS).
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches) return;

    let cancelled = false;
    let lenis: Lenis | null = null;
    let raf: ((time: number) => void) | null = null;
    let idleId: number | undefined;
    let timeoutId: number | undefined;

    const start = async () => {
      const { default: LenisCtor } = await import("lenis");
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      lenis = new LenisCtor({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.5,
      });
      window.__lenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      raf = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    };

    type IdleWindow = Window & {
      requestIdleCallback?: (callback: IdleRequestCallback, options?: IdleRequestOptions) => number;
      cancelIdleCallback?: (handle: number) => void;
    };
    const idleWindow = window as IdleWindow;
    if (idleWindow.requestIdleCallback) {
      idleId = idleWindow.requestIdleCallback(() => void start(), { timeout: 1600 });
    } else {
      timeoutId = window.setTimeout(() => void start(), 800);
    }

    return () => {
      cancelled = true;
      if (idleId !== undefined) idleWindow.cancelIdleCallback?.(idleId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      if (raf) gsap.ticker.remove(raf);
      lenis?.destroy();
      delete window.__lenis;
    };
  }, []);

  return null;
}

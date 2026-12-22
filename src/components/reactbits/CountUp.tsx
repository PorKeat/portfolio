'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface CountUpProps {
  to: number;
  from?: number;
  delay?: number;
  duration?: number;
  className?: string;
  style?: CSSProperties;
  startWhen?: boolean;
  separator?: string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  trigger?: 'view' | 'load';
  onStart?: () => void;
  onEnd?: () => void;
}

const formatNumber = (
  value: number,
  { prefix = '', suffix = '', separator = '', decimals }: Pick<CountUpProps, 'prefix' | 'suffix' | 'separator' | 'decimals'>,
) => {
  const fixed = Math.abs(value).toFixed(decimals ?? 0);
  const [int, frac] = fixed.split('.');
  const grouped = separator ? int.replace(/\B(?=(\d{3})+(?!\d))/g, separator) : int;
  return `${value < 0 ? '-' : ''}${prefix}${grouped}${frac ? `.${frac}` : ''}${suffix}`;
};

/**
 * Lightweight count-up: GSAP tween (already on the page) instead of the
 * motion/react runtime, animated when scrolled into view.
 */
export default function CountUp({
  to,
  from = 0,
  delay = 0,
  duration = 2,
  className = '',
  style,
  startWhen = true,
  separator = '',
  prefix = '',
  suffix = '',
  decimals,
  trigger = 'view',
  onStart,
  onEnd,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const initial = formatNumber(from, { prefix, suffix, separator, decimals });

  useEffect(() => {
    const el = ref.current;
    if (!el || !startWhen) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || duration <= 0) {
      el.textContent = formatNumber(to, { prefix, suffix, separator, decimals });
      return;
    }

    const counter = { value: from };
    el.textContent = formatNumber(from, { prefix, suffix, separator, decimals });
    let scrollTrigger: ScrollTrigger | null = null;

    const tween = gsap.to(counter, {
      value: to,
      duration,
      delay,
      ease: 'power2.out',
      paused: trigger === 'view',
      onStart,
      onUpdate: () => {
        el.textContent = formatNumber(counter.value, { prefix, suffix, separator, decimals });
      },
      onComplete: () => {
        el.textContent = formatNumber(to, { prefix, suffix, separator, decimals });
        onEnd?.();
      },
    });

    if (trigger === 'view') {
      scrollTrigger = ScrollTrigger.create({
        trigger: el,
        start: 'top 94%',
        once: true,
        onEnter: () => tween.play(),
      });
    }

    return () => {
      tween.kill();
      scrollTrigger?.kill();
    };
  }, [to, from, delay, duration, startWhen, separator, prefix, suffix, decimals, trigger]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`} style={style}>
      {initial}
    </span>
  );
}

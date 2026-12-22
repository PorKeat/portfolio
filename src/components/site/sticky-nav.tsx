"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { navLinks } from "@/data/site";
import { scrollToHash } from "@/lib/scroll";
import { MaskMark } from "./mask-mark";
import { NavSheet } from "./nav-sheet";

const SECTION_IDS = navLinks.map((link) => link.href.slice(1));

/**
 * Floating glass command bar that drops in once the hero has scrolled away.
 * - hides while scrolling down, glides back on the slightest scroll up
 * - a sliding tint tracks the active section; a 2px vermilion hairline tracks
 *   overall scroll progress along the base of the pill
 * - the glass switches between light and dark tones depending on the section
 *   passing underneath it, so it stays legible over paper, ink and brand fields
 */
export function StickyNav() {
  const [pastHero, setPastHero] = useState(false);
  const [shown, setShown] = useState(false);
  const [active, setActive] = useState("");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [menuOpen, setMenuOpen] = useState(false);

  const progressRef = useRef<HTMLSpanElement>(null);
  const navListRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const lastY = useRef(0);
  const pastRef = useRef(false);
  const shownRef = useRef(false);
  const themeRef = useRef<"light" | "dark">("light");

  useEffect(() => {
    lastY.current = window.scrollY;

    const darkSections = Array.from(
      document.querySelectorAll<HTMLElement>(
        "main > .field-ink, main > .field-brand, footer.field-ink",
      ),
    );

    const update = () => {
      const y = window.scrollY;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max)).toFixed(4)})`;
      }

      // Match the glass tone to whatever section is under the floating pill.
      const nextTheme: "light" | "dark" = darkSections.some((section) => {
        const rect = section.getBoundingClientRect();
        return rect.top <= 44 && rect.bottom >= 44;
      })
        ? "dark"
        : "light";
      if (nextTheme !== themeRef.current) {
        themeRef.current = nextTheme;
        setTheme(nextTheme);
      }

      const past = y > window.innerHeight * 0.82;
      if (past !== pastRef.current) {
        pastRef.current = past;
        setPastHero(past);
      }

      if (!past) {
        if (shownRef.current) {
          shownRef.current = false;
          setShown(false);
        }
        lastY.current = y;
        return;
      }

      const dy = y - lastY.current;
      if (Math.abs(dy) > 5) {
        const next = dy < 0; // scrolling up reveals the bar again
        if (next !== shownRef.current) {
          shownRef.current = next;
          setShown(next);
        }
        lastY.current = y;
      }
    };

    const raf = window.requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // Track the section that currently owns the middle of the viewport.
  useEffect(() => {
    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (!sections.length || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: "-42% 0px -52% 0px", threshold: 0 },
    );
    sections.forEach((section) => io.observe(section));
    return () => io.disconnect();
  }, []);

  // Slide the active tint under the current link.
  const placeIndicator = useCallback(() => {
    const indicator = indicatorRef.current;
    if (!indicator) return;
    const target = active ? linkRefs.current[active] : null;
    if (!target) {
      indicator.style.opacity = "0";
      return;
    }
    indicator.style.width = `${target.offsetWidth}px`;
    indicator.style.transform = `translate3d(${target.offsetLeft}px, 0, 0)`;
    indicator.style.opacity = "1";
  }, [active]);

  useLayoutEffect(() => {
    placeIndicator();
  }, [placeIndicator, theme]);

  useEffect(() => {
    window.addEventListener("resize", placeIndicator);
    document.fonts?.ready.then(placeIndicator).catch(() => {});
    return () => window.removeEventListener("resize", placeIndicator);
  }, [placeIndicator]);

  const visible = pastHero && (shown || menuOpen);
  const go = (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    scrollToHash(href);
  };

  return (
    <>
      <header
        aria-hidden={!visible}
        inert={!visible}
        aria-label="Site navigation"
        className={`pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-3 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:top-4 sm:px-4 ${
          visible ? "translate-y-0 opacity-100" : "-translate-y-8 opacity-0"
        }`}
      >
        <div
          data-theme={theme}
          className={`nav-pill relative flex h-[58px] w-full max-w-[1120px] items-center justify-between gap-2 rounded-full border pl-4 pr-2.5 ${
            visible ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <a
            href="#top"
            onClick={go("#top")}
            className="group flex shrink-0 items-center gap-2.5"
            aria-label="Seng Porkeat, back to top"
          >
            <MaskMark className="size-7 transition-transform duration-500 group-hover:-rotate-6" />
            <span className="text-[14.5px] font-semibold tracking-[-0.01em]">
              Seng Porkeat
            </span>
            <span className="hidden border-l border-[color:var(--nav-border)] pl-2.5 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[color:var(--nav-fg-muted)] xl:inline">
              Alex KGM
            </span>
          </a>

          <nav
            aria-label="Sections"
            className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:block"
          >
            <div ref={navListRef} className="relative flex items-center gap-0.5 rounded-full p-1">
              <span
                ref={indicatorRef}
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1 left-0 top-1 rounded-full bg-[var(--nav-active)] opacity-0 transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
              {navLinks.map((link) => {
                const id = link.href.slice(1);
                const isActive = active === id;
                return (
                  <a
                    key={link.href}
                    ref={(el) => {
                      linkRefs.current[id] = el;
                    }}
                    href={link.href}
                    onClick={go(link.href)}
                    aria-current={isActive ? "location" : undefined}
                    data-active={isActive ? "true" : "false"}
                    className="relative z-10 rounded-full px-3.5 py-1.5 text-[13.5px] font-medium tracking-[-0.005em] text-[color:var(--nav-fg-muted)] transition-colors duration-300 hover:text-[color:var(--nav-fg)] data-[active=true]:text-[color:var(--nav-fg)]"
                  >
                    {link.label}
                  </a>
                );
              })}
            </div>
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("pf:command"))}
              aria-label="Open command palette"
              title="Search (⌘K)"
              className="inline-flex h-9 items-center gap-2 rounded-full px-2.5 text-[color:var(--nav-fg-muted)] transition-colors duration-300 hover:bg-[var(--nav-hover)] hover:text-[color:var(--nav-fg)]"
            >
              <Search className="size-4" />
              <kbd className="hidden items-center rounded-md border border-[color:var(--nav-border)] bg-[var(--nav-hover)] px-1.5 font-mono text-[10.5px] leading-5 text-[color:var(--nav-fg-muted)] xl:inline-flex">
                ⌘K
              </kbd>
            </button>

            <a
              href="#contact"
              onClick={go("#contact")}
              className="group hidden h-9 items-center gap-1.5 rounded-full bg-brand pl-4 pr-3.5 text-[13px] font-semibold text-brand-ink shadow-[0_10px_24px_-12px_rgba(255,74,28,0.95)] transition-all duration-300 hover:-translate-y-px hover:bg-[#ff5b31] sm:inline-flex"
            >
              Let&apos;s talk
              <ArrowUpRight
                className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                strokeWidth={2.4}
              />
            </a>

            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMenuOpen(true)}
              className="group inline-flex size-9 items-center justify-center rounded-full text-[color:var(--nav-fg)] transition-colors hover:bg-[var(--nav-hover)] lg:hidden"
            >
              <span className="flex w-4 flex-col items-end gap-[5px]" aria-hidden="true">
                <span className="h-[1.5px] w-4 rounded-full bg-current transition-all duration-300 group-hover:w-3" />
                <span className="h-[1.5px] w-3 rounded-full bg-current transition-all duration-300 group-hover:w-4" />
              </span>
            </button>
          </div>

          {/* Scroll progress hairline along the base of the pill. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-7 bottom-[5px] h-[2px] overflow-hidden rounded-full bg-[var(--nav-active)]"
          >
            <span
              ref={progressRef}
              className="block h-full w-full origin-left rounded-full bg-brand"
              style={{ transform: "scaleX(0)" }}
            />
          </span>
        </div>
      </header>

      <NavSheet open={menuOpen} onOpenChange={setMenuOpen} />
    </>
  );
}

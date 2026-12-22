"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, Search } from "lucide-react";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { navLinks, site } from "@/data/site";
import { scrollToHash } from "@/lib/scroll";
import { MaskMark } from "./mask-mark";

const SECTION_IDS = navLinks.map((link) => link.href.slice(1));

/**
 * Condensed bar that slides in once the hero has scrolled away.
 * - hides while scrolling down, returns on the slightest scroll up
 * - highlights the section crossing the middle of the viewport (aria-current)
 * - a 2px vermilion hairline tracks overall scroll progress
 */
export function StickyNav() {
  const [pastHero, setPastHero] = useState(false);
  const [shown, setShown] = useState(false);
  const [active, setActive] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const progressRef = useRef<HTMLSpanElement>(null);
  const lastY = useRef(0);
  const pastRef = useRef(false);
  const shownRef = useRef(false);

  useEffect(() => {
    lastY.current = window.scrollY;

    const update = () => {
      const y = window.scrollY;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max)).toFixed(4)})`;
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

  const visible = pastHero && shown;
  const go = (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    scrollToHash(href);
  };

  return (
    <>
      <header
        aria-hidden={!visible}
        inert={!visible}
        className={`fixed inset-x-0 top-0 z-40 border-b border-ink/10 bg-paper ${
          visible ? "translate-y-0" : "pointer-events-none -translate-y-full"
        } transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none`}
      >
        <div className="frame flex h-[64px] items-center justify-between gap-4">
          <a
            href="#top"
            onClick={go("#top")}
            className="group flex items-center gap-2.5"
            aria-label="Seng Porkeat — back to top"
          >
            <MaskMark className="size-7 transition-transform duration-500 group-hover:-rotate-6" />
            <span className="text-[14.5px] font-semibold tracking-[-0.01em]">Seng Porkeat</span>
            <span className="hidden border-l border-ink/15 pl-2.5 text-[12px] font-medium text-muted-ink sm:inline">
              Alex KGM
            </span>
          </a>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Sections">
            {navLinks.map((link) => {
              const isActive = active === link.href.slice(1);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={go(link.href)}
                  aria-current={isActive ? "location" : undefined}
                  data-active={isActive ? "true" : "false"}
                  className="nav-link relative text-[14px] font-medium text-ink/60 transition-colors hover:text-ink data-[active=true]:text-ink"
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("pf:command"))}
              aria-label="Open command palette"
              title="Search — ⌘K"
              className="inline-flex size-11 items-center justify-center rounded-full border border-ink/15 text-ink/65 transition-colors hover:border-ink/40 hover:text-ink"
            >
              <Search className="size-4" />
            </button>
            <a
              href="#contact"
              onClick={go("#contact")}
              className="hidden h-11 items-center rounded-full bg-ink px-5 text-[13.5px] font-medium text-paper transition-colors hover:bg-brand hover:text-brand-ink sm:inline-flex"
            >
              Let&apos;s talk
            </a>

            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Open menu"
                  className="inline-flex size-11 items-center justify-center rounded-full border border-ink/20 text-ink transition-colors hover:bg-ink hover:text-paper lg:hidden"
                >
                  <Menu className="size-[18px]" />
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="field-ink w-[90vw] gap-0 border-0 p-6 sm:max-w-[400px]">
                <SheetTitle className="sr-only">Site navigation</SheetTitle>
                <SheetDescription className="sr-only">
                  Jump to a section of the portfolio or open a contact link.
                </SheetDescription>
                <div className="flex items-center gap-2.5 text-paper">
                  <MaskMark className="size-8" />
                  <span className="text-[15px] font-semibold">Seng Porkeat</span>
                </div>
                <nav className="mt-12 flex flex-col gap-1" aria-label="Mobile">
                  {navLinks.map((link) => (
                    <SheetClose asChild key={link.href}>
                      <a
                        href={link.href}
                        onClick={(event) => {
                          event.preventDefault();
                          setMenuOpen(false);
                          window.setTimeout(() => scrollToHash(link.href), 260);
                        }}
                        className="display-face flex items-center justify-between border-b border-paper/12 py-4 text-[42px] text-paper transition-colors hover:text-brand"
                      >
                        {link.label}
                        <ArrowUpRight className="size-6 text-brand" strokeWidth={2.4} />
                      </a>
                    </SheetClose>
                  ))}
                </nav>
                <div className="mt-auto space-y-3 pb-2 text-[15px]">
                  <a href={`mailto:${site.email}`} className="block text-paper transition-colors hover:text-brand">
                    {site.email}
                  </a>
                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-dark-muted">
                    <a href={site.github} target="_blank" rel="noreferrer" className="hover:text-paper">GitHub</a>
                    <a href={site.linkedin} target="_blank" rel="noreferrer" className="hover:text-paper">LinkedIn</a>
                    <a href={site.telegram} target="_blank" rel="noreferrer" className="hover:text-paper">Telegram</a>
                  </div>
                  <p className="pt-1 text-[13px] text-dark-muted">{site.location}</p>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        <span
          ref={progressRef}
          className="absolute inset-x-0 bottom-[-1px] h-[2px] origin-left bg-brand"
          style={{ transform: "scaleX(0)" }}
          aria-hidden="true"
        />
      </header>
    </>
  );
}

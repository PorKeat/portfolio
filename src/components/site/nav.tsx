"use client";

import { useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { navLinks, site } from "@/data/site";
import { scrollToHash } from "@/lib/scroll";
import { MaskMark } from "./mask-mark";
import { NavSheet } from "./nav-sheet";

export function Nav() {
  const [open, setOpen] = useState(false);

  const go = (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    scrollToHash(href);
  };

  return (
    <header className="hero-nav absolute inset-x-0 top-0 z-40">
      <div className="frame flex h-[78px] items-center justify-between gap-4 md:h-[92px]">
        <a
          href="#top"
          onClick={go("#top")}
          className="group flex shrink-0 items-center gap-2.5"
          aria-label="Seng Porkeat, back to top"
        >
          <MaskMark className="size-8 transition-transform duration-500 group-hover:-rotate-6" />
          <span className="text-[15px] font-semibold tracking-[-0.01em]">Seng Porkeat</span>
          <span className="hidden border-l border-ink/15 pl-2.5 text-[10.5px] font-medium uppercase tracking-[0.16em] text-muted-ink sm:inline">
            Alex KGM
          </span>
        </a>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-0.5 rounded-full border border-ink/10 bg-white/45 p-1 shadow-[0_14px_36px_-26px_rgba(13,14,17,0.55),inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md lg:flex"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={go(link.href)}
              className="rounded-full px-4 py-2 text-[14px] font-medium text-ink/65 transition-colors duration-300 hover:bg-ink/[0.055] hover:text-ink"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("pf:command"))}
            aria-label="Open command palette"
            title="Search (⌘K)"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-ink/10 bg-white/45 px-3 text-ink/65 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md transition-colors duration-300 hover:border-ink/25 hover:text-ink md:px-3.5"
          >
            <Search className="size-4" />
            <span className="hidden text-[13px] font-medium lg:inline">Search</span>
            <kbd className="hidden rounded-md bg-ink/[0.06] px-1.5 py-0.5 font-mono text-[10.5px] leading-none text-ink/55 xl:inline-block">
              ⌘K
            </kbd>
          </button>
          <a
            href={site.github}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1 px-1 text-[13.5px] font-medium text-ink/65 transition-colors hover:text-ink xl:inline-flex"
          >
            GitHub
            <ArrowUpRight className="size-3.5" />
          </a>
          <a
            href="#contact"
            onClick={go("#contact")}
            className="group hidden h-10 items-center gap-1.5 rounded-full bg-ink pl-4 pr-3.5 text-[13.5px] font-medium text-paper transition-colors duration-300 hover:bg-brand hover:text-brand-ink sm:inline-flex"
          >
            Let&apos;s talk
            <ArrowUpRight
              className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              strokeWidth={2.2}
            />
          </a>

          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
            className="group inline-flex size-10 items-center justify-center rounded-full border border-ink/10 bg-white/45 text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md transition-colors duration-300 hover:border-ink/30 hover:bg-white/75 lg:hidden"
          >
            <span className="flex w-4 flex-col items-end gap-[5px]" aria-hidden="true">
              <span className="h-[1.5px] w-4 rounded-full bg-current transition-all duration-300 group-hover:w-3" />
              <span className="h-[1.5px] w-3 rounded-full bg-current transition-all duration-300 group-hover:w-4" />
            </span>
          </button>
        </div>
      </div>

      <NavSheet open={open} onOpenChange={setOpen} />
    </header>
  );
}

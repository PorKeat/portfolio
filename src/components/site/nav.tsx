"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { navLinks } from "@/data/site";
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
      <div className="frame relative flex h-[76px] items-center justify-between gap-4 md:h-[86px]">
        <a
          href="#top"
          onClick={go("#top")}
          className="group flex shrink-0 items-center gap-2.5"
          aria-label="Seng Porkeat, back to top"
        >
          <MaskMark className="size-8 transition-transform duration-500 group-hover:-rotate-6" />
          <span className="text-[15px] font-semibold tracking-[-0.01em]">Seng Porkeat</span>
        </a>

        {/* Clean editorial links: plain type with a vermilion hairline on hover */}
        <nav
          aria-label="Primary"
          className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-8 lg:flex"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={go(link.href)}
              className="nav-link relative text-[14px] font-medium text-ink/65 transition-colors duration-300 hover:text-ink"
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
            className="inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-ink/60 transition-colors duration-300 hover:bg-ink/[0.055] hover:text-ink"
          >
            <Search className="size-4" />
            <kbd className="hidden font-mono text-[10.5px] leading-none tracking-tight text-ink/40 xl:inline">
              ⌘K
            </kbd>
          </button>
          <a
            href="#contact"
            onClick={go("#contact")}
            className="hidden h-9 items-center rounded-full bg-ink px-4 text-[13.5px] font-medium text-paper transition-colors duration-300 hover:bg-brand hover:text-brand-ink sm:inline-flex"
          >
            Let&apos;s talk
          </a>

          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
            className="group inline-flex size-9 items-center justify-center rounded-full text-ink transition-colors duration-300 hover:bg-ink/[0.055] lg:hidden"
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

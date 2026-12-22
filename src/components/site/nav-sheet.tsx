"use client";

import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { navLinks, site } from "@/data/site";
import { scrollToHash } from "@/lib/scroll";
import { MaskMark } from "./mask-mark";

/** Dark editorial drawer shared by the hero nav and the floating sticky nav. */
export function NavSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="field-ink w-[92vw] gap-0 border-0 p-6 sm:max-w-[420px]"
      >
        <SheetTitle className="sr-only">Site navigation</SheetTitle>
        <SheetDescription className="sr-only">
          Jump to a section of the portfolio or open a contact link.
        </SheetDescription>

        <div className="sheet-head flex items-center gap-2.5 pr-12 text-paper">
          <MaskMark className="size-8" />
          <span className="whitespace-nowrap text-[15px] font-semibold tracking-[-0.01em]">Seng Porkeat</span>
          <span className="ml-auto rounded-full border border-paper/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-paper/50">
            Menu
          </span>
        </div>

        <nav className="mt-10 flex flex-col" aria-label="Mobile">
          {navLinks.map((link, index) => (
            <SheetClose asChild key={link.href}>
              <a
                href={link.href}
                onClick={(event) => {
                  event.preventDefault();
                  onOpenChange(false);
                  window.setTimeout(() => scrollToHash(link.href), 260);
                }}
                className="sheet-link group flex items-baseline gap-4 border-b border-paper/10 py-4"
                style={{ "--sheet-i": index } as CSSProperties}
              >
                <span className="w-5 shrink-0 font-mono text-[11px] tabular-nums text-brand">
                  0{index + 1}
                </span>
                <span className="display-face flex-1 text-[42px] leading-[0.9] text-paper transition-colors duration-300 group-hover:text-brand">
                  {link.label}
                </span>
                <ArrowUpRight
                  className="size-6 shrink-0 text-brand transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  strokeWidth={2.2}
                />
              </a>
            </SheetClose>
          ))}
        </nav>

        <div className="sheet-foot mt-auto space-y-3 pb-2 text-[15px]">
          <a
            href={`mailto:${site.email}`}
            className="block text-paper transition-colors hover:text-brand"
          >
            {site.email}
          </a>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-dark-muted">
            <a href={site.github} target="_blank" rel="noreferrer" className="hover:text-paper">
              GitHub
            </a>
            <a href={site.linkedin} target="_blank" rel="noreferrer" className="hover:text-paper">
              LinkedIn
            </a>
            <a href={site.telegram} target="_blank" rel="noreferrer" className="hover:text-paper">
              Telegram
            </a>
          </div>
          <p className="pt-1 text-[13px] text-dark-muted">{site.location}</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}

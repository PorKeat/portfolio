"use client";

import { useState } from "react";
import { ArrowUpRight, Menu, Search } from "lucide-react";
import { navLinks, site } from "@/data/site";
import { scrollToHash } from "@/lib/scroll";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { MaskMark } from "./mask-mark";

export function Nav() {
  const [open, setOpen] = useState(false);

  const go = (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    scrollToHash(href);
  };

  return (
    <header className="hero-nav absolute inset-x-0 top-0 z-40">
      <div className="frame flex h-[74px] items-center justify-between md:h-[88px]">
        <a
          href="#top"
          onClick={go("#top")}
          className="group flex items-center gap-2.5"
          aria-label="Seng Porkeat — back to top"
        >
          <MaskMark className="size-8 transition-transform duration-500 group-hover:-rotate-6" />
          <span className="text-[15px] font-semibold tracking-[-0.01em]">Seng Porkeat</span>
          <span className="hidden border-l border-ink/15 pl-2.5 text-[12px] font-medium text-muted-ink sm:inline">
            Alex KGM
          </span>
        </a>

        <nav className="hidden items-center gap-9 lg:flex" aria-label="Primary">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={go(link.href)}
              className="nav-link relative text-[15px] font-medium text-ink/75 transition-colors hover:text-ink"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("pf:command"))}
            aria-label="Open command palette"
            title="Search — ⌘K"
            className="inline-flex h-11 w-11 items-center justify-center gap-2 rounded-full border border-ink/15 text-ink/65 transition-colors hover:border-ink/40 hover:text-ink xl:w-auto xl:px-4"
          >
            <Search className="size-4" />
            <span className="hidden text-[13.5px] font-medium xl:inline">Search</span>
            <kbd className="hidden rounded-md bg-ink/[0.07] px-1.5 py-0.5 font-mono text-[11px] leading-none text-ink/55 xl:inline-block">
              ⌘K
            </kbd>
          </button>
          <a
            href={site.github}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1 text-[14px] font-medium text-ink/70 transition-colors hover:text-ink xl:inline-flex"
          >
            GitHub
            <ArrowUpRight className="size-3.5" />
          </a>
          <a
            href="#contact"
            onClick={go("#contact")}
            className="hidden h-11 items-center rounded-full bg-ink px-5 text-[14px] font-medium text-paper transition-colors hover:bg-brand hover:text-brand-ink sm:inline-flex"
          >
            Let&apos;s talk
          </a>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Open menu"
                className="inline-flex size-11 items-center justify-center rounded-full border border-ink/20 text-ink transition-colors hover:bg-ink hover:text-paper lg:hidden"
              >
                <Menu className="size-[18px]" />
              </button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="field-ink w-[90vw] gap-0 border-0 p-6 sm:max-w-[400px]"
            >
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
                        setOpen(false);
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
        </div>
      </div>
    </header>
  );
}

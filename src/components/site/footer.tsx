"use client";

import { ArrowUp, ArrowUpRight } from "lucide-react";
import { github } from "@/data/github";
import { navLinks, site } from "@/data/site";
import { scrollToHash } from "@/lib/scroll";
import { GitHubIcon, LinkedInIcon, TelegramIcon } from "./icons";
import { MaskMark } from "./mask-mark";

const socialLinks = [
  { label: "GitHub", href: site.github, Icon: GitHubIcon },
  { label: "LinkedIn", href: site.linkedin, Icon: LinkedInIcon },
  { label: "Telegram", href: site.telegram, Icon: TelegramIcon },
];

export function Footer() {
  return (
    <footer className="field-ink relative overflow-hidden pt-16 pb-8 md:pt-24 md:pb-10">
      <div className="frame">
        <p className="display-face whitespace-nowrap text-[13.1vw] leading-[0.8] text-paper lg:text-[clamp(96px,12.8vw,204px)]">
          Seng&nbsp;Porkeat
        </p>

        <div className="mt-12 grid gap-10 border-t border-paper/12 pt-10 md:mt-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <MaskMark className="size-9" />
              <span className="text-[15px] font-semibold text-paper">Seng Porkeat</span>
              <span className="border-l border-paper/15 pl-2.5 text-[12.5px] text-dark-muted">
                Alex KGM
              </span>
            </div>
            <p className="mt-4 max-w-[38ch] text-[15px] leading-[1.65] text-paper/70">
              DevOps &amp; cloud engineer in Phnom Penh, building the pipelines, platforms and
              interfaces that keep software shipping.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 text-[14px] font-medium text-paper/85">
              <span className="relative flex size-2">
                <span className="brand-ring absolute inline-flex size-full rounded-full bg-emerald-500" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              Open to new opportunities
            </p>
          </div>

          <nav className="md:col-span-3" aria-label="Footer">
            <p className="text-[13px] font-medium text-dark-muted">Sections</p>
            <ul className="mt-4 space-y-2.5">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(event) => {
                      event.preventDefault();
                      scrollToHash(link.href);
                    }}
                    className="text-[15.5px] font-medium text-paper/85 transition-colors hover:text-brand"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-4">
            <p className="text-[13px] font-medium text-dark-muted">Elsewhere</p>
            <ul className="mt-4 space-y-2.5">
              {socialLinks.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-2.5 text-[15.5px] font-medium text-paper/85 transition-colors hover:text-brand"
                  >
                    <Icon className="size-4 text-paper/55 transition-colors group-hover:text-brand" />
                    {label}
                    <ArrowUpRight className="size-3.5 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-70" />
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={`mailto:${site.email}`}
                  className="text-[15.5px] font-medium text-paper/85 transition-colors hover:text-brand"
                >
                  {site.email}
                </a>
              </li>
            </ul>

            <button
              type="button"
              onClick={() => scrollToHash("#top")}
              className="group mt-7 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-paper/20 px-5 text-[14px] font-medium text-paper transition-colors hover:border-paper hover:bg-paper hover:text-ink"
            >
              Back to top
              <ArrowUp className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-paper/12 pt-6 text-[13px] text-paper/70 md:flex-row md:items-center md:justify-between">
          <p>
            © 2026 Seng Porkeat (Alex KGM) · {site.location}
          </p>
          <p className="text-paper/60">
            Built with Next.js 16, GSAP, React Bits, Three.js and shadcn/ui · GitHub data via gh,{" "}
            {github.totals.repos} public repositories
          </p>
        </div>
      </div>
    </footer>
  );
}

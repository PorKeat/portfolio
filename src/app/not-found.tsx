import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { MaskMark } from "@/components/site/mask-mark";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Page not found",
  description: "That page does not exist. Head back to the portfolio.",
  robots: { index: false, follow: true },
};

const AVATAR_ALT =
  "Glitched portrait of Seng Porkeat wearing a full crimson-and-obsidian oni mask with huge curved black horns, metallic red ridges and a wide fanged maw.";

export default function NotFound() {
  return (
    <main
      id="main"
      className="field-ink relative flex min-h-[100svh] flex-col overflow-hidden"
    >
      <div className="frame relative z-10 flex items-center justify-between gap-4 pt-8">
        <Link
          href="/"
          className="group inline-flex items-center gap-2.5 text-paper"
          aria-label="Seng Porkeat, back to home"
        >
          <MaskMark className="size-8 transition-transform duration-500 group-hover:-rotate-6" />
          <span className="text-[15px] font-semibold tracking-[-0.01em]">{site.name}</span>
        </Link>
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-paper/45">
          Error 404
        </span>
      </div>

      <div className="frame relative z-10 grid flex-1 items-center gap-12 py-10 lg:grid-cols-12 lg:gap-8 lg:py-8">
        {/* Left: editorial 404 */}
        <div className="lg:col-span-7">
          <p
            aria-hidden="true"
            className="display-face select-none text-[clamp(112px,18vw,268px)] leading-[0.78] text-paper/[0.09]"
          >
            404
          </p>
          <div className="mt-7 max-w-[540px]">
            <p className="flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-paper/55">
              <span className="h-px w-7 bg-brand" aria-hidden="true" />
              Off the map
            </p>
            <h1 className="display-face mt-4 text-[clamp(40px,5vw,72px)] leading-[0.9] text-paper">
              This page never shipped.
            </h1>
            <p className="mt-5 text-[16px] leading-[1.7] text-paper/65">
              The link is broken or the page has moved. Everything worth seeing is one click away.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/"
                className="group inline-flex h-12 items-center gap-2 rounded-full bg-brand px-6 text-[15px] font-semibold text-brand-ink transition-colors hover:bg-paper hover:text-ink"
              >
                <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
                Back to home
              </Link>
              <Link
                href="/#work"
                className="inline-flex h-12 items-center gap-1.5 rounded-full border border-paper/20 px-6 text-[15px] font-medium text-paper transition-colors hover:border-paper hover:bg-paper hover:text-ink"
              >
                Selected work
                <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Right: glitched monster-mask avatar */}
        <div className="flex justify-center lg:col-span-5 lg:justify-end">
          <figure className="glitch-avatar group w-full max-w-[300px] sm:max-w-[350px] lg:max-w-[420px]">
            <div className="glitch-avatar__frame aspect-[4/5]">
              <Image
                src="/character/avatar-oni.webp"
                alt={AVATAR_ALT}
                fill
                priority
                sizes="(min-width: 1024px) 420px, 90vw"
                className="object-cover object-center"
              />
              <span className="glitch-layer glitch-layer--r" aria-hidden="true">
                <Image
                  src="/character/avatar-oni.webp"
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 420px, 90vw"
                  className="object-cover object-center"
                />
              </span>
              <span className="glitch-layer glitch-layer--c" aria-hidden="true">
                <Image
                  src="/character/avatar-oni.webp"
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 420px, 90vw"
                  className="object-cover object-center"
                />
              </span>
              <span className="glitch-avatar__scan" aria-hidden="true" />

              {/* HUD overlays */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-[6] h-24 bg-gradient-to-b from-ink/75 to-transparent"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-[6] h-32 bg-gradient-to-t from-ink via-ink/75 to-transparent"
              />
              <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-paper/15 bg-ink/65 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-paper/80 backdrop-blur-sm">
                    <span className="glitch-avatar__rec size-1.5 rounded-full bg-brand shadow-[0_0_10px_rgba(255,74,28,0.9)]" />
                    Signal lost
                  </span>
                  <span className="pt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-paper/50">
                    CAM_04
                  </span>
                </div>
                <div>
                  <div className="flex items-end justify-between gap-3">
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-paper/75">
                      Identity // corrupted
                    </p>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand">
                      ERR 0x194
                    </span>
                  </div>
                  <div className="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-paper/15">
                    <span className="block h-full w-[72%] bg-gradient-to-r from-brand via-[#ff8a4f] to-transparent" />
                  </div>
                </div>
              </div>
            </div>
            <figcaption className="mt-3 flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-paper/40">
              <span>Fig. 404 — Mask override</span>
              <span className="transition-colors duration-300 group-hover:text-brand">
                Hover to glitch
              </span>
            </figcaption>
          </figure>
        </div>
      </div>

      <div className="frame relative z-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-paper/12 py-6 text-[13px] text-paper/50">
        <span>{site.location}</span>
        <a href={`mailto:${site.email}`} className="transition-colors hover:text-brand">
          {site.email}
        </a>
      </div>
    </main>
  );
}

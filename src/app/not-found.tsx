import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { MaskMark } from "@/components/site/mask-mark";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Page not found",
  description: "That page does not exist. Head back to the portfolio.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main
      id="main"
      className="field-ink relative flex min-h-[100svh] flex-col justify-between overflow-hidden"
    >
      <div className="frame flex items-center justify-between pt-8">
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

      <div className="frame flex flex-1 flex-col justify-center py-16">
        <p
          aria-hidden="true"
          className="display-face select-none text-[clamp(120px,25vw,340px)] leading-[0.78] text-paper/[0.09]"
        >
          404
        </p>
        <div className="mt-8 max-w-[540px]">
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

      <div className="frame flex items-center justify-between border-t border-paper/12 py-6 text-[13px] text-paper/50">
        <span>{site.location}</span>
        <a href={`mailto:${site.email}`} className="transition-colors hover:text-brand">
          {site.email}
        </a>
      </div>
    </main>
  );
}

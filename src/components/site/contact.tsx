"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, Download, Loader2, Mail, MapPin, Send } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { toast } from "@/lib/notify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { site } from "@/data/site";
import { GitHubIcon, LinkedInIcon, TelegramIcon } from "./icons";
import { Reveal } from "./reveal";
import { RiseHeading } from "./rise-heading";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const socials = [
  { label: "GitHub", handle: "@PorKeat", href: site.github, Icon: GitHubIcon },
  { label: "LinkedIn", handle: "Seng Porkeat", href: site.linkedin, Icon: LinkedInIcon },
  { label: "Telegram", handle: site.telegramHandle, href: site.telegram, Icon: TelegramIcon },
];

type SendStatus = "idle" | "sending" | "sent" | "error";

export function Contact() {
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<SendStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [fallbackHref, setFallbackHref] = useState("");
  const [sentTo, setSentTo] = useState("");
  const startedAt = useRef(0);
  const sectionRef = useRef<HTMLElement>(null);

  // Client-only form-open timestamp for the honeypot timing check.
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  // Soft opposing drift: the copy rides slower than the form card.
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(".contact-chip", {
        y: 16,
        scale: 0.94,
        autoAlpha: 0,
        duration: 0.55,
        ease: "power3.out",
        stagger: 0.07,
        scrollTrigger: { trigger: ".contact-chips", start: "top 92%", once: true },
      });

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const pass = {
          ease: "none" as const,
          scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: 1 },
        };
        gsap.fromTo(".contact-copy", { y: 30 }, { y: -18, ...pass });
        gsap.fromTo(".contact-card", { y: 62 }, { y: -28, ...pass });
        gsap.fromTo(".contact-glow-a", { x: -40, y: 30 }, { x: 40, y: -30, ...pass });
        gsap.fromTo(".contact-glow-b", { x: 40, y: -20 }, { x: -40, y: 30, ...pass });
        gsap.fromTo(
          ".contact-form",
          { rotationX: 7, y: 26, transformPerspective: 1000, transformOrigin: "50% 0%" },
          {
            rotationX: 0,
            y: 0,
            duration: 1.05,
            ease: "power3.out",
            scrollTrigger: { trigger: ".contact-form", start: "top 86%", once: true },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      toast.success("Email copied", { description: site.email });
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      toast.error("Couldn't access the clipboard", { description: `Write to ${site.email}` });
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const company = String(data.get("company") ?? "").trim();

    const fallback = `mailto:${site.email}?subject=${encodeURIComponent(
      `Portfolio enquiry from ${name || "a visitor"}`,
    )}&body=${encodeURIComponent(`${message}\n\n${name || "Visitor"}${email ? ` (${email})` : ""}`)}`;
    setFallbackHref(fallback);

    setStatus("sending");
    setErrorMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          message,
          company,
          elapsedMs: startedAt.current ? Date.now() - startedAt.current : 0,
        }),
      });
      const result = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;
      if (!response.ok || !result?.ok) {
        throw new Error(result?.error || "Couldn't send the message right now.");
      }

      setStatus("sent");
      setSentTo(email);
      form.reset();
      startedAt.current = Date.now();
      toast.success("Message sent", {
        description: "It landed in Seng's inbox. Thanks for reaching out.",
      });
    } catch (error) {
      const detail =
        error instanceof Error && error.message
          ? error.message
          : "Couldn't send the message right now.";
      setStatus("error");
      setErrorMessage(detail);
      toast.error("Message not sent", { description: `Email ${site.email} instead.` });
    }
  };

  return (
    <section id="contact" ref={sectionRef} className="field-brand section-pad relative overflow-hidden">
      <div
        aria-hidden="true"
        className="contact-glow-a pointer-events-none absolute -left-24 top-10 size-[420px] rounded-full bg-[#ffd7ad]/25 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="contact-glow-b pointer-events-none absolute -right-24 bottom-0 size-[460px] rounded-full bg-[#ffcf9f]/20 blur-[120px]"
      />
      <div className="frame relative z-10">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left: statement + channels */}
          <div className="contact-copy lg:col-span-7">
            <Reveal>
              <RiseHeading
                as="h2"
                className="contact-title display-face block text-[clamp(48px,6.6vw,104px)] leading-[0.87]"
                innerClassName="leading-[0.87]"
              >
                Let&apos;s build something reliable.
              </RiseHeading>
            </Reveal>
            <Reveal className="mt-7 max-w-[46ch] space-y-4 text-[17px] leading-[1.6]" delay={0.08}>
              <p>
                Open to full-time, freelance and open source work. Tell me what you&apos;re
                shipping.
              </p>
            </Reveal>

            <Reveal className="mt-9" stagger={0.07} delay={0.12}>
              <div className="inline-flex flex-wrap items-center gap-3 rounded-2xl bg-[#180702]/[0.07] px-4 py-3">
                <span className="inline-flex size-10 items-center justify-center rounded-full bg-ink text-paper">
                  <Mail className="size-[18px]" />
                </span>
                <a
                  href={`mailto:${site.email}`}
                  className="text-[17px] font-semibold tracking-[-0.01em] underline decoration-[#180702]/30 decoration-2 underline-offset-4 transition-colors hover:decoration-[#180702]"
                >
                  {site.email}
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-ink px-4 text-[13px] font-medium text-paper transition-colors hover:bg-paper hover:text-ink"
                  aria-label="Copy email address"
                >
                  {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>

              <div className="contact-chips mt-6 flex flex-wrap gap-2.5">
                {socials.map(({ label, handle, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="contact-chip group inline-flex items-center gap-2.5 rounded-full bg-ink py-3 pl-4 pr-5 text-[14px] font-medium text-paper transition-colors hover:bg-paper hover:text-ink"
                  >
                    <Icon className="size-4" />
                    <span>{label}</span>
                    <span className="hidden text-[13px] opacity-55 sm:inline">{handle}</span>
                    <ArrowUpRight className="size-3.5 opacity-60 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-[14.5px] font-medium">
                <p className="inline-flex items-center gap-2">
                  <MapPin className="size-4" />
                  {site.location} · GMT+7
                </p>
                <a
                  href={site.cv}
                  download="Seng-Porkeat-CV.pdf"
                  type="application/pdf"
                  className="group inline-flex items-center gap-2 underline decoration-[#180702]/40 decoration-2 underline-offset-4 transition-colors hover:decoration-[#180702]"
                >
                  <Download className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" />
                  Download CV (PDF)
                </a>
              </div>
            </Reveal>
          </div>

          {/* Right: message card */}
          <Reveal className="contact-card lg:col-span-5" y={36} delay={0.1}>
            <form
              onSubmit={handleSubmit}
              aria-busy={status === "sending"}
              className="contact-form relative rounded-3xl bg-paper p-6 text-ink shadow-[0_36px_80px_-44px_rgba(24,7,2,0.55)] sm:p-8"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-[20px] font-semibold tracking-[-0.01em]">Send a message</h3>
                <span className="text-[12.5px] text-muted-ink">Straight to my inbox</span>
              </div>

              {/* Honeypot: hidden from people, tempting to bots */}
              <div
                className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden"
                aria-hidden="true"
              >
                <label htmlFor="contact-company">Company</label>
                <input
                  id="contact-company"
                  name="company"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="contact-name" className="text-[13.5px] font-medium text-ink/80">
                    Name
                  </Label>
                  <Input
                    id="contact-name"
                    name="name"
                    required
                    maxLength={120}
                    autoComplete="name"
                    placeholder="Your name"
                    className="h-12 rounded-xl border-ink/15 bg-paper px-3.5 text-[15px] placeholder:text-ink/40 focus-visible:border-ink focus-visible:ring-ink/10"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contact-email" className="text-[13.5px] font-medium text-ink/80">
                    Email
                  </Label>
                  <Input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    maxLength={254}
                    autoComplete="email"
                    placeholder="you@company.com"
                    className="h-12 rounded-xl border-ink/15 bg-paper px-3.5 text-[15px] placeholder:text-ink/40 focus-visible:border-ink focus-visible:ring-ink/10"
                  />
                </div>
              </div>

              <div className="mt-4 space-y-1.5">
                <Label htmlFor="contact-message" className="text-[13.5px] font-medium text-ink/80">
                  Message
                </Label>
                <Textarea
                  id="contact-message"
                  name="message"
                  required
                  minLength={5}
                  maxLength={5000}
                  rows={5}
                  placeholder="What are you building?"
                  className="min-h-[136px] rounded-xl border-ink/15 bg-paper px-3.5 py-3 text-[15px] leading-relaxed placeholder:text-ink/40 focus-visible:border-ink focus-visible:ring-ink/10"
                />
              </div>

              <Button
                type="submit"
                disabled={status === "sending"}
                className="mt-5 h-12 w-full cursor-pointer rounded-full bg-ink px-6 text-[15px] font-semibold text-paper hover:bg-brand hover:text-brand-ink disabled:opacity-80"
              >
                {status === "sending" ? (
                  <>
                    <Loader2 className="size-4 animate-spin motion-reduce:animate-none" />
                    Sending…
                  </>
                ) : (
                  <>
                    Send message
                    <Send className="size-4" />
                  </>
                )}
              </Button>

              {status === "sent" && (
                <p
                  role="status"
                  className="form-note mt-3 flex items-start gap-2 rounded-xl bg-emerald-600/10 px-3.5 py-2.5 text-[13px] leading-relaxed text-emerald-900"
                >
                  <Check className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span>
                    Message sent — it landed in my inbox
                    {sentTo ? `, and I can reply to ${sentTo}` : ""}. Thanks for reaching out.
                  </span>
                </p>
              )}
              {status === "error" && (
                <p
                  role="alert"
                  className="form-note mt-3 rounded-xl bg-red-600/10 px-3.5 py-2.5 text-[13px] leading-relaxed text-red-900"
                >
                  {errorMessage}{" "}
                  {fallbackHref && (
                    <a
                      href={fallbackHref}
                      className="font-semibold underline decoration-red-900/40 underline-offset-2 hover:decoration-red-900"
                    >
                      Open it in your mail app instead
                    </a>
                  )}
                </p>
              )}

              <p className="mt-3 text-center text-[12.5px] leading-relaxed text-muted-ink">
                Prefer email? Write to{" "}
                <a
                  href={`mailto:${site.email}`}
                  className="font-medium text-ink underline decoration-ink/30 underline-offset-2 hover:decoration-brand"
                >
                  {site.email}
                </a>
              </p>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

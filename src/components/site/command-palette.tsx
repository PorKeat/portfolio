"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Copy, Download, Hash, Mail } from "lucide-react";
import { toast } from "sonner";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { projects } from "@/data/projects";
import { navLinks, site } from "@/data/site";
import { scrollToHash } from "@/lib/scroll";
import { GitHubIcon, LinkedInIcon, TelegramIcon } from "./icons";

const itemClass =
  "cursor-pointer rounded-xl px-3 py-2.5 text-[14.5px] text-ink data-selected:bg-ink data-selected:text-paper";
const iconClass = "size-4 text-ink/45 group-data-selected/command-item:text-paper/70";
const shortcutClass = "ml-auto text-[11.5px] tracking-normal text-muted-ink group-data-selected/command-item:text-paper/55";

/**
 * Global ⌘K / Ctrl+K palette: jump to sections, open project case studies,
 * copy the email address or leave for GitHub / LinkedIn / Telegram.
 * Close it with Esc, or toggle with ⌘K again.
 */
export function CommandPalette() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    const onRequest = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pf:command", onRequest);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pf:command", onRequest);
    };
  }, []);

  const run = useCallback((action: () => void) => {
    setOpen(false);
    window.setTimeout(action, 140);
  }, []);

  const copyEmail = useCallback(() => {
    navigator.clipboard
      .writeText(site.email)
      .then(() => toast.success("Email copied", { description: site.email }))
      .catch(() => toast.error("Couldn't access the clipboard", { description: site.email }));
  }, []);

  const downloadCv = useCallback(() => {
    const link = document.createElement("a");
    link.href = site.cv;
    link.download = "Seng-Porkeat-CV.pdf";
    document.body.appendChild(link);
    link.click();
    link.remove();
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showCloseButton={false}
        className="top-[12%] translate-y-0 gap-0 overflow-hidden rounded-2xl bg-paper p-0 text-ink ring-0 shadow-[0_44px_100px_-36px_rgba(13,14,17,0.6)] sm:max-w-xl"
      >
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <DialogDescription className="sr-only">
          Jump to a section, open a project case study, copy the email address or open a social
          profile.
        </DialogDescription>

        <Command className="rounded-none bg-paper p-0 text-ink" loop>
          <CommandInput
            placeholder="Jump to a section, project or link…"
            className="h-12 text-[15px] placeholder:text-ink/40"
          />
          <CommandList className="max-h-[min(58vh,420px)] px-2 pb-2">
            <CommandEmpty className="py-8 text-center text-[14px] text-muted-ink">
              Nothing matches that search.
            </CommandEmpty>

            <CommandGroup
              heading="Jump to"
              className="**:[[cmdk-group-heading]]:px-3 **:[[cmdk-group-heading]]:py-2 **:[[cmdk-group-heading]]:text-[12.5px] **:[[cmdk-group-heading]]:font-medium **:[[cmdk-group-heading]]:text-muted-ink"
            >
              {navLinks.map((link) => (
                <CommandItem
                  key={link.href}
                  value={`${link.label} ${link.href} section`}
                  onSelect={() => run(() => scrollToHash(link.href))}
                  className={itemClass}
                >
                  <Hash className={iconClass} />
                  <span className="font-medium">{link.label}</span>
                  <CommandShortcut className={shortcutClass}>{link.href}</CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandSeparator className="my-1 bg-ink/10" />

            <CommandGroup
              heading="Projects"
              className="**:[[cmdk-group-heading]]:px-3 **:[[cmdk-group-heading]]:py-2 **:[[cmdk-group-heading]]:text-[12.5px] **:[[cmdk-group-heading]]:font-medium **:[[cmdk-group-heading]]:text-muted-ink"
            >
              {projects.map((project) => (
                <CommandItem
                  key={project.slug}
                  value={`${project.name} ${project.tagline} ${project.kind} ${project.stack.join(" ")}`}
                  onSelect={() =>
                    run(() =>
                      window.dispatchEvent(
                        new CustomEvent("pf:open-project", { detail: project.slug }),
                      ),
                    )
                  }
                  className={itemClass}
                >
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ background: project.accent }}
                    aria-hidden="true"
                  />
                  <span className="font-medium">{project.name}</span>
                  <span className="truncate text-[12.5px] text-ink/50 group-data-selected/command-item:text-paper/55">
                    {project.kind}
                  </span>
                  <ArrowUpRight className="ml-auto size-3.5 shrink-0 text-ink/35 group-data-selected/command-item:text-paper/60" />
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandSeparator className="my-1 bg-ink/10" />

            <CommandGroup
              heading="Elsewhere"
              className="**:[[cmdk-group-heading]]:px-3 **:[[cmdk-group-heading]]:py-2 **:[[cmdk-group-heading]]:text-[12.5px] **:[[cmdk-group-heading]]:font-medium **:[[cmdk-group-heading]]:text-muted-ink"
            >
              <CommandItem
                value="github porkeat repositories source"
                onSelect={() => run(() => window.open(site.github, "_blank", "noopener,noreferrer"))}
                className={itemClass}
              >
                <GitHubIcon className={iconClass} />
                <span className="font-medium">GitHub</span>
                <CommandShortcut className={shortcutClass}>github.com/PorKeat</CommandShortcut>
              </CommandItem>
              <CommandItem
                value="linkedin profile connect"
                onSelect={() => run(() => window.open(site.linkedin, "_blank", "noopener,noreferrer"))}
                className={itemClass}
              >
                <LinkedInIcon className={iconClass} />
                <span className="font-medium">LinkedIn</span>
                <CommandShortcut className={shortcutClass}>Seng Porkeat</CommandShortcut>
              </CommandItem>
              <CommandItem
                value="telegram chat message"
                onSelect={() => run(() => window.open(site.telegram, "_blank", "noopener,noreferrer"))}
                className={itemClass}
              >
                <TelegramIcon className={iconClass} />
                <span className="font-medium">Telegram</span>
                <CommandShortcut className={shortcutClass}>{site.telegramHandle}</CommandShortcut>
              </CommandItem>
              <CommandItem
                value="download cv resume pdf curriculum vitae"
                onSelect={() => run(downloadCv)}
                className={itemClass}
              >
                <Download className={iconClass} />
                <span className="font-medium">Download CV</span>
                <CommandShortcut className={shortcutClass}>PDF</CommandShortcut>
              </CommandItem>
              <CommandItem
                value="copy email address clipboard"
                onSelect={() => run(copyEmail)}
                className={itemClass}
              >
                <Copy className={iconClass} />
                <span className="font-medium">Copy email address</span>
                <CommandShortcut className={shortcutClass}>{site.email}</CommandShortcut>
              </CommandItem>
              <CommandItem
                value="email seng write message contact mailto"
                onSelect={() => run(() => (window.location.href = `mailto:${site.email}`))}
                className={itemClass}
              >
                <Mail className={iconClass} />
                <span className="font-medium">Email Seng</span>
                <CommandShortcut className={shortcutClass}>mailto</CommandShortcut>
              </CommandItem>
            </CommandGroup>
          </CommandList>

          <div className="flex items-center justify-between gap-4 border-t border-ink/10 bg-paper-deep/70 px-4 py-2.5 text-[12px] text-muted-ink">
            <span className="flex items-center gap-2">
              <kbd className="rounded border border-ink/15 bg-paper px-1.5 py-0.5 font-mono text-[10.5px]">↑↓</kbd>
              navigate
              <kbd className="rounded border border-ink/15 bg-paper px-1.5 py-0.5 font-mono text-[10.5px]">↵</kbd>
              open
              <kbd className="rounded border border-ink/15 bg-paper px-1.5 py-0.5 font-mono text-[10.5px]">esc</kbd>
              close
            </span>
            <span className="hidden font-medium sm:inline">Seng Porkeat · sengporkeat.com</span>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import ClickSpark from "@/components/reactbits/ClickSpark";
import { CommandPaletteHost } from "@/components/site/command-palette-host";
import { StickyNav } from "@/components/site/sticky-nav";
import { ToastHost } from "@/components/site/toast-host";

export function SiteProviders({ children }: { children: React.ReactNode }) {
  return (
    <ClickSpark
      sparkColor={["#ff4a1c", "#ff8a4c", "#0d0e11"]}
      sparkSize={13}
      sparkRadius={28}
      sparkCount={7}
      sparkWidth={2}
      duration={460}
      easing="ease-out"
      shape="line"
      className="min-h-full"
    >
      {children}
      <StickyNav />
      <CommandPaletteHost />
      <ToastHost />
    </ClickSpark>
  );
}

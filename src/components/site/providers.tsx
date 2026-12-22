"use client";

import ClickSpark from "@/components/reactbits/ClickSpark";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CommandPalette } from "@/components/site/command-palette";

export function SiteProviders({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider delayDuration={160}>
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
      </ClickSpark>
      <CommandPalette />
      <Toaster position="bottom-right" />
    </TooltipProvider>
  );
}

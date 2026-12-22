"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";

// Load cmdk + dialog code only when the palette is first requested.
const CommandPalette = dynamic(
  () => import("./command-palette").then((mod) => mod.CommandPalette),
  { ssr: false, loading: () => null },
);

export function CommandPaletteHost() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);

  const openPalette = useCallback(() => {
    setMounted(true);
    setOpen(true);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setMounted(true);
        setOpen((value) => !value);
      }
    };
    const onRequest = () => openPalette();
    window.addEventListener("keydown", onKey);
    window.addEventListener("pf:command", onRequest);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pf:command", onRequest);
    };
  }, [openPalette]);

  if (!mounted) return null;
  return <CommandPalette open={open} onOpenChange={setOpen} />;
}

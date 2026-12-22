"use client";

import { lazy, Suspense, useEffect, useState } from "react";

// Mount sonner on demand, the first time any toast is requested.
const LazyToaster = lazy(() =>
  import("@/components/ui/sonner").then((mod) => ({ default: mod.Toaster })),
);

export function ToastHost() {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const mount = () => setActive(true);
    window.addEventListener("pf:toast", mount);
    return () => window.removeEventListener("pf:toast", mount);
  }, []);

  if (!active) return null;
  return (
    <Suspense fallback={null}>
      <LazyToaster position="bottom-right" />
    </Suspense>
  );
}

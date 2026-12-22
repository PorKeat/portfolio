"use client";

type ToastOptions = { description?: string };
type ToastKind = "success" | "error" | "info";

// Loads sonner + the Toaster only when a toast is actually requested.
async function notify(kind: ToastKind, message: string, options?: ToastOptions) {
  window.dispatchEvent(new Event("pf:toast"));
  const { toast } = await import("sonner");
  await new Promise<void>((resolve) => window.setTimeout(resolve, 50));
  toast[kind](message, options);
}

export const toast = {
  success: (message: string, options?: ToastOptions) => notify("success", message, options),
  error: (message: string, options?: ToastOptions) => notify("error", message, options),
  info: (message: string, options?: ToastOptions) => notify("info", message, options),
};

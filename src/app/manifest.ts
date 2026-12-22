import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Seng Porkeat · DevOps & Cloud Engineer",
    short_name: "Seng Porkeat",
    description:
      "Portfolio of Seng Porkeat (Alex KGM), a DevOps and cloud engineer in Phnom Penh building Kubernetes tooling, CI/CD engines and secret managers.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f2f0eb",
    theme_color: "#f1eee7",
    lang: "en",
    dir: "ltr",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}

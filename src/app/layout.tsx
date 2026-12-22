import type { Metadata, Viewport } from "next";
import { Anton, Geist, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { PageWipe } from "@/components/site/page-wipe";
import { SiteProviders } from "@/components/site/providers";
import { SmoothScroll } from "@/components/site/smooth-scroll";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
});

const anton = Anton({
  variable: "--font-anton",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sengporkeat.com"),
  title: {
    default: "Seng Porkeat · DevOps & Cloud Engineer",
    template: "%s · Seng Porkeat",
  },
  description:
    "Portfolio of Seng Porkeat (Alex KGM), a DevOps and cloud engineer in Phnom Penh building Kubernetes tooling, CI/CD engines and secret managers.",
  keywords: [
    "Seng Porkeat",
    "Alex KGM",
    "DevOps Engineer",
    "Cloud Engineer",
    "Kubernetes",
    "Phnom Penh",
    "Cambodia",
    "KubeView",
    "Inko",
    "Nexora",
    "Orbitask",
    "LynxCI",
  ],
  authors: [{ name: "Seng Porkeat", url: "https://github.com/PorKeat" }],
  creator: "Seng Porkeat",
  publisher: "Seng Porkeat",
  applicationName: "Seng Porkeat",
  category: "technology",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    url: "https://sengporkeat.com",
    siteName: "Seng Porkeat",
    locale: "en_US",
    title: "Seng Porkeat · DevOps & Cloud Engineer",
    description:
      "Kubernetes tooling, CI/CD engines and secret managers, built from Phnom Penh.",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Seng Porkeat · DevOps & Cloud Engineer" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Seng Porkeat · DevOps & Cloud Engineer",
    description:
      "Kubernetes tooling, CI/CD engines and secret managers, built from Phnom Penh.",
    images: ["/og.jpg"],
  },
  alternates: { canonical: "/" },
  appleWebApp: {
    capable: true,
    title: "Seng Porkeat",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#f1eee7",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${anton.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <head>
        <noscript>
          <style>{`.split-parent{visibility:visible !important}`}</style>
        </noscript>
      </head>
      <body className="min-h-full bg-paper text-ink">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:text-paper"
        >
          Skip to content
        </a>
        <PageWipe />
        <SmoothScroll />
        <SiteProviders>{children}</SiteProviders>
      </body>
    </html>
  );
}

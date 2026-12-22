import { About } from "@/components/site/about";
import { Contact } from "@/components/site/contact";
import { Footer } from "@/components/site/footer";
import { Hero } from "@/components/site/hero";
import { Marquee } from "@/components/site/marquee";
import { Process } from "@/components/site/process";
import { StatusBand } from "@/components/site/status-band";
import { Toolbox } from "@/components/site/toolbox";
import { Work } from "@/components/site/work";
import { site } from "@/data/site";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  alternateName: site.alias,
  jobTitle: site.role,
  url: `https://${site.domain}`,
  email: `mailto:${site.email}`,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Phnom Penh",
    addressCountry: "KH",
  },
  sameAs: [site.github, site.linkedin, site.telegram],
  knowsAbout: [
    "Kubernetes",
    "Docker",
    "Terraform",
    "Ansible",
    "CI/CD",
    "GitHub Actions",
    "Argo CD",
    "Next.js",
    "TypeScript",
    "Go",
    "Java",
    "Spring Boot",
  ],
};

export default function Home() {
  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <Hero />
      <Marquee />
      <About />
      <StatusBand />
      <Work />
      <Process />
      <Toolbox />
      <Contact />
      <Footer />
    </main>
  );
}

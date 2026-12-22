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

const SITE_URL = `https://${site.domain}`;
const PROFILE_DESCRIPTION =
  "Portfolio of Seng Porkeat (Alex KGM), a DevOps and cloud engineer in Phnom Penh building Kubernetes tooling, CI/CD engines and secret managers.";

const personJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Seng Porkeat · Portfolio",
      description: PROFILE_DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#profile`,
      url: SITE_URL,
      name: "Seng Porkeat · DevOps & Cloud Engineer",
      description: PROFILE_DESCRIPTION,
      inLanguage: "en",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#person` },
      mainEntity: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: site.name,
      alternateName: site.alias,
      jobTitle: site.role,
      description:
        "DevOps and cloud engineer in Phnom Penh building self-hosted CI/CD, Kubernetes visibility tools, secret managers and calm interfaces for operators.",
      url: SITE_URL,
      image: {
        "@type": "ImageObject",
        url: `${SITE_URL}/og.jpg`,
        width: 1200,
        height: 630,
      },
      email: site.email,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Phnom Penh",
        addressCountry: "KH",
      },
      alumniOf: [
        { "@type": "EducationalOrganization", name: "SETEC Institute" },
        { "@type": "EducationalOrganization", name: "ISTAD" },
      ],
      sameAs: [site.github, site.linkedin, site.telegram],
      knowsAbout: [
        "Kubernetes",
        "Docker",
        "Terraform",
        "Ansible",
        "Helm",
        "CI/CD",
        "GitHub Actions",
        "Argo CD",
        "Next.js",
        "TypeScript",
        "Go",
        "Java",
        "Spring Boot",
        "Rust",
        "Tauri",
      ],
      subjectOf: {
        "@type": "DigitalDocument",
        name: "Seng Porkeat · CV",
        encodingFormat: "application/pdf",
        url: `${SITE_URL}/seng-porkeat-cv.pdf`,
      },
    },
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

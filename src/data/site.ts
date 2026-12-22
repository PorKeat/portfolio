export const site = {
  name: "Seng Porkeat",
  alias: "Alex KGM",
  role: "DevOps & Cloud Engineer",
  secondRole: "Full-stack developer",
  location: "Phnom Penh, Cambodia",
  coords: "11.5564° N, 104.9282° E",
  email: "alexkgm2412@gmail.com",
  cv: "/seng-porkeat-cv.pdf",
  domain: "sengporkeat.com",
  github: "https://github.com/PorKeat",
  githubHandle: "PorKeat",
  linkedin: "https://www.linkedin.com/in/por-keat-06202134b",
  telegram: "https://t.me/porkeat",
  telegramHandle: "@porkeat",
  availability: "Open to new opportunities",
} as const;

export const navLinks = [
  { label: "Work", href: "#work" },
  { label: "Process", href: "#process" },
  { label: "About", href: "#about" },
  { label: "Toolbox", href: "#toolbox" },
  { label: "Contact", href: "#contact" },
] as const;

export const heroLines = ["SENG", "PORKEAT"] as const;

export const marqueeItems = [
  "Kubernetes",
  "Terraform",
  "Go",
  "Next.js",
  "Tauri",
  "Argo CD",
  "Docker",
  "Ansible",
  "React",
  "Spring Boot",
  "PostgreSQL",
  "GitHub Actions",
  "Prometheus",
  "TypeScript",
  "Linux",
] as const;

export const aboutStatement =
  "I like the unglamorous parts of software: the pipeline that has to pass, the cluster that has to stay up, the secret that must never leak, and the interface that keeps it all calm to operate.";

export const aboutFacts = [
  {
    label: "Based in",
    value: "Phnom Penh, Cambodia",
  },
  {
    label: "Studying",
    value: "MIS at SETEC · ISTAD",
  },
  {
    label: "Focus",
    value: "Cloud-native infrastructure, developer tooling, secure delivery",
  },
  {
    label: "Status",
    value: "Open to full-time, freelance and open source",
  },
] as const;

export const terminalLines: { prompt?: string; text: string; tone?: "accent" | "muted" }[] = [
  { prompt: "whoami", text: "seng porkeat, DevOps & cloud engineer" },
  { prompt: "kubectl get focus", text: "cloud-native   developer-tools   secure-delivery" },
  { prompt: "cat now.txt", text: "building KubeView, Inko & Nexora" },
  { prompt: "curl status", text: "open to new opportunities", tone: "accent" },
];

export const skillGroups = [
  {
    title: "Cloud & orchestration",
    blurb: "Clusters, workloads and infrastructure as code.",
    items: [
      "Kubernetes",
      "Docker",
      "Helm",
      "Terraform",
      "Ansible",
      "Argo CD",
      "Linux",
      "Windows",
    ],
  },
  {
    title: "CI/CD & reliability",
    blurb: "Pipelines that build, test and deploy on every push.",
    items: [
      "GitHub Actions",
      "Jenkins",
      "Woodpecker / LynxCI",
      "GitOps",
      "Prometheus",
      "Grafana",
    ],
  },
  {
    title: "Product engineering",
    blurb: "Typed front ends, services and native shells.",
    items: [
      "TypeScript",
      "Next.js",
      "React",
      "Go",
      "Java",
      "Spring Boot",
      "Python",
      "Rust",
      "Tauri",
      "C#",
      "C++",
    ],
  },
  {
    title: "Data & security",
    blurb: "Storage, identity and secrets with an audit trail.",
    items: [
      "PostgreSQL",
      "MongoDB",
      "Keycloak / SSO",
      "Secrets management",
      "WAF policies",
      "Ethical hacking fundamentals",
    ],
  },
] as const;

export const education = [
  {
    year: "2024",
    title: "Foundation student",
    place: "ISTAD",
    text: "React and Java, with team projects.",
  },
  {
    year: "2025",
    title: "Full-stack student",
    place: "ISTAD",
    text: "Next.js and Spring, shipped as a team.",
  },
  {
    year: "2026",
    title: "IT professional, DevOps",
    place: "ISTAD",
    text: "CI/CD, deployment and infrastructure on real projects.",
  },
] as const;

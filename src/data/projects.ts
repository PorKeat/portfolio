export type ProjectCategory = "platform" | "devops" | "product";

export type Project = {
  slug: string;
  name: string;
  /** short editorial title used on the card */
  tagline: string;
  /** what it is, one line */
  kind: string;
  year: string;
  category: ProjectCategory;
  summary: string;
  description: string;
  highlights: string[];
  stack: string[];
  repo: string;
  repoName: string;
  live?: string;
  image: string;
  imageAlt: string;
  accent: string;
};

export const projects: Project[] = [
  {
    slug: "kubeview",
    name: "KubeView",
    tagline: "Kubernetes, in full view.",
    kind: "Desktop IDE & operations platform",
    year: "2026",
    category: "platform",
    summary:
      "A local-first Kubernetes desktop IDE: live telemetry, resource grids, logs, shell and GitOps drift, straight from your kubeconfig.",
    description:
      "KubeView is a Kubernetes desktop IDE built to sit next to Lens and Octant. A Tauri 2 and Rust host supervises a Go engine sidecar that talks straight to your cluster, while a Next.js export renders dense, instant tab switching.",
    highlights: [
      "Agentless and local-first: no in-cluster agents, operators or cloud accounts.",
      "Three layers: React 19 UI, Tauri 2 and Rust host, Go client-go engine.",
      "Live telemetry, pod grids, logs, exec, resource inspector and GitOps drift.",
      "Shipped with a Homebrew tap, Scoop bucket and Apache-2.0 security policy.",
    ],
    stack: ["Next.js", "React 19", "Tauri 2", "Rust", "Go", "Tailwind CSS 4", "TypeScript"],
    repo: "https://github.com/PorKeat/KubeView",
    repoName: "PorKeat/KubeView",
    image: "/projects/kubeview.webp",
    imageAlt:
      "KubeView landing artwork: “Kubernetes, in full view.” beside dark telemetry dashboards and cluster widgets.",
    accent: "#f08a42",
  },
  {
    slug: "inko",
    name: "Inko",
    tagline: "Ideas, drawn in ink.",
    kind: "Local-first whiteboard with live rooms",
    year: "2026",
    category: "product",
    summary:
      "A calmer local-first whiteboard: a React Bits and GSAP landing page plus an app canvas that drops Excalidraw's default chrome.",
    description:
      "Inko pairs a modern landing page with a focused whiteboard on the Excalidraw engine. The canvas replaces stock chrome with a 12-tool dock, a contextual properties sidebar, a custom context menu and live rooms with presence cursors.",
    highlights: [
      "Custom chrome: 12-tool dock, adaptive sidebar, context menu, PNG, SVG and JSON export.",
      "Live rooms over SSE and JSON POST with presence cursors and safe merging.",
      "Landing page with React Bits (Aurora, SplitText, SpotlightCard, GlareHover) and GSAP.",
      "Local-first saves, themes, paper controls and cloud snapshots.",
    ],
    stack: ["Next.js", "React 19", "TypeScript", "React Bits", "GSAP", "Excalidraw"],
    repo: "https://github.com/PorKeat/Inko",
    repoName: "PorKeat/Inko",
    image: "/projects/inko-app.webp",
    imageAlt:
      "Inko whiteboard app: the Properties sidebar open beside a sample flowchart board titled “Plan it in Inko”.",
    accent: "#3d7bff",
  },
  {
    slug: "nexora",
    name: "Nexora",
    tagline: "Create once. Synchronize everywhere.",
    kind: "Secrets & environment config platform",
    year: "2026",
    category: "devops",
    summary:
      "Self-hosted environment and secret management: encrypted, versioned and auditable, with a Spring Boot API, Next.js dashboard and Go CLI.",
    description:
      "Nexora is a three-language monorepo for teams tired of chat-pasted credentials. It stores environment variables across environments with envelope encryption, snapshots and a CLI that syncs into CI.",
    highlights: [
      "AES-256-GCM envelope encryption with per-org keys and an optional Vault Transit KEK.",
      "Immutable snapshots with rollback, per-variable history and masked secret values.",
      "Go CLI with ETag sync, hash-only push plans and `nexora run` secret injection.",
      "Roles, OAuth sign-in, audit logs, scoped CI tokens and signed webhooks.",
    ],
    stack: ["Java 25", "Spring Boot 4", "PostgreSQL", "Next.js", "TypeScript", "Go", "Docker Compose"],
    repo: "https://github.com/PorKeat/nexora",
    repoName: "PorKeat/nexora",
    image: "/projects/nexora.webp",
    imageAlt:
      "Nexora dashboard in dark mode showing a secrets overview table across Development, Staging and Production environments.",
    accent: "#ff7a3d",
  },
  {
    slug: "orbitask",
    name: "Orbitask",
    tagline: "Team boards that move with you.",
    kind: "Realtime kanban, sprints & files",
    year: "2026",
    category: "product",
    summary:
      "An operate-first workspace for small teams: fast boards, a calm daily queue and realtime collaboration. Live on the web.",
    description:
      "Orbitask treats methodology as a preset, not a lock. Six ways of working share one source of truth across board, backlog, table, calendar, timeline, dashboard and map views, with realtime updates and private files.",
    highlights: [
      "Six methodologies with WIP caps, sprints, story points, dependencies and milestones.",
      "Seven linkable views from one source of truth.",
      "Realtime presence, card moves, comments and activity, plus a PWA offline queue.",
      "Private S3-compatible uploads, Keycloak SSO and a separate realtime service.",
    ],
    stack: ["Next.js 16", "React 19", "PostgreSQL 17", "Prisma 6", "Keycloak", "TypeScript"],
    repo: "https://github.com/PorKeat/orbitask",
    repoName: "PorKeat/orbitask",
    live: "https://orbitask.unity-workspace.com",
    image: "/projects/orbitask-app.webp",
    imageAlt:
      "Orbitask board in light mode: Backlog, Ready, In Progress, Review / QA and Done columns over a soft blue to lavender gradient canvas.",
    accent: "#8b5cf6",
  },
  {
    slug: "shachi",
    name: "Shachi",
    tagline: "The command deck for remote Linux.",
    kind: "SSH, files, databases & clusters",
    year: "2026",
    category: "devops",
    summary:
      "One desktop deck for remote Linux: SSH terminals, dual-pane SFTP, databases, Docker and Kubernetes, built as a Next.js UI inside Tauri.",
    description:
      "Shachi pulls remote Linux work out of a dozen tools. Hosts, connections and project workspaces live in one Termius-inspired desktop app with Inter for the interface and JetBrains Mono for terminals.",
    highlights: [
      "Hosts hub with pinned connections, health state and folder organisation.",
      "Dual-pane SFTP, multi-tab terminals, a command palette and workspaces.",
      "Database workspaces, Docker and Kubernetes panels sharing one connection list.",
      "Tauri native shell over a Next.js interface, with docs for every subsystem.",
    ],
    stack: ["Next.js", "TypeScript", "Tauri", "Rust", "Tailwind CSS", "Inter", "JetBrains Mono"],
    repo: "https://github.com/PorKeat/Shachi",
    repoName: "PorKeat/Shachi",
    image: "/projects/shachi.webp",
    imageAlt:
      "Shachi desktop UI in dark mode: a hosts folder grid with SSH connections and a top command bar.",
    accent: "#60a5fa",
  },
  {
    slug: "lynxci",
    name: "LynxCI",
    tagline: "Ship on your own terms.",
    kind: "Self-hosted CI/CD engine",
    year: "2026",
    category: "devops",
    summary:
      "A fast self-hosted CI/CD server with a workspace built for humans: repository cockpit, pipeline views, live logs and an admin center.",
    description:
      "LynxCI is a fork of Woodpecker CI rebuilt around running pipelines day to day. It adds a repository switcher, command palette, build-health cockpit, live logs with jump-to-error and an admin center for queues, agents and forges.",
    highlights: [
      "Workspace-first UI with pinned repositories, command palette and mobile drawer.",
      "Repository cockpit: build health, success rate, recent runs and history.",
      "List, flow and timeline pipeline views with searchable live logs.",
      "Admin center for queues, agents, users, organisations and forges.",
    ],
    stack: ["Go", "Vue 3", "TypeScript", "SQLite", "Docker", "Apache-2.0"],
    repo: "https://github.com/PorKeat/LynxCI",
    repoName: "PorKeat/LynxCI",
    image: "/projects/lynxci-app.webp",
    imageAlt:
      "LynxCI workspace in dark mode: the KubeView repository cockpit showing 75% build health, recent run bars and pipeline history with one failed lint run.",
    accent: "#2dd4a7",
  },
];

export const projectFilters: { value: "all" | ProjectCategory; label: string }[] = [
  { value: "all", label: "All" },
  { value: "platform", label: "Platforms" },
  { value: "devops", label: "DevOps" },
  { value: "product", label: "Products" },
];

export type EarlierProject = {
  name: string;
  year: string;
  kind: string;
  blurb: string;
};

export const earlierProjects: EarlierProject[] = [
  {
    name: "Sport Hub",
    year: "2024",
    kind: "Full-stack web app",
    blurb: "A platform for finding nearby sports clubs, events and news.",
  },
  {
    name: "CamboStack",
    year: "2025",
    kind: "Q&A forum",
    blurb: "A bilingual Q&A forum for ISTAD students and mentors.",
  },
  {
    name: "Autonomous A8S",
    year: "2026",
    kind: "DevOps platform",
    blurb: "One console to deploy, run and manage workloads and databases.",
  },
];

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
      "A local-first Kubernetes desktop IDE: live telemetry, resource grids, logs, shell exec and GitOps drift — straight from your kubeconfig, with no agents in the cluster.",
    description:
      "KubeView is a next-generation Kubernetes desktop IDE built to sit next to Lens and Octant. A Tauri 2 + Rust host supervises a Go engine sidecar that talks directly to your cluster, while a Next.js static export renders dense, zero-latency tab switching for telemetry, resource tables, logs and terminals.",
    highlights: [
      "Agentless and local-first: connects straight to the API server with your kubeconfig — zero in-cluster agents, operators or cloud accounts.",
      "Three-layer desktop architecture: React 19 static export inside a Tauri 2 / Rust host, with a Go client-go engine over local IPC.",
      "Day-2 operations in one window: watch-stream telemetry, pod data grids, log and exec workbenches, a resource inspector drawer and GitOps drift.",
      "Shipped past the repo: Homebrew tap, Scoop bucket, landing and marketing sites, and an Apache-2.0 security policy.",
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
      "A calmer whiteboard with its own personality: a React Bits + GSAP landing page and an /app canvas that strips Excalidraw's stock chrome down to a compact tool dock and live rooms.",
    description:
      "Inko pairs a modern landing page with a focused whiteboard built on the open-source Excalidraw engine. The canvas replaces default chrome with a 12-tool floating dock, a context-aware properties sidebar and a custom right-click menu, then adds real-time rooms with named presence cursors over SSE.",
    highlights: [
      "Custom canvas chrome: 12-tool floating toolbar, adaptive properties sidebar, custom context menu, board menu, export to PNG, SVG or JSON.",
      "Live collaboration: SSE streams plus JSON POST sync with presence cursors, selection outlines and tombstone-safe element merging.",
      "Landing page built on Next.js, React Bits (Aurora, SplitText, SpotlightCard, GlareHover) and GSAP scroll motion.",
      "Local-first by default: save state, open-file flow, light and dark themes, paper controls and cloud snapshots.",
    ],
    stack: ["Next.js", "React 19", "TypeScript", "React Bits", "GSAP", "Excalidraw"],
    repo: "https://github.com/PorKeat/Inko",
    repoName: "PorKeat/Inko",
    image: "/projects/inko.webp",
    imageAlt:
      "Inko cover: the headline “Ideas, drawn in ink.” beside a whiteboard card with sticky notes, a checklist frame and a remote cursor.",
    accent: "#3d7bff",
  },
  {
    slug: "nexora",
    name: "nexora",
    tagline: "Create once. Synchronize everywhere.",
    kind: "Secrets & environment configuration platform",
    year: "2026",
    category: "devops",
    summary:
      "Self-hosted environment and secret management that replaces scattered .env files: encrypted, versioned, auditable — from a Java 25 / Spring Boot API, a Next.js dashboard and a Go CLI.",
    description:
      "nexora is a three-language monorepo for teams that are tired of chat-pasted credentials. It stores environment variables across Development, Staging, Production or custom environments with AES-256-GCM envelope encryption, immutable version snapshots and a CLI that syncs safely into CI or local machines.",
    highlights: [
      "AES-256-GCM envelope encryption with per-organization data keys wrapped by a configurable master key; Vault Transit is optional.",
      "Immutable snapshots with rollback, per-variable change records and masked historical secret values.",
      "Go CLI sync: ETag / 304 pulls, hash-only push plans, conflict-safe merges and `nexora run` injection without writing .env files.",
      "Governance built in: org and project roles, OAuth sign-in, append-only audit logs, scoped CI tokens and signed webhooks.",
    ],
    stack: ["Java 25", "Spring Boot 4", "PostgreSQL", "Next.js", "TypeScript", "Go", "Docker Compose"],
    repo: "https://github.com/PorKeat/nexora",
    repoName: "PorKeat/nexora",
    image: "/projects/nexora.webp",
    imageAlt:
      "nexora dashboard in dark mode showing a secrets overview table across Development, Staging and Production environments.",
    accent: "#ff7a3d",
  },
  {
    slug: "orbitask",
    name: "Orbitask",
    tagline: "Team boards that move with you.",
    kind: "Real-time kanban, sprints & files",
    year: "2026",
    category: "product",
    summary:
      "An operate-first workspace for small teams: boards that stay fast as they grow, a calm daily queue and realtime collaboration without the noise. Live on the web.",
    description:
      "Orbitask treats methodology as a preset rather than a lock. Six ways of working — Kanban, Scrum, Scrumban, Agile/XP, Waterfall and Hybrid — share one source of truth across board, backlog, table, calendar, timeline, dashboard and map views, with realtime updates and private file storage.",
    highlights: [
      "Six methodologies with WIP caps, sprints, story points, dependencies, milestones and configurable workflow states.",
      "Board, Backlog, Table, Calendar, Timeline, Dashboard and Map views, all linkable so a board opens exactly where the team needs it.",
      "Realtime presence, card moves, comments and activity — plus an offline PWA queue and a Home queue that refreshes itself.",
      "Private uploads on S3-compatible storage behind authenticated routes, Keycloak SSO and a separate realtime service.",
    ],
    stack: ["Next.js 16", "React 19", "PostgreSQL 17", "Prisma 6", "Keycloak", "TypeScript"],
    repo: "https://github.com/PorKeat/orbitask",
    repoName: "PorKeat/orbitask",
    live: "https://orbitask.unity-workspace.com",
    image: "/projects/orbitask.webp",
    imageAlt:
      "Orbitask brand artwork: “Boards that move with you.” beside a dark kanban board with Backlog, In progress and Done columns.",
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
      "One desktop deck for remote development and infrastructure: SSH terminals, dual-pane SFTP, database workspaces, Docker and Kubernetes — built as a Next.js UI inside a Tauri shell.",
    description:
      "Shachi pulls remote Linux work out of a dozen disconnected tools. The desktop app keeps hosts, connections and project workspaces in one place: a Termius-inspired interface with Inter for the interface, JetBrains Mono for terminals and a 16px minimum type scale.",
    highlights: [
      "Hosts hub with pinned and recent connections, per-host health state and folder organisation.",
      "Dual-pane SFTP, multi-tab terminals with a command palette and project workspaces in one window.",
      "Multi-connection database workspaces, Docker and Kubernetes panels sharing the same connection list.",
      "Tauri native shell over a Next.js UI, with a companion documentation set for every subsystem.",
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
      "A fast, self-hosted continuous integration server with a workspace built for humans — repository cockpit, pipeline timeline views, live logs and an admin control center.",
    description:
      "LynxCI is a fork of Woodpecker CI rebuilt around the day-to-day of running pipelines: a workspace with pinned repositories and a command palette, a repository cockpit with build health, live logs with jump-to-error, and an admin center covering queues, agents and forge integrations.",
    highlights: [
      "Workspace-first interface with repository switcher, command palette and responsive mobile drawer.",
      "Repository cockpit: build health, success rate, recent runs and pipeline history at a glance.",
      "List, execution-flow and timeline pipeline views with searchable, resizable live logs.",
      "Admin control center for queue, agent fleet, users, organisations and forges — Go server and agent, SQLite by default.",
    ],
    stack: ["Go", "Vue 3", "TypeScript", "SQLite", "Docker", "Apache-2.0"],
    repo: "https://github.com/PorKeat/LynxCI",
    repoName: "PorKeat/LynxCI",
    image: "/projects/lynxci.webp",
    imageAlt:
      "LynxCI cover: “Ship on your own terms.” beside a dark pipeline panel showing Clone, Build and Deploy stages with live logs.",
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
    kind: "Full-stack web application",
    blurb:
      "A platform for discovering nearby sports clubs, browsing events and following the latest sports news.",
  },
  {
    name: "CamboStack",
    year: "2025",
    kind: "Bilingual Q&A forum",
    blurb:
      "A collaborative forum for ISTAD students and mentors with English and Khmer support, role-based access and interactive Q&A.",
  },
  {
    name: "Autonomous — A8S",
    year: "2026",
    kind: "DevOps & infrastructure platform",
    blurb:
      "A unified system to create, deploy, operate and manage application workloads and databases from one console.",
  },
];

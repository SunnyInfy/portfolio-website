import type { Project } from "@/types";

// Placeholder projects — swap titles/links/descriptions for your real work.
export const projects: Project[] = [
  {
    id: "neon-dashboard",
    title: "Neon Analytics Dashboard",
    description:
      "Real-time analytics dashboard with streaming charts and a command palette. Built for speed and keyboard-first workflows.",
    longDescription:
      "A production analytics platform serving real-time metrics over websockets. Features virtualized tables, a fuzzy command palette, and sub-100ms interactions across 50k+ data points.",
    technologies: ["Next.js", "TypeScript", "WebSockets", "D3", "Tailwind CSS"],
    githubUrl: "https://github.com/your-handle/neon-dashboard",
    liveUrl: "https://example.com/neon-dashboard",
    role: "Lead Frontend Engineer",
    timeline: "2025 · 8 weeks",
    keyFeatures: [
      "Streaming websocket data layer",
      "Virtualized 50k-row tables",
      "Command palette with fuzzy search",
      "Sub-100ms interaction budget",
    ],
    featured: true,
  },
  {
    id: "rag-assistant",
    title: "RAG Knowledge Assistant",
    description:
      "Retrieval-augmented chat over private docs with citations, streaming responses, and eval harness.",
    longDescription:
      "An AI assistant that answers questions over a private corpus using embeddings + reranking. Includes a streaming UI, inline citations, and an offline evaluation harness for answer quality.",
    technologies: ["Next.js", "TypeScript", "LangChain", "OpenAI", "Postgres"],
    githubUrl: "https://github.com/your-handle/rag-assistant",
    role: "Full-stack Developer",
    timeline: "2025 · 6 weeks",
    keyFeatures: [
      "Hybrid retrieval + reranking",
      "Streaming token UI with citations",
      "Offline eval harness",
      "pgvector similarity search",
    ],
    featured: true,
  },
  {
    id: "edge-image-cdn",
    title: "Edge Image CDN",
    description:
      "On-the-fly image optimization at the edge with smart format negotiation and caching.",
    longDescription:
      "A serverless image pipeline that resizes, reformats, and caches images at the edge. Negotiates AVIF/WebP per request and keeps p95 latency under 40ms from cache.",
    technologies: ["TypeScript", "Edge Functions", "Rust", "Cloudflare"],
    githubUrl: "https://github.com/your-handle/edge-image-cdn",
    role: "Backend Engineer",
    timeline: "2024 · 5 weeks",
    keyFeatures: [
      "AVIF/WebP content negotiation",
      "Edge caching with 40ms p95",
      "Rust transform core",
    ],
    featured: false,
  },
  {
    id: "devops-pipeline",
    title: "CI/CD Pipeline Toolkit",
    description:
      "Composable CI/CD building blocks with preview environments and automated rollbacks.",
    longDescription:
      "A toolkit for assembling deployment pipelines with ephemeral preview environments, canary rollouts, and one-click rollbacks. Reduced mean-time-to-recovery by 60%.",
    technologies: ["Node.js", "Docker", "GitHub Actions", "Terraform"],
    githubUrl: "https://github.com/your-handle/cicd-toolkit",
    role: "Platform Engineer",
    timeline: "2024 · 7 weeks",
    keyFeatures: [
      "Ephemeral preview environments",
      "Canary rollouts + auto rollback",
      "Infra as code with Terraform",
    ],
    featured: false,
  },
  {
    id: "motion-ui-kit",
    title: "Motion UI Kit",
    description:
      "An accessible, animated component library with reduced-motion support out of the box.",
    longDescription:
      "A headless component library focused on motion. Every animated primitive respects prefers-reduced-motion and ships with full keyboard support and ARIA wiring.",
    technologies: ["React", "TypeScript", "Framer Motion", "Tailwind CSS"],
    githubUrl: "https://github.com/your-handle/motion-ui-kit",
    liveUrl: "https://example.com/motion-ui-kit",
    role: "Open Source Maintainer",
    timeline: "2024 · ongoing",
    keyFeatures: [
      "Reduced-motion aware primitives",
      "Full keyboard + ARIA support",
      "Tree-shakeable exports",
    ],
    featured: false,
  },
  {
    id: "vitals-monitor",
    title: "Web Vitals Monitor",
    description:
      "Lightweight real-user monitoring for Core Web Vitals with a privacy-first collector.",
    longDescription:
      "A tiny RUM script (<2KB) that samples Core Web Vitals and ships them to a privacy-first collector. Includes a dashboard with percentile breakdowns per route.",
    technologies: ["TypeScript", "Edge Functions", "Next.js"],
    githubUrl: "https://github.com/your-handle/vitals-monitor",
    role: "Full-stack Developer",
    timeline: "2023 · 4 weeks",
    keyFeatures: [
      "<2KB RUM collector",
      "Per-route percentile dashboard",
      "Privacy-first, cookieless",
    ],
    featured: false,
  },
];

// All unique technologies across projects, sorted — drives FilterBar buttons.
export function getAllTechnologies(): string[] {
  return Array.from(new Set(projects.flatMap((p) => p.technologies))).sort();
}

// Featured projects first, then the rest — default grid ordering.
export function getSortedProjects(): Project[] {
  return [...projects].sort(
    (a, b) => Number(b.featured) - Number(a.featured),
  );
}

// Projects matching ALL selected tech tags (AND logic). [] returns all.
export function filterByTech(selected: string[]): Project[] {
  const sorted = getSortedProjects();
  if (selected.length === 0) return sorted;
  return sorted.filter((p) =>
    selected.every((tech) => p.technologies.includes(tech)),
  );
}

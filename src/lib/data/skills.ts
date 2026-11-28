export interface SkillGroup {
  category: string;
  items: string[];
}

// Placeholder skill groups, angled to the math/AI/automation themes — swap for
// your real skills later.
export const skillGroups: SkillGroup[] = [
  {
    category: "Math & Algorithms",
    items: [
      "Linear Algebra",
      "Search / Minimax",
      "Probability",
      "Geometry",
      "Optimization",
    ],
  },
  {
    category: "AI / ML",
    items: [
      "Neural Nets",
      "Backprop",
      "Embeddings",
      "RAG",
      "On-device Inference",
    ],
  },
  {
    category: "Automation",
    items: ["n8n", "CI/CD", "GitHub Actions", "Scripting", "Pipelines"],
  },
  {
    category: "Web & Tooling",
    items: ["React", "Next.js", "TypeScript", "Tailwind CSS", "WebGL", "Git"],
  },
];

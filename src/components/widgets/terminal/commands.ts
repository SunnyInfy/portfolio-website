export interface CommandResult {
  lines: string[];
}

const HELP = [
  "Available commands:",
  "  help      — show this list",
  "  about     — who I am",
  "  skills    — tech stack",
  "  projects  — jump to projects",
  "  contact   — jump to contact",
  "  clear     — clear the terminal",
];

const ABOUT = [
  "Systems builder — math, AI, and automation.",
  "I build engines, models, and pipelines that run themselves.",
  "This terminal is a real command parser — try `skills`.",
];

const SKILLS = [
  "frontend : React · Next.js · TypeScript · Tailwind",
  "ai/ml    : neural nets · search · RAG · on-device inference",
  "automate : n8n · CI/CD · scripting",
  "tooling  : Git · Vercel · Vitest",
];

// Returns output lines for a command, plus a marker for special actions.
export function runCommand(input: string): {
  result: CommandResult;
  clear?: boolean;
  scrollTo?: string;
} {
  const cmd = input.trim().toLowerCase();
  if (cmd === "") return { result: { lines: [] } };
  switch (cmd) {
    case "help":
      return { result: { lines: HELP } };
    case "about":
      return { result: { lines: ABOUT } };
    case "skills":
      return { result: { lines: SKILLS } };
    case "projects":
      return {
        result: { lines: ["→ navigating to projects…"] },
        scrollTo: "#projects",
      };
    case "contact":
      return {
        result: { lines: ["→ navigating to contact…"] },
        scrollTo: "#contact",
      };
    case "clear":
      return { result: { lines: [] }, clear: true };
    default:
      return {
        result: {
          lines: [`command not found: ${cmd}`, "type `help` for options"],
        },
      };
  }
}

export const KNOWN_COMMANDS = [
  "help",
  "about",
  "skills",
  "projects",
  "contact",
  "clear",
];

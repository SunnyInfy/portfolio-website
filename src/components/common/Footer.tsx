import { socialLinks } from "@/lib/data/social";

const hoverByLabel: Record<string, string> = {
  GitHub: "hover:text-neon-cyan hover:shadow-neon-cyan",
  LinkedIn: "hover:text-neon-cyan hover:shadow-neon-cyan",
  Twitter: "hover:text-neon-magenta hover:shadow-neon-magenta",
  Email: "hover:text-neon-lime hover:shadow-neon-lime",
};

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-white/10 bg-dark-surface">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-10 sm:flex-row sm:justify-between sm:px-6">
        <p className="font-mono text-sm text-dark-secondary">
          © {year} Your Name. All rights reserved.
        </p>
        <ul className="flex items-center gap-2">
          {socialLinks.map((link) => {
            const Icon = link.icon;
            return (
              <li key={link.label}>
                <a
                  href={link.href}
                  aria-label={link.label}
                  {...(link.external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-md text-dark-secondary transition-all ${hoverByLabel[link.label] ?? "hover:text-neon-cyan"}`}
                >
                  <Icon className="h-5 w-5" />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </footer>
  );
}

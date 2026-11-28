import { cn } from "@/lib/utils";

interface SectionProps {
  id: string;
  title: string;
  eyebrow?: string;
  className?: string;
  children: React.ReactNode;
}

// Shared section shell: anchor id, consistent spacing + heading style.
export default function Section({
  id,
  title,
  eyebrow,
  className,
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      className={cn("mx-auto max-w-6xl scroll-mt-24 px-6 py-28", className)}
    >
      <header className="mb-14 border-t border-dark-line pt-6">
        {eyebrow && (
          <p className="eyebrow mb-4">
            <span className="text-ember">—</span>{" "}
            {eyebrow.replace(/^\/\/\s*/, "")}
          </p>
        )}
        <h2 className="h-display text-[clamp(1.9rem,4.5vw,3.4rem)]">{title}</h2>
      </header>
      {children}
    </section>
  );
}

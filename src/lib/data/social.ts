import type { ComponentType, SVGProps } from "react";
import { Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon, XIcon } from "@/components/common/BrandIcons";

type IconComponent = ComponentType<SVGProps<SVGSVGElement> & { className?: string }>;

export interface SocialLink {
  label: string;
  href: string;
  icon: IconComponent;
  external: boolean;
}

// Placeholder links — swap href values for your real profiles.
export const socialLinks: SocialLink[] = [
  { label: "GitHub", href: "https://github.com/your-handle", icon: GithubIcon, external: true },
  { label: "LinkedIn", href: "https://linkedin.com/in/your-handle", icon: LinkedinIcon, external: true },
  { label: "Twitter", href: "https://twitter.com/your-handle", icon: XIcon, external: true },
  { label: "Email", href: "mailto:you@example.com", icon: Mail, external: false },
];

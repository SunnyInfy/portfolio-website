export interface NavLink {
  label: string;
  href: string;
}

// Rooted anchors so they also work from other routes like /story.
export const navLinks: NavLink[] = [
  { label: "Home", href: "/#home" },
  { label: "About", href: "/#about" },
  { label: "Skills", href: "/#skills" },
  { label: "Playground", href: "/#playground" },
  { label: "Chess", href: "/#chess" },
  { label: "Projects", href: "/#projects" },
  { label: "Sandbox", href: "/#finale" },
  { label: "Story", href: "/story" },
  { label: "Contact", href: "/#contact" },
];

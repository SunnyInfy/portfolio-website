import { siteUrl } from "@/lib/site";

// First-party static Person schema. Replace placeholder values with real info.
export const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Your Name",
  url: siteUrl,
  jobTitle: "Software Engineer — AI & Automation",
  sameAs: [
    "https://github.com/your-handle",
    "https://linkedin.com/in/your-handle",
    "https://twitter.com/your-handle",
  ],
} as const;

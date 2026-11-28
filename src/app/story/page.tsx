import type { Metadata } from "next";
import CoffeeStory from "@/components/sections/story/CoffeeStory";

export const metadata: Metadata = {
  title: "My Code Story",
  description:
    "A scroll-driven story told by a cup of coffee: it empties, chapter by chapter, as you read how I got into math, chess, AI tools, and automation.",
  alternates: { canonical: "/story" },
};

export default function StoryPage() {
  return <CoffeeStory />;
}

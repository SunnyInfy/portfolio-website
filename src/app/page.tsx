import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Skills from "@/components/sections/Skills";
import Playground from "@/components/sections/Playground";
import ChessShowcase from "@/components/sections/ChessShowcase";
import ProjectsSection from "@/components/sections/projects/ProjectsSection";
import Finale from "@/components/sections/Finale";
import ContactSection from "@/components/sections/contact/ContactSection";

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Skills />
      <Playground />
      <ChessShowcase />
      <ProjectsSection />
      <Finale />
      <ContactSection />
    </>
  );
}

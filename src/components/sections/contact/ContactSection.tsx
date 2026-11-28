import Section from "@/components/common/Section";
import ContactForm from "./ContactForm";

export default function ContactSection() {
  return (
    <Section id="contact" title="Get in touch" eyebrow="// contact">
      <div className="grid gap-10 md:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4 text-dark-secondary">
          <p>
            Have a role, a project, or just want to say hi? Drop a message and
            I&apos;ll get back to you within 48 hours.
          </p>
          <p className="font-mono text-sm text-dark-secondary/70">
            {/* Placeholder — replace with your availability / preferred channel. */}
            [ open to full-time + freelance ]
          </p>
        </div>
        <ContactForm />
      </div>
    </Section>
  );
}

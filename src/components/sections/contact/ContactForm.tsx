"use client";

import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import {
  validateContact,
  type ContactErrors,
  type ContactFields,
} from "@/lib/validation/contact";
import { cn } from "@/lib/utils";

type Status = "idle" | "submitting" | "success" | "error";

const EMPTY: ContactFields = { name: "", email: "", subject: "", message: "" };

export default function ContactForm() {
  const [fields, setFields] = useState<ContactFields>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");

  const formId = process.env.NEXT_PUBLIC_FORMSPREE_ID;

  const set = (key: keyof ContactFields, value: string) =>
    setFields((f) => ({ ...f, [key]: value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validateContact(fields);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    if (!formId) {
      // Placeholder guard: no Formspree ID configured yet.
      setStatus("error");
      return;
    }

    setStatus("submitting");
    try {
      const res = await fetch(`https://formspree.io/f/${formId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(fields),
      });
      if (res.ok) {
        setStatus("success");
        setFields(EMPTY);
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-xl border border-neon-lime/40 bg-dark-surface p-8 text-center">
        <p className="text-lg text-neon-lime">Message received!</p>
        <p className="mt-2 text-dark-secondary">I&apos;ll reply within 48 hours.</p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-6 rounded-full border border-white/15 px-4 py-1.5 text-sm hover:border-neon-cyan hover:text-neon-cyan"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {(["name", "email", "subject"] as const).map((key) => (
        <Field
          key={key}
          id={key}
          label={key[0].toUpperCase() + key.slice(1)}
          type={key === "email" ? "email" : "text"}
          value={fields[key]}
          error={errors[key]}
          onChange={(v) => set(key, v)}
        />
      ))}

      <div>
        <label htmlFor="message" className="mb-1.5 block text-sm text-dark-secondary">
          Message
        </label>
        <textarea
          id="message"
          rows={5}
          value={fields.message}
          onChange={(e) => set("message", e.target.value)}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "message-error" : undefined}
          className={cn(
            "w-full resize-y rounded-lg border bg-black/40 px-3 py-2 text-dark-fg outline-none focus-visible:ring-2 focus-visible:ring-neon-cyan",
            errors.message ? "border-neon-magenta/60" : "border-white/10",
          )}
        />
        {errors.message && (
          <p id="message-error" className="mt-1 text-xs text-neon-magenta">
            {errors.message}
          </p>
        )}
      </div>

      {status === "error" && (
        <p className="text-sm text-neon-magenta">
          {formId
            ? "Something went wrong. Please try again."
            : "Contact form not configured yet (set NEXT_PUBLIC_FORMSPREE_ID)."}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        aria-busy={status === "submitting"}
        className="inline-flex items-center gap-2 rounded-lg bg-neon-cyan px-6 py-3 font-medium text-dark-bg transition-transform hover:scale-[1.02] hover:shadow-neon-cyan disabled:opacity-60"
      >
        {status === "submitting" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
        {status === "submitting" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

function Field({
  id,
  label,
  type,
  value,
  error,
  onChange,
}: {
  id: string;
  label: string;
  type: string;
  value: string;
  error?: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm text-dark-secondary">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          "w-full rounded-lg border bg-black/40 px-3 py-2 text-dark-fg outline-none focus-visible:ring-2 focus-visible:ring-neon-cyan",
          error ? "border-neon-magenta/60" : "border-white/10",
        )}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-neon-magenta">
          {error}
        </p>
      )}
    </div>
  );
}

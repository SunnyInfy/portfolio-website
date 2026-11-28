export interface ContactFields {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export type ContactErrors = Partial<Record<keyof ContactFields, string>>;

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validateContact(f: ContactFields): ContactErrors {
  const errors: ContactErrors = {};
  if (!f.name.trim()) errors.name = "Name is required.";
  if (!f.email.trim()) errors.email = "Email is required.";
  else if (!isValidEmail(f.email)) errors.email = "Enter a valid email.";
  if (!f.subject.trim()) errors.subject = "Subject is required.";
  if (!f.message.trim()) errors.message = "Message is required.";
  return errors;
}

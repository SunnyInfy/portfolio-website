import { clsx, type ClassValue } from "clsx";

// Merge conditional class names. Keep tiny; no tailwind-merge dependency.
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

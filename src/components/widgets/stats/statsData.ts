import type { ComponentType, SVGProps } from "react";
import { Gauge, Zap, Clock, Activity, Cpu, Timer } from "lucide-react";

type Status = "good" | "fair" | "poor";

export interface Stat {
  id: string;
  label: string;
  value: number;
  suffix: string;
  decimals?: number;
  status: Status;
  icon: ComponentType<SVGProps<SVGSVGElement> & { className?: string }>;
  span?: boolean;
}

export const stats: Stat[] = [
  { id: "lh", label: "Lighthouse", value: 98, suffix: "", status: "good", icon: Gauge, span: true },
  { id: "fcp", label: "FCP", value: 0.7, suffix: "s", decimals: 1, status: "good", icon: Zap },
  { id: "tti", label: "TTI", value: 1.3, suffix: "s", decimals: 1, status: "good", icon: Clock },
  { id: "cls", label: "CLS", value: 0.02, suffix: "", decimals: 2, status: "good", icon: Activity },
  { id: "mem", label: "Memory", value: 42, suffix: "MB", status: "fair", icon: Cpu },
  { id: "inp", label: "INP", value: 84, suffix: "ms", status: "good", icon: Timer },
];

export const statusColor: Record<Status, string> = {
  good: "text-neon-lime",
  fair: "text-neon-cyan",
  poor: "text-neon-magenta",
};

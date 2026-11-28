import type { ComponentType, SVGProps } from "react";
import {
  Terminal,
  Database,
  Code2,
  Filter,
  Cpu,
  Activity,
  Zap,
  Send,
} from "lucide-react";

type Icon = ComponentType<SVGProps<SVGSVGElement> & { className?: string }>;

// A real deploy automation (this site's CI): push triggers a graph of jobs with
// parallel branches that join before deploy. `ms` is the job's real duration;
// the runner compresses it for playback. col/lane drive the DAG layout.
export interface AutoNode {
  id: string;
  label: string;
  ms: number;
  col: number;
  lane: number;
  deps: string[];
  icon: Icon;
}

export const autoNodes: AutoNode[] = [
  {
    id: "push",
    label: "git push",
    ms: 300,
    col: 0,
    lane: 1,
    deps: [],
    icon: Terminal,
  },
  {
    id: "install",
    label: "install",
    ms: 1200,
    col: 1,
    lane: 1,
    deps: ["push"],
    icon: Database,
  },
  {
    id: "typecheck",
    label: "typecheck",
    ms: 900,
    col: 2,
    lane: 0,
    deps: ["install"],
    icon: Code2,
  },
  {
    id: "lint",
    label: "lint",
    ms: 650,
    col: 2,
    lane: 2,
    deps: ["install"],
    icon: Filter,
  },
  {
    id: "build",
    label: "build",
    ms: 1600,
    col: 3,
    lane: 0,
    deps: ["typecheck"],
    icon: Cpu,
  },
  {
    id: "test",
    label: "test",
    ms: 1100,
    col: 3,
    lane: 2,
    deps: ["typecheck", "lint"],
    icon: Activity,
  },
  {
    id: "deploy",
    label: "deploy preview",
    ms: 1400,
    col: 4,
    lane: 1,
    deps: ["build", "test"],
    icon: Zap,
  },
  {
    id: "notify",
    label: "notify",
    ms: 350,
    col: 5,
    lane: 1,
    deps: ["deploy"],
    icon: Send,
  },
];

export const PLAYBACK_SCALE = 0.55; // compress real durations for a watchable run

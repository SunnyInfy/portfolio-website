"use client";

import { useMemo, useState } from "react";
import { filterByTech, getAllTechnologies } from "@/lib/data/projects";

export function useProjectFilters() {
  const [selected, setSelected] = useState<string[]>([]);
  const allTech = useMemo(() => getAllTechnologies(), []);
  const visible = useMemo(() => filterByTech(selected), [selected]);
  const toggle = (tech: string) =>
    setSelected((s) =>
      s.includes(tech) ? s.filter((t) => t !== tech) : [...s, tech],
    );
  const clear = () => setSelected([]);
  return { selected, allTech, visible, toggle, clear };
}

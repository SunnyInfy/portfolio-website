"use client";

import { useEffect, useRef, useState } from "react";
import { runCommand } from "./terminal/commands";

interface Line {
  prompt: boolean;
  text: string;
}

const INTRO: Line[] = [
  { prompt: false, text: "dev.portfolio — interactive shell" },
  { prompt: false, text: "type `help` to get started" },
];

export default function Terminal() {
  const [lines, setLines] = useState<Line[]>(INTRO);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState<number | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Restore history from sessionStorage.
  useEffect(() => {
    const saved = sessionStorage.getItem("terminal-history");
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [lines]);

  const submit = (raw: string) => {
    const value = raw.trim();
    const echoed: Line[] = [...lines, { prompt: true, text: raw }];
    const { result, clear, scrollTo } = runCommand(value);
    if (clear) {
      setLines([]);
    } else {
      setLines([...echoed, ...result.lines.map((t) => ({ prompt: false, text: t }))]);
    }
    if (value) {
      const next = [...history, value].slice(-50);
      setHistory(next);
      sessionStorage.setItem("terminal-history", JSON.stringify(next));
    }
    setHistIdx(null);
    setInput("");
    if (scrollTo) {
      document.querySelector(scrollTo)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      submit(input);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const idx = histIdx === null ? history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(idx);
      setInput(history[idx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx === null) return;
      const idx = histIdx + 1;
      if (idx >= history.length) {
        setHistIdx(null);
        setInput("");
      } else {
        setHistIdx(idx);
        setInput(history[idx]);
      }
    }
  };

  return (
    <div
      className="flex h-80 w-full flex-col overflow-hidden rounded-xl border border-white/10 bg-black/60 font-mono text-sm shadow-neon-cyan backdrop-blur"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="flex items-center gap-2 border-b border-white/10 bg-dark-surface px-4 py-2">
        <span className="h-3 w-3 rounded-full bg-neon-magenta" />
        <span className="h-3 w-3 rounded-full bg-neon-lime" />
        <span className="h-3 w-3 rounded-full bg-neon-cyan" />
        <span className="ml-2 text-xs text-dark-secondary">~/portfolio</span>
      </div>
      <div className="flex-1 space-y-1 overflow-y-auto p-4">
        {lines.map((line, i) => (
          <div key={i} className={line.prompt ? "text-neon-cyan" : "text-dark-fg/90"}>
            {line.prompt ? "$ " : ""}
            {line.text}
          </div>
        ))}
        <div className="flex items-center text-neon-cyan">
          <span className="mr-1">$</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            aria-label="Terminal input"
            className="flex-1 bg-transparent text-dark-fg caret-neon-cyan outline-none"
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

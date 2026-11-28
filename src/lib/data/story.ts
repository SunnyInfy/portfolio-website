// Chapters of the /story page. One sip per chapter: the cup empties as you read.
export interface StoryChapter {
  kicker: string;
  title: string;
  body: string;
}

export const storyIntro = {
  kicker: "00 — a fresh cup",
  title: "My Code Story",
  body: "Scroll to pour. Every chapter costs a sip.",
};

export const storyChapters: StoryChapter[] = [
  {
    kicker: "01 — first line",
    title: "It started with a loop.",
    body: "A tiny program that printed numbers forever. I was hooked on the idea that a few lines could keep thinking after I stopped.",
  },
  {
    kicker: "02 — patterns",
    title: "Math was the first language.",
    body: "Fields, attractors, recursion. I learned to see the shape inside an equation, then to draw it on a screen.",
  },
  {
    kicker: "03 — the opening",
    title: "Chess taught me search.",
    body: "Evaluation, pruning, the patience of a forced line. Good code and good moves both come from calculating one step further.",
  },
  {
    kicker: "04 — models",
    title: "Then the machines started learning.",
    body: "AI tools went from curiosity to daily craft: models that run in the browser, and assistants that write, test, and explain.",
  },
  {
    kicker: "05 — pipelines",
    title: "Automate the boring parts.",
    body: "Schedulers, scrapers, CI, and agents that run while I sleep. The best system is the one nobody has to babysit.",
  },
];

export const storyOutro = {
  kicker: "06 — last drop",
  title: "Empty cup. Full head.",
  body: "That's the story so far. The next chapter is the one we build together.",
};

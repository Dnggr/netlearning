export type VisualKey =
  | "packet-journey"
  | "hub-vs-switch"
  | "cable-builder"
  | "topology-breaker"
  | "network-scale"
  | "layer-stack"
  | "encapsulation"
  | "layer-depth"
  | "layer-sort";

export type Question = { q: string; options: string[]; answer: number; why: string };

// A plain string is a paragraph; **double stars** mark a key term.
export type Block = string | { visual: VisualKey } | { tip: string } | { real: string };

export type Lesson = { slug: string; title: string; body: Block[]; check: Question };

export type Module = {
  slug: string;
  title: string;
  summary: string;
  lessons: Lesson[];
  quiz: Question[];
  tips: string[];
};

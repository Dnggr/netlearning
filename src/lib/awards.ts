import type { Progress } from "./progress";

// What earns the two certificates. Both rules are fixed on purpose: adding a mission or a case
// must never take a certificate away from someone who has it. So do not add to these.
export const PASS = 70;
export const EXPLORER_MISSIONS = ["explorer-internet", "explorer-machines", "explorer-safety", "explorer-defenders", "explorer-builders"];
export const DETECTIVE_CASES = 40;

export const missionsPassed = (p: Progress) => EXPLORER_MISSIONS.filter((slug) => p.quiz[slug] >= PASS).length;
export const casesSolved = (p: Progress) => new Set(p.done.filter((id) => id.startsWith("case/"))).size;
export const isExplorer = (p: Progress) => missionsPassed(p) === EXPLORER_MISSIONS.length;
export const isDetective = (p: Progress) => casesSolved(p) >= DETECTIVE_CASES;

import type { Case } from "@/content/cases";

export const areas = [
  { id: "network", title: "Network cases" },
  { id: "cyber", title: "Cyber cases" },
] as const;

// One group of cases as every page shows it: the harder ones come last.
export const inArea = (cases: Case[], area: Case["area"]) => {
  const group = cases.filter((c) => c.area === area);
  return [...group.filter((c) => !c.hard), ...group.filter((c) => c.hard)];
};

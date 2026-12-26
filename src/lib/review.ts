// Cases that were solved with a wrong turn come back a few days later. Trying again after a gap
// is what makes an idea stick. `again` holds the time each one is due, by case.
export const WAIT = 3 * 24 * 60 * 60 * 1000;
export type Again = Record<string, number>;

export function afterCase(again: Again, slug: string, clean: boolean, now: number): Again {
  const rest = Object.fromEntries(Object.entries(again).filter(([other]) => other !== slug));
  return clean ? rest : { ...rest, [slug]: now + WAIT };
}

// The ones that are due, the longest-waiting first.
export const due = (again: Again, now: number) =>
  Object.entries(again)
    .filter(([, when]) => when <= now)
    .sort((a, b) => a[1] - b[1])
    .map(([slug]) => slug);

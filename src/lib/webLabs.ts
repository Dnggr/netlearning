// The small pretend website behind the web security labs. Nothing here is real: no database,
// no HTML is ever put on the page, and each answer is worked out from the text alone.

export type Member = { name: string; town: string; card: string };
export const MEMBERS: Member[] = [
  { name: "Mia", town: "Northport", card: "Library card 201" },
  { name: "O'Neil", town: "Eastfield", card: "Library card 202" },
  { name: "Ravi", town: "Northport", card: "Library card 203" },
  { name: "Zoe", town: "Millbridge", card: "Library card 204" },
];

export const glued = (typed: string) => `SELECT * FROM members WHERE name = '${typed}'`;

export type Answer = { rows: Member[]; error?: boolean };

// The unsafe way: the text is glued into the question, and the database reads the whole line as one.
// Understands just enough SQL for the lesson: name = '...', joined with OR to comparisons, and -- comments.
export function askGlued(typed: string): Answer {
  const where = glued(typed).slice("SELECT * FROM members WHERE ".length);
  // Words, numbers, quoted text ('' inside it is one quote), = and comments. Anything else is a mistake.
  const tokens: string[] = [];
  const token = /\s+|--.*$|'(?:[^']|'')*'|[A-Za-z]+|\d+|=/y;
  while (token.lastIndex < where.length) {
    const found = token.exec(where);
    if (!found) return { rows: [], error: true };
    if (found[0].trim() && !found[0].startsWith("--")) tokens.push(found[0]);
  }
  // Four at a time: a value, =, a value, and then OR before the next three.
  const pairs: [string, string][] = [];
  for (let i = 0; i < tokens.length; i += 4) {
    const [a, equals, b, or] = tokens.slice(i, i + 4);
    const value = (word?: string) => !!word && (/^['\d]/.test(word) || word.toLowerCase() === "name");
    if (!value(a) || equals !== "=" || !value(b) || (or !== undefined && (or.toLowerCase() !== "or" || i + 4 >= tokens.length))) return { rows: [], error: true };
    pairs.push([a, b]);
  }
  const worth = (word: string, member: Member) => (word[0] === "'" ? word.slice(1, -1).replace(/''/g, "'") : /^\d/.test(word) ? word : member.name);
  return { rows: MEMBERS.filter((member) => pairs.some(([a, b]) => worth(a, member) === worth(b, member))) };
}

// The safe way: the question is fixed first, and what was typed is only ever compared as a name.
export const askSafely = (typed: string): Answer => ({ rows: MEMBERS.filter((member) => member.name === typed) });

export type Part = { kind: "text" | "bold" | "run"; text: string };

// What a browser would make of a comment that was put in the page as it is.
export function readAsPage(comment: string): Part[] {
  const parts: Part[] = [];
  const tags = /<script>([\s\S]*?)(?:<\/script>|$)|<b>([\s\S]*?)(?:<\/b>|$)/gi;
  let at = 0;
  for (const found of comment.matchAll(tags)) {
    if (found.index > at) parts.push({ kind: "text", text: comment.slice(at, found.index) });
    parts.push(found[1] !== undefined ? { kind: "run", text: found[1] } : { kind: "bold", text: found[2] });
    at = found.index + found[0].length;
  }
  if (at < comment.length) parts.push({ kind: "text", text: comment.slice(at) });
  return parts;
}

export const escaped = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const ORDERS: Record<number, { owner: string; what: string; to: string }> = {
  1040: { owner: "Tom", what: "A blue kettle", to: "2 Mill Lane" },
  1041: { owner: "Mia", what: "A bike lamp", to: "8 Dock Street" },
  1042: { owner: "Ada", what: "Running shoes", to: "15 Hill Road" },
  1043: { owner: "Mia", what: "A red scarf", to: "8 Dock Street" },
};
export type Reply = { code: 200 | 403 | 404; order?: (typeof ORDERS)[number] };
export function openOrder(number: number, who: string, checks: boolean): Reply {
  const order = Object.hasOwn(ORDERS, number) ? ORDERS[number] : undefined;
  if (!order) return { code: 404 };
  return checks && order.owner !== who ? { code: 403 } : { code: 200, order };
}

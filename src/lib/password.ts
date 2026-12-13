// A rough, honest estimate of how long a password would survive an offline guessing attack.
// It is a teaching tool, not a security product: it checks for the most common mistakes
// and otherwise counts how many combinations an attacker would have to try.

// Passwords and base words that sit at the top of every cracking list.
const COMMON = new Set(
  "123456 password 123456789 12345678 12345 qwerty 111111 abc123 password1 iloveyou admin welcome letmein monkey dragon football sunshine princess qwerty123 1q2w3e4r 000000 passw0rd changeme secret master hello summer winter spring autumn liverpool arsenal chelsea superman batman trustno1 shadow michael jessica charlie london cisco router network root toor test guest default login qwertyuiop asdfgh zxcvbn baseball starwars whatever freedom computer internet".split(" "),
);

const SWAPS: Record<string, string> = { "@": "a", "4": "a", "0": "o", "1": "l", "!": "i", "3": "e", $: "s", "5": "s", "7": "t" };

// Two attackers, both holding a stolen copy of a site's password database.
export const FAST = 1e10; // guesses a second when the site stored passwords with a fast, outdated hash
export const SLOW = 1e4; // guesses a second when the site did it properly, with a deliberately slow hash

export type Verdict = {
  level: 0 | 1 | 2 | 3 | 4;
  label: string;
  guesses: number;
  fast: string; // time to crack at FAST
  slow: string; // time to crack at SLOW
  why: string; // the one thing that decides the result
  caveat?: string; // set when the maths flatters the password
  notes: { good: boolean; text: string }[];
};

const LABELS = ["Falls instantly", "Weak", "Fair", "Strong", "Very strong"];
const YEAR = 86400 * 365;

export function duration(seconds: number): string {
  if (seconds < 1) return "less than a second";
  const units: [number, string][] = [
    [60, "second"],
    [60, "minute"],
    [24, "hour"],
    [365, "day"],
  ];
  let value = seconds;
  for (const [size, name] of units) {
    if (value < size) return `about ${Math.round(value)} ${name}${Math.round(value) === 1 ? "" : "s"}`;
    value /= size;
  }
  if (value < 1000) return `about ${Math.round(value)} year${Math.round(value) === 1 ? "" : "s"}`;
  if (value < 1e6) return `about ${Math.round(value / 1000)} thousand years`;
  if (value < 1e9) return `about ${Math.round(value / 1e6)} million years`;
  if (value < 1.4e10) return `about ${Math.round(value / 1e9)} billion years`;
  return "longer than the universe has existed";
}

const sequence = (text: string) => {
  const rows = ["abcdefghijklmnopqrstuvwxyz", "0123456789", "qwertyuiop", "asdfghjkl", "zxcvbnm"];
  return text.length >= 4 && rows.some((row) => row.includes(text) || [...row].reverse().join("").includes(text));
};

export function judge(password: string): Verdict {
  const length = [...password].length;
  if (!length) return { level: 0, label: "", guesses: 0, fast: "", slow: "", why: "", notes: [] };

  const lower = password.toLowerCase();
  const unswap = (text: string) => [...text].map((c) => SWAPS[c] ?? c).join("");
  // The word underneath: without the digits and symbols people stick on the end, and with look-alike swaps undone.
  const base = lower.replace(/[\d!@#$%^&*.?_-]+$/, "");
  const word = unswap(base);
  const known = COMMON.has(lower) || COMMON.has(unswap(lower));
  const knownBase = !known && base.length >= 3 && (COMMON.has(base) || COMMON.has(word));
  const swapped = word !== base && /^[a-z]{4,12}$/.test(word);
  const words = password.trim().split(/[\s._-]+/).filter(Boolean);
  const phrase = words.length >= 3 && words.every((part) => /^[A-Za-z]{3,}$/.test(part));
  const dated = /(19|20)\d\d/.test(password) || /^[A-Za-z]+\d{1,4}[!.?]?$/.test(password);

  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/\d/.test(password)) pool += 10;
  if (/[^A-Za-z0-9]/.test(password)) pool += 33;

  let guesses = Math.pow(pool, length);
  let why = `${length} characters, each one of about ${pool} possibilities. With no pattern to exploit, every combination has to be tried.`;
  let caveat: string | undefined;

  if (known) {
    guesses = 1e3;
    why = "This exact password is on every attacker's list. It is tried in the first second.";
  } else if (new Set(lower).size === 1 || sequence(lower)) {
    guesses = 1e4;
    why = "A repeated character or a run along the keyboard is one of the first things tried.";
  } else if (knownBase) {
    guesses = 1e7;
    why = "A very common word with numbers or a symbol on the end. Cracking tools add those endings automatically.";
  } else if (phrase) {
    guesses = Math.pow(7776, words.length);
    why = `${words.length} separate words. Picked at random from a list of 7,776 words, that is 7,776 multiplied by itself ${words.length} times.`;
    caveat = "This only holds if the words were chosen at random. A quote, a song line or anything about you is far weaker.";
  } else if (swapped) {
    guesses = Math.min(guesses, Math.pow(26, word.length) * 100);
    why = "It reads as one word with letters swapped for look-alikes. Tools try those swaps automatically, so they add almost nothing.";
  } else if (dated) {
    caveat = "It follows the word-then-number pattern. Attackers try names, words and dates long before blind combinations, so expect the real figure to be far lower.";
  }

  const seconds = guesses / FAST;
  let level = seconds < 60 ? 0 : seconds < 86400 ? 1 : seconds < YEAR ? 2 : seconds < YEAR * 1000 ? 3 : 4;
  if (dated && !phrase) level = Math.min(level, 2);

  const notes = [
    { good: length >= 14, text: length >= 14 ? `${length} characters. Length counts for more than anything else.` : `Only ${length} characters. Aim for 14 or more: every extra one multiplies the work.` },
    { good: !known && !knownBase, text: known || knownBase ? "Built on one of the most-used passwords in the world." : "Not built on one of the most-used passwords." },
    { good: !dated, text: dated ? "A word followed by a number or a year is the pattern everyone uses." : "No word-then-number pattern." },
  ];
  if (swapped || (word !== base && (known || knownBase))) notes.push({ good: false, text: "Swapping a for @ or o for 0 fools people, not cracking tools." });
  return { level: level as Verdict["level"], label: LABELS[level], guesses, fast: duration(seconds), slow: duration(guesses / SLOW), why, caveat, notes };
}

// Everyday words for showing what a passphrase looks like. A real one should come from a password
// manager or from a dice word list, where every word is one of 7,776.
const WORDS = "maple rocket violin thursday copper lantern river pencil orbit velvet anchor biscuit canyon dolphin ember falcon garden harbour island jungle kettle lemon marble noodle ocean pepper quartz rabbit saddle tunnel umbrella valley walnut yellow zebra acorn breeze cactus domino engine feather glacier hammer igloo jacket kitten ladder meadow napkin olive pillow quiver ribbon summit ticket uncle vessel window yonder zipper".split(" ");

export function passphrase(random: () => number = Math.random): string {
  const picked: string[] = [];
  while (picked.length < 5) {
    const next = WORDS[Math.floor(random() * WORDS.length)];
    if (!picked.includes(next)) picked.push(next);
  }
  return picked.join("-");
}

// How hard a text is to read, as a school year. Used by the tests to keep the Explorers
// lessons readable for a ten-year-old. The formula is Flesch-Kincaid: long sentences and
// words with many syllables push the grade up. Grade 5 is the school year of a ten-year-old.
// (American grades. In England the same child is in Year 6.)

export function syllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (w.length <= 3) return w ? 1 : 0;
  const trimmed = w.replace(/(?:[^laeiouy]es|[^dt]ed|[^laeiouy]e)$/, (end) => end[0]).replace(/^y/, "");
  return Math.max(1, trimmed.match(/[aeiouy]{1,2}/g)?.length ?? 1);
}

export const sentences = (text: string) =>
  text
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"'(])|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

const wordsIn = (text: string) => text.split(/\s+/).filter((w) => /[a-z]/i.test(w));

export function grade(text: string): number {
  const words = wordsIn(text);
  const count = sentences(text).length;
  const beats = words.reduce((sum, w) => sum + syllables(w), 0);
  return 0.39 * (words.length / count) + 11.8 * (beats / words.length) - 15.59;
}

export const longestSentence = (text: string) => Math.max(...sentences(text).map((s) => wordsIn(s).length));

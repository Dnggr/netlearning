import type { Question } from "@/content/types";

// The questions are written with the right answer wherever it reads best, which
// ends up in one place far too often. Reorder the options, seeded by the
// question text so the server and the browser agree on the order.
export function mix(question: Question, salt = 0): Question {
  let seed = salt;
  for (const char of question.q) seed = (Math.imul(seed, 31) + char.charCodeAt(0)) >>> 0;
  const order = question.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    seed = Math.imul(seed ^ (seed >>> 15), 2246822519) >>> 0;
    seed = (seed ^ (seed >>> 13)) >>> 0;
    const j = Math.floor((seed / 2 ** 32) * (i + 1)); // the high bits are the well-mixed ones
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { ...question, options: order.map((i) => question.options[i]), answer: order.indexOf(question.answer) };
}

// The most right answers that share one position.
export const mostInOnePlace = (quiz: Question[]) => Math.max(0, ...quiz.map((q) => quiz.filter((other) => other.answer === q.answer).length));

// A whole quiz, mixed again until no position holds many more right answers than the others.
// Otherwise always picking the second option could be enough to pass.
export function mixQuiz(quiz: Question[]): Question[] {
  const limit = Math.ceil(quiz.length * 0.4);
  for (let salt = 0; salt < 200; salt++) {
    const mixed = quiz.map((q) => mix(q, salt));
    if (mostInOnePlace(mixed) <= limit) return mixed;
  }
  return quiz.map((q) => mix(q));
}

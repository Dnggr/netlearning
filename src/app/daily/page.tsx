import { DailyFive } from "@/components/DailyFive";
import { PageTransition } from "@/components/PageTransition";
import { outline, ready } from "@/content";

export const metadata = {
  title: "Daily five",
  description: "Five quick questions from the Explorers lessons you have finished, so that what you learned stays with you.",
};

// Each question with the lesson that must be done before it is asked. A quiz question can draw
// on a whole mission, so it waits until the last lesson of that mission is done.
const pool = ready
  .filter((m) => outline.find((o) => o.slug === m.slug)?.track === "junior")
  .flatMap((m) => [
    ...m.lessons.map((l) => ({ question: l.check, needs: [`${m.slug}/${l.slug}`] })),
    ...m.quiz.map((question) => ({ question, needs: m.lessons.map((l) => `${m.slug}/${l.slug}`) })),
  ]);

export default function DailyPage() {
  return (
    <PageTransition>
      <h1 className="text-4xl sm:text-5xl">Daily five</h1>
      <p className="mt-4 mb-8 max-w-[62ch] text-xl">Five quick questions from lessons you have done. Do it once a day and the facts will stick.</p>
      <DailyFive pool={pool} />
    </PageTransition>
  );
}

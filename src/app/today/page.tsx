import { PageTransition } from "@/components/PageTransition";
import { TodayJob } from "@/components/TodayJob";
import { activities } from "@/content/activities";
import { cases } from "@/content/cases";

export const metadata = {
  title: "What should I do today?",
  description: "One small job a day: a lesson, a case to solve or something to make. Each one you finish lights a window in the city.",
};

export default function TodayPage() {
  return (
    <PageTransition>
      <TodayJob cases={cases.map(({ slug, title, lesson, hard }) => ({ slug, title, lesson, hard: !!hard }))} activities={activities.map(({ slug, title, lesson, time }) => ({ slug, title, lesson, time }))} />
    </PageTransition>
  );
}

import { ActivityDen } from "@/components/ActivityDen";
import { PageTransition } from "@/components/PageTransition";
import { activities } from "@/content/activities";
import { activityScenes } from "@/content/activityScenes";
import { outline } from "@/content/index";

export const metadata = {
  title: "Activities",
  description: "Hands-on things to make and play away from the screen: beads in binary, a cup phone, a code to crack, treasure by string and more. Each one prints on a page.",
};

export default function ActivitiesPage() {
  const titles = new Map(outline.flatMap((m) => m.lessons.map((l) => [`${m.slug}/${l.slug}`, l.title])));
  const lessons = Object.fromEntries(activities.map((a) => [a.lesson, titles.get(a.lesson) ?? ""]));
  return (
    <PageTransition>
      <ActivityDen activities={activities} scenes={activityScenes} lessons={lessons} />
    </PageTransition>
  );
}

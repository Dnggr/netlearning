import { Finale } from "@/components/Finale";
import { PageTransition } from "@/components/PageTransition";
import { activities } from "@/content/activities";
import { cases } from "@/content/cases";

export const metadata = {
  title: "The big switch",
  description: "Finish every lesson, throw the big switch and light up the whole city. Then print your certificate for the whole course.",
};

export default function FinalePage() {
  return (
    <PageTransition>
      <Finale cases={cases.length} activities={activities.length} />
    </PageTransition>
  );
}

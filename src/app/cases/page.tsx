import { CaseFiles } from "@/components/CaseFiles";
import { PageTransition } from "@/components/PageTransition";
import { ready } from "@/content";
import { cases } from "@/content/cases";
import { caseScenes } from "@/content/caseScenes";
import { hints } from "@/content/hints";

export const metadata = {
  title: "Case files",
  description: `${cases.length} network and cyber mysteries for young detectives. Look for clues, work out what is going on, and pick the right fix.`,
};

const lessons = Object.fromEntries(ready.flatMap((m) => m.lessons.map((l) => [`${m.slug}/${l.slug}`, l.title])).filter(([id]) => cases.some((c) => c.lesson === id)));

export default function CasesPage() {
  return (
    <PageTransition>
      <CaseFiles cases={cases} scenes={caseScenes} hints={hints} lessons={lessons} />
    </PageTransition>
  );
}

import { CaseFiles } from "@/components/CaseFiles";
import { PageTransition } from "@/components/PageTransition";
import { ready } from "@/content";
import { cases } from "@/content/cases";
import { hints } from "@/content/hints";

export const metadata = {
  title: "Case files",
  description: `${cases.length} network and cyber mysteries for young detectives. Look for clues, work out what is going on, and pick the right fix.`,
};

const lessons = Object.fromEntries(ready.flatMap((m) => m.lessons.map((l) => [`${m.slug}/${l.slug}`, l.title])).filter(([id]) => cases.some((c) => c.lesson === id)));

export default function CasesPage() {
  return (
    <PageTransition>
      <h1 className="text-4xl sm:text-5xl">Case files</h1>
      <p className="mt-4 mb-8 max-w-[62ch] text-xl">Something is wrong, and they need a detective. Look for clues, find the cause and pick the fix. You will use what you learned in the Explorers missions.</p>
      <CaseFiles cases={cases} hints={hints} lessons={lessons} />
    </PageTransition>
  );
}

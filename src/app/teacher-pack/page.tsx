import Link from "next/link";
import { PageTransition } from "@/components/PageTransition";
import { TeacherPack } from "@/components/TeacherPack";
import { ready } from "@/content";
import { cases } from "@/content/cases";

export const metadata = {
  title: "Teacher pack",
  description: "Print any of the Case files as one-page worksheets, with a separate answer key and a 30-minute lesson plan. No computers needed.",
};

const lessons = Object.fromEntries(ready.flatMap((m) => m.lessons.map((l) => [`${m.slug}/${l.slug}`, l.title])).filter(([id]) => cases.some((c) => c.lesson === id)));

export default function TeacherPackPage() {
  return (
    <PageTransition>
      <div className="print:hidden">
        <h1 className="text-4xl sm:text-5xl">Teacher pack</h1>
        <p className="mt-4 max-w-[62ch] text-xl">Run the Case files on paper. Pick the cases, print one page for each, and keep the answer key for yourself. The class needs pens, not computers.</p>
        <section className="mt-8 max-w-3xl">
          <h2 className="text-3xl">A 30-minute lesson</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-6">
            <li>
              <strong>5 minutes.</strong> Read one easy story aloud. Ask the class what they would look at first, before they see any clues.
            </li>
            <li>
              <strong>15 minutes.</strong> Put pupils in groups of three and give each group a different case. They read the clues, cross out the ones that do not help, then agree on a cause and a fix.
            </li>
            <li>
              <strong>10 minutes.</strong> Each group tells the class its case and points at the clue that gave it away. Use the answer key to explain why the other choices are wrong.
            </li>
          </ol>
          <p className="mt-4">
            The cases about strangers, bullying and blackmail are worth reading yourself first. The{" "}
            <Link href="/grown-ups" className="font-bold underline underline-offset-4">
              page for parents and teachers
            </Link>{" "}
            says what to do if a child tells you that something like it has happened to them.
          </p>
        </section>
      </div>
      <TeacherPack cases={cases} lessons={lessons} />
    </PageTransition>
  );
}

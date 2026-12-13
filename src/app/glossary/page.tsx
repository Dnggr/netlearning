import Link from "next/link";
import { GlossaryList } from "@/components/GlossaryList";
import { PageTransition } from "@/components/PageTransition";
import { anchor, glossary } from "@/content/glossary";

export const metadata = {
  title: "Glossary",
  description: `${glossary.length} networking, Linux and cybersecurity words, each explained in a sentence or two of plain English.`,
};

export default function GlossaryPage() {
  const entries = glossary.map((entry) => ({ id: anchor(entry), term: entry.term, means: entry.means, track: entry.track }));
  return (
    <PageTransition>
      <h1 className="text-4xl sm:text-5xl">Glossary</h1>
      <p className="mt-4 mb-8 max-w-[62ch] text-xl">
        Every key word from the lessons, explained in a sentence or two. To see a word used in a lesson, look it up on the{" "}
        <Link href="/search" transitionTypes={["nav-forward"]} className="font-bold underline underline-offset-4">
          search page
        </Link>
        .
      </p>
      <GlossaryList entries={entries} />
    </PageTransition>
  );
}

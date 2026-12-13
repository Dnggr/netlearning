import { Exam } from "@/components/Exam";
import { PageTransition } from "@/components/PageTransition";
import { outline, ready } from "@/content";

export const metadata = {
  title: "Test yourself",
  description: "An optional timed test on networking, Linux and cybersecurity, drawn from every module, with your score by module and an explanation of every wrong answer.",
};

// The questions are handed to the test from here, so they are only downloaded on this page.
const pool = ready.map((m) => ({ slug: m.slug, title: m.title, track: outline.find((o) => o.slug === m.slug)!.track, quiz: m.quiz }));

export default function ExamPage() {
  return (
    <PageTransition>
      <h1 className="mb-6 text-4xl sm:text-5xl">Test yourself</h1>
      <Exam pool={pool} />
    </PageTransition>
  );
}

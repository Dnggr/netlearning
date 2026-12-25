import Link from "next/link";
import { CourseList } from "@/components/CourseList";
import { PageTransition } from "@/components/PageTransition";
import { totals } from "@/content";

export const metadata = {
  title: "Courses",
  description: `All ${totals.modules} modules: an Explorers path for ages 10 and up, networking from the first packet to a full office design, Linux from the first command, and cybersecurity from passwords to reading logs.`,
};

export default function CoursesPage() {
  return (
    <PageTransition>
      <h1 className="text-4xl sm:text-5xl">Courses</h1>
      <p className="mt-4 max-w-[62ch] text-xl">
        {totals.modules} modules: an easy path for young explorers, and three full subjects. Each one starts from zero. Work through a subject in order, or open any module to jump straight to a lesson. Every module ends with a quiz and a list of tips.
      </p>
      <p className="mt-3 mb-8">
        Not sure where to begin?{" "}
        <Link href="/start" transitionTypes={["nav-forward"]} className="font-bold underline underline-offset-4">
          Start here
        </Link>
      </p>
      <CourseList />
    </PageTransition>
  );
}

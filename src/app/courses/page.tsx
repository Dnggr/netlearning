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
      <p className="mt-3 mb-6 max-w-[62ch] text-xl">
        Pick a path. Each one starts from zero.{" "}
        <Link href="/start" transitionTypes={["nav-forward"]} className="font-bold underline underline-offset-4">
          Not sure? Start here
        </Link>
      </p>
      <CourseList />
    </PageTransition>
  );
}

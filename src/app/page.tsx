import Link from "next/link";
import { CourseList } from "@/components/CourseList";
import { ready } from "@/content";
import { Visual } from "@/visuals";

export default function Home() {
  const first = ready[0];
  return (
    <>
      <section>
        <h1 className="max-w-3xl text-5xl sm:text-7xl">Send your first packet.</h1>
        <p className="mt-5 max-w-[58ch] text-xl">
          Type a message and watch it cross a network. Then learn why each step works the way it does, with
          something to click, break or build in every lesson.
        </p>
        <Visual name="packet-journey" />
        <Link className="btn text-xl" href={`/learn/${first.slug}/${first.lessons[0].slug}`}>
          Start the first lesson
        </Link>
      </section>

      <section id="course" className="mt-20 scroll-mt-6">
        <h2 className="text-4xl">The course</h2>
        <p className="mt-3 mb-6 max-w-[58ch]">
          A network cable has eight wires, and this course has eight parts. A light turns green for every lesson
          you finish.
        </p>
        <CourseList />
      </section>
    </>
  );
}

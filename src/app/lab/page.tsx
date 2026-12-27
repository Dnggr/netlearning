import { PageTransition } from "@/components/PageTransition";
import { outline } from "@/content";
import { jobs } from "@/lab/jobs";
import { Lab } from "@/lab/Lab";

export const metadata = {
  title: "The lab",
  description: "Build a network in your browser: place devices, run cables, set addresses, configure VLANs and routing, then send a ping and see where it stops.",
};

export default function LabPage() {
  const titles = new Map(outline.flatMap((m) => m.lessons.map((l) => [`${m.slug}/${l.slug}`, l.title])));
  const lessons = Object.fromEntries(Object.values(jobs).map((job) => [job.lesson, titles.get(job.lesson) ?? ""]));
  return (
    <PageTransition>
      <Lab lessons={lessons} />
    </PageTransition>
  );
}

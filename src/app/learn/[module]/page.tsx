import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonList } from "@/components/LessonList";
import { getModule, ready } from "@/content";
import { SITE } from "@/lib/site";

export const generateStaticParams = () => ready.map((m) => ({ module: m.slug }));

export async function generateMetadata({ params }: PageProps<"/learn/[module]">) {
  const mod = getModule((await params).module);
  if (!mod) return {};
  return {
    title: mod.title,
    description: mod.summary,
    alternates: { canonical: `${SITE.url}/learn/${mod.slug}` },
  };
}

export default async function ModulePage({ params }: PageProps<"/learn/[module]">) {
  const { module: slug } = await params;
  const mod = getModule(slug);
  if (!mod) notFound();

  return (
    <div className="max-w-3xl">
      <h1 className="text-4xl sm:text-5xl">{mod.title}</h1>
      <p className="mt-4 text-xl">{mod.summary}</p>

      <h2 className="mt-12 mb-4 text-3xl">Lessons</h2>
      <LessonList slug={slug} />
      <Link className="btn mt-6" href={`/learn/${slug}/${mod.lessons[0].slug}`}>
        Start the first lesson
      </Link>

      <h2 className="mt-12 mb-4 text-3xl">Tips worth keeping</h2>
      <ul className="list-disc space-y-3 pl-6">
        {mod.tips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
    </div>
  );
}

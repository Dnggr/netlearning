import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTransition } from "@/components/PageTransition";
import { Quiz } from "@/components/Quiz";
import { getModule, numberOf, ready } from "@/content";
import { story } from "@/content/story";
import { labelOf } from "@/content/tracks";
import { SITE } from "@/lib/site";

export const generateStaticParams = () => ready.map((m) => ({ module: m.slug }));

export async function generateMetadata({ params }: PageProps<"/learn/[module]/quiz">) {
  const mod = getModule((await params).module);
  if (!mod) return {};
  return {
    title: `${mod.title} quiz`,
    description: `Check what you remember from ${mod.title}: ${mod.quiz.length} questions, with every wrong answer explained.`,
    alternates: { canonical: `${SITE.url}/learn/${mod.slug}/quiz` },
  };
}

export default async function QuizPage({ params }: PageProps<"/learn/[module]/quiz">) {
  const { module: slug } = await params;
  const mod = getModule(slug);
  if (!mod) notFound();

  return (
    <PageTransition>
      <div className="max-w-2xl">
        <p className="mb-3 text-base text-muted">
          <Link href={`/learn/${slug}`} transitionTypes={["nav-back"]} className="underline underline-offset-4">
            {labelOf(slug, numberOf(slug))}: {mod.title}
          </Link>
        </p>
        <h1 className="text-4xl sm:text-5xl">{mod.title} quiz</h1>
        <p className="mt-3 mb-8 text-muted">
          {mod.quiz.length} questions. Take your time: there is no clock. You pass with 70%, and only your best score is kept.
        </p>
        <Quiz slug={slug} questions={mod.quiz} place={story[slug]?.place} ending={story[slug]?.leave} />
      </div>
    </PageTransition>
  );
}

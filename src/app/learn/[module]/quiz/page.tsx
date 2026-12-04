import { notFound } from "next/navigation";
import { Quiz } from "@/components/Quiz";
import { getModule, ready } from "@/content";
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
    <div className="max-w-2xl">
      <h1 className="mb-8 text-4xl sm:text-5xl">{mod.title} quiz</h1>
      <Quiz slug={slug} questions={mod.quiz} />
    </div>
  );
}

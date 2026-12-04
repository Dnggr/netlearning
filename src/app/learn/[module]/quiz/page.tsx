import { notFound } from "next/navigation";
import { Quiz } from "@/components/Quiz";
import { getModule, ready } from "@/content";

export const generateStaticParams = () => ready.map((m) => ({ module: m.slug }));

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

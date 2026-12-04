import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonCheck } from "@/components/LessonCheck";
import { LessonList } from "@/components/LessonList";
import { getModule, ready, summarise } from "@/content";
import { SITE } from "@/lib/site";
import type { Block } from "@/content/types";
import { Visual } from "@/visuals";

export const generateStaticParams = () =>
  ready.flatMap((m) => m.lessons.map((l) => ({ module: m.slug, lesson: l.slug })));

export async function generateMetadata({ params }: PageProps<"/learn/[module]/[lesson]">) {
  const { module: slug, lesson: lessonSlug } = await params;
  const mod = getModule(slug);
  const lesson = mod?.lessons.find((l) => l.slug === lessonSlug);
  if (!mod || !lesson) return {};
  return {
    title: `${lesson.title} (${mod.title})`,
    description: summarise(lesson.body),
    alternates: { canonical: `${SITE.url}/learn/${slug}/${lessonSlug}` },
  };
}

// **term** becomes bold.
const rich = (text: string) => text.split("**").map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));

function renderBlock(block: Block, i: number) {
  if (typeof block === "string") return <p key={i}>{rich(block)}</p>;
  if ("visual" in block) return <Visual key={i} name={block.visual} />;
  const tip = "tip" in block;
  return (
    <aside key={i} className={`reveal border-l-8 bg-surface px-5 py-4 ${tip ? "border-pair-green" : "border-pair-orange"}`}>
      <p className="font-bold">{tip ? "Tip" : "In real life"}</p>
      <p>{tip ? block.tip : block.real}</p>
    </aside>
  );
}

export default async function LessonPage({ params }: PageProps<"/learn/[module]/[lesson]">) {
  const { module: slug, lesson: lessonSlug } = await params;
  const mod = getModule(slug);
  const index = mod?.lessons.findIndex((l) => l.slug === lessonSlug) ?? -1;
  if (!mod || index < 0) notFound();
  const lesson = mod.lessons[index];
  const next = mod.lessons[index + 1];

  return (
    <div className="grid gap-10 md:grid-cols-[15rem_1fr]">
      <nav aria-label="Lessons in this module" className="text-base md:sticky md:top-6 md:self-start">
        <Link href={`/learn/${slug}`} className="mb-3 block font-display text-xl font-bold">
          {mod.title}
        </Link>
        <LessonList slug={slug} current={lessonSlug} />
      </nav>

      <article className="max-w-3xl min-w-0">
        <h1 className="rise mb-6 text-4xl sm:text-5xl">{lesson.title}</h1>
        <div className="space-y-5">{lesson.body.map(renderBlock)}</div>

        {lesson.tricks && (
          <section className="mt-10 rounded-xl border-2 border-ink bg-surface p-5 shadow-[5px_5px_0_var(--color-pair-green)]">
            <h2 className="mb-3 text-3xl">Tips and tricks</h2>
            <ul className="space-y-2">
              {lesson.tricks.map((trick) => (
                <li key={trick} className="flex gap-3">
                  <span className="led led-on mt-2 flex-none" aria-hidden />
                  <span>{rich(trick)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-12 border-t-2 border-ink pt-6">
          <h2 className="mb-4 text-3xl">Quick check</h2>
          <LessonCheck key={lessonSlug} id={`${slug}/${lessonSlug}`} question={lesson.check} />
        </section>

        <Link className="btn mt-8 whitespace-normal" href={next ? `/learn/${slug}/${next.slug}` : `/learn/${slug}/quiz`}>
          {next ? `Next lesson: ${next.title}` : "Take the module quiz"}
        </Link>
      </article>
    </div>
  );
}

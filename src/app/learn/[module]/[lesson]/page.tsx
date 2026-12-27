import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import { CodeBlock } from "@/components/CodeBlock";
import { LessonCheck } from "@/components/LessonCheck";
import { LessonList } from "@/components/LessonList";
import { LessonScene, PingSays } from "@/components/LessonScene";
import { PageTransition } from "@/components/PageTransition";
import { ReadAloud } from "@/components/ReadAloud";
import { ScrollAids } from "@/components/ScrollAids";
import { Term } from "@/components/Term";
import { easierThan, getModule, levelOf, minutes, numberOf, ready, summarise } from "@/content";
import { anchor, define } from "@/content/glossary";
import { story } from "@/content/story";
import { kindOf, labelOf, trackOf } from "@/content/tracks";
import type { Block, TrackId } from "@/content/types";
import { rich } from "@/lib/rich";
import { SITE } from "@/lib/site";
import { Visual } from "@/visuals";

export const generateStaticParams = () => ready.flatMap((m) => m.lessons.map((l) => ({ module: m.slug, lesson: l.slug })));

export async function generateMetadata({ params }: PageProps<"/learn/[module]/[lesson]">) {
  const { module: slug, lesson: lessonSlug } = await params;
  const mod = getModule(slug);
  const lesson = mod?.lessons.find((l) => l.slug === lessonSlug);
  if (!mod || !lesson) return {};
  return {
    title: `${lesson.title} (${mod.title})`,
    description: lesson.plain ?? summarise(lesson.body),
    alternates: { canonical: `${SITE.url}/learn/${slug}/${lessonSlug}` },
  };
}

type Draw = (text: string) => ReactNode;

// The kinds of aside: a tip, a story from the job, a warning, a surprising fact and something to do.
const asides = {
  tip: { label: "Tip", style: "border-pair-green", icon: "M10 2.5a5.5 5.5 0 0 0-3 10.1V15h6v-2.4a5.5 5.5 0 0 0-3-10.1ZM7.5 18h5" },
  real: { label: "In real life", style: "border-pair-orange", icon: "M2.5 7h15v10h-15zM7 7V3.5h6V7M2.5 11.5h15" },
  wow: { label: "Wow!", style: "border-pair-blue", icon: "M10 2l2.4 5.1 5.6.7-4.1 3.8 1.1 5.5L10 14.4l-5 2.7 1.1-5.5L2 7.8l5.6-.7L10 2Z" },
  away: { label: "Try it away from the screen", style: "border-pair-green", icon: "M3 13.5V17h3.5L16 7.5 12.5 4 3 13.5ZM10.5 6l3.5 3.5" },
  warn: { label: "Careful", style: "border-pair-brown", icon: "M10 2.5 1.5 17h17L10 2.5ZM10 8v4.5M10 15v.2" },
};

function Aside({ kind, children }: { kind: keyof typeof asides; children: ReactNode }) {
  const { label, style, icon } = asides[kind];
  return (
    <aside className={`reveal border-l-8 bg-surface px-5 py-4 ${style}`}>
      <p className={`flex items-center gap-2 font-bold ${kind === "warn" ? "text-warn" : ""}`}>
        <svg viewBox="0 0 20 20" className="h-5 w-5 flex-none" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d={icon} />
        </svg>
        {label}
      </p>
      <p>{children}</p>
    </aside>
  );
}

function renderBlock(block: Block, i: number, draw: Draw) {
  if (typeof block === "string") return <p key={i}>{draw(block)}</p>;
  if ("visual" in block) return <Visual key={i} name={block.visual} />;
  if ("code" in block) return <CodeBlock key={i} code={block.code} title={block.title} />;
  if ("rows" in block)
    return (
      <div key={i} className="reveal overflow-hidden rounded-lg border-2 border-ink bg-surface">
        <table className="w-full border-collapse text-left">
          {block.head && (
            <thead className="max-sm:sr-only">
              <tr className="bg-ink text-on-ink">
                {block.head.map((cell) => (
                  <th key={cell} scope="col" className="px-4 py-2 font-bold">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {block.rows.map(([name, means], row) => (
              // On a phone each row stacks: the name on top and its explanation underneath.
              <tr key={row} className="block border-t border-line px-4 py-3 align-top first:border-t-0 sm:table-row sm:p-0">
                <th scope="row" className="block pb-1 font-bold sm:table-cell sm:w-[36%] sm:px-4 sm:py-2.5 sm:font-normal">
                  {draw(name)}
                </th>
                <td className="block sm:table-cell sm:px-4 sm:py-2.5">{draw(means)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  if ("tip" in block)
    return (
      <Aside key={i} kind="tip">
        {draw(block.tip)}
      </Aside>
    );
  if ("warn" in block)
    return (
      <Aside key={i} kind="warn">
        {draw(block.warn)}
      </Aside>
    );
  if ("wow" in block)
    return (
      <Aside key={i} kind="wow">
        {draw(block.wow)}
      </Aside>
    );
  if ("away" in block)
    return (
      <Aside key={i} kind="away">
        {draw(block.away)}
      </Aside>
    );
  return (
    <Aside key={i} kind="real">
      {draw(block.real)}
    </Aside>
  );
}

// Turns lesson text into elements. The first time a lesson prints a key term that the
// glossary knows, the term becomes a button that explains itself. After that it is plain bold.
function drawer(track: TrackId): Draw {
  const explained = new Set<string>();
  return (text) =>
    rich(text, (name, key) => {
      const entry = define(name, track);
      if (!entry || explained.has(entry.term)) return undefined;
      explained.add(entry.term);
      return <Term key={key} word={name} title={entry.term} means={entry.means} href={`/glossary#${anchor(entry)}`} />;
    });
}

export default async function LessonPage({ params }: PageProps<"/learn/[module]/[lesson]">) {
  const { module: slug, lesson: lessonSlug } = await params;
  const mod = getModule(slug);
  const index = mod?.lessons.findIndex((l) => l.slug === lessonSlug) ?? -1;
  if (!mod || index < 0) notFound();
  const lesson = mod.lessons[index];
  const previous = mod.lessons[index - 1];
  const next = mod.lessons[index + 1];
  const track = trackOf(slug);
  const colour = `var(--color-pair-${track?.color ?? "orange"})`;
  const mission = story[slug];
  const tale = mission?.lessons[lessonSlug];
  const draw = drawer(track?.id ?? "network");
  // An Explorers lesson points on to the full version of its idea, and that one points back.
  const easier = easierThan(`${slug}/${lessonSlug}`);
  const [deeperModule, deeperSlug] = lesson.deeper?.split("/") ?? [];
  const deeper = getModule(deeperModule)?.lessons.find((l) => l.slug === deeperSlug);

  return (
    <PageTransition>
      <div style={{ "--track": colour } as CSSProperties}>
        <LessonScene slug={slug} lesson={lessonSlug} place={mission?.place}>
          <p className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-base text-muted">
            {track && (
              <>
                <Link href={`/courses#${track.id}`} className="inline-flex items-center gap-1.5 font-bold text-ink underline-offset-4 hover:underline">
                  <span className="h-3 w-3 rounded-full border-2 border-ink bg-(--track)" aria-hidden />
                  {track.name}
                </Link>
                <span aria-hidden>/</span>
              </>
            )}
            <Link href={`/learn/${slug}`} transitionTypes={["nav-back"]} className="underline underline-offset-4">
              {labelOf(slug, numberOf(slug))}: {mod.title}
            </Link>
          </p>
          <h1 className="text-4xl sm:text-5xl">{lesson.title}</h1>
          {tale && <PingSays>{tale[0]}</PingSays>}
          <ul className="mt-4 flex flex-wrap gap-2">
            <li className="chip">
              Lesson {index + 1} of {mod.lessons.length}
            </li>
            <li className="chip">About {minutes(lesson)} minutes</li>
            <li className="chip">{levelOf(slug)}</li>
          </ul>
        </LessonScene>
      </div>
      <div className="grid gap-6 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-10">
        <ScrollAids />

        {/* On a phone the list of lessons folds away, so the lesson itself starts at the top. */}
        <details className="rounded-lg border-2 border-ink bg-surface md:hidden">
          <summary className="cursor-pointer px-4 py-2 font-bold">
            {mod.title}: lesson {index + 1} of {mod.lessons.length}
          </summary>
          <nav aria-label={`Lessons in this ${kindOf(slug)}`} className="px-4 pb-3 pl-6 text-base">
            <LessonList slug={slug} current={lessonSlug} />
          </nav>
        </details>
        <nav aria-label={`Lessons in this ${kindOf(slug)}`} className="hidden max-h-[calc(100vh-6rem)] overflow-y-auto pl-2 text-base md:sticky md:top-20 md:block md:self-start">
          <Link href={`/learn/${slug}`} transitionTypes={["nav-back"]} className="mb-3 block font-display text-xl font-bold">
            {mod.title}
          </Link>
          <LessonList slug={slug} current={lessonSlug} />
        </nav>

        <article className="max-w-3xl min-w-0" style={{ "--track": colour } as CSSProperties}>
          {easier && (
            <p className="rise mb-6 text-base">
              New to this, or is it too hard?{" "}
              <Link href={easier.href} transitionTypes={["nav-back"]} className="font-bold underline underline-offset-4">
                Read the easy version first: {easier.title}
              </Link>
            </p>
          )}

          <ReadAloud />

          {lesson.plain && (
            <div data-read className="rise mb-8 rounded-xl border-2 border-ink bg-surface px-5 py-4 shadow-[5px_5px_0_var(--track)]" style={{ animationDelay: "160ms" }}>
              <p className="text-sm font-bold tracking-wide text-muted uppercase">In plain words</p>
              <p className="mt-1 text-xl">{lesson.plain}</p>
            </div>
          )}

          <div data-read className="lesson space-y-5">
            {lesson.body.map((block, i) => renderBlock(block, i, draw))}
          </div>

          {lesson.tricks && (
            <section data-read className="mt-10 rounded-xl border-2 border-ink bg-surface p-5 shadow-[5px_5px_0_var(--color-pair-green)]">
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
            <h2 className="mb-1 text-3xl">{mission ? "Ping needs your answer" : "Quick check"}</h2>
            <p className="mb-4 text-base text-muted">One question. Get it right and the {mission ? "lamp for this lesson comes on" : "lesson is marked as done"}.</p>
            <LessonCheck
              key={lessonSlug}
              id={`${slug}/${lessonSlug}`}
              question={lesson.check}
              place={mission?.place}
              ending={tale?.[1]}
              next={next ? { href: `/learn/${slug}/${next.slug}`, label: `Next: ${next.title}` } : { href: `/learn/${slug}/quiz`, label: `Take the ${kindOf(slug)} quiz` }}
            />
          </section>

          {deeper && (
            <p className="mt-8 border-l-8 border-pair-blue bg-surface px-5 py-4">
              Want to know more?{" "}
              <Link href={`/learn/${lesson.deeper}`} transitionTypes={["nav-forward"]} className="font-bold underline underline-offset-4">
                {deeper.title}
              </Link>{" "}
              goes deeper into this. It uses harder words, so take your time.
            </p>
          )}

          <nav aria-label="Previous and next lesson" className="mt-10 grid gap-4 sm:grid-cols-2">
            <Link className="card p-4" href={previous ? `/learn/${slug}/${previous.slug}` : `/learn/${slug}`} transitionTypes={["nav-back"]}>
              <span className="block text-sm font-bold text-muted">{previous ? "Previous lesson" : "Back to"}</span>
              <span className="block font-bold">{previous ? previous.title : `${mod.title}: all lessons`}</span>
            </Link>
            <Link className="card bg-ink p-4 text-on-ink sm:text-right" href={next ? `/learn/${slug}/${next.slug}` : `/learn/${slug}/quiz`} transitionTypes={["nav-forward"]}>
              <span className="block text-sm font-bold opacity-80">{next ? "Next lesson" : "You have finished the lessons"}</span>
              <span className="block font-bold">{next ? next.title : `Take the ${kindOf(slug)} quiz`}</span>
            </Link>
          </nav>
        </article>
      </div>
    </PageTransition>
  );
}

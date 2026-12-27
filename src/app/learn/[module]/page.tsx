import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { LessonList } from "@/components/LessonList";
import { LessonScene, PingSays } from "@/components/LessonScene";
import { ModuleStart } from "@/components/ModuleStart";
import { PageTransition } from "@/components/PageTransition";
import { getModule, outline, ready } from "@/content";
import { story } from "@/content/story";
import { needs, trackOf } from "@/content/tracks";
import { rich } from "@/lib/rich";
import { SITE } from "@/lib/site";
import { duration } from "@/lib/time";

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
  const info = outline.find((m) => m.slug === slug);
  if (!mod || !info) notFound();
  const track = trackOf(slug);
  const mission = story[slug];
  // The module that follows this one in its subject. That is not always the next number.
  const order = track?.groups.flatMap((group) => group.modules) ?? [];
  const after = outline.find((m) => m.slug === order[order.indexOf(slug) + 1]);

  return (
    <PageTransition>
      <div style={{ "--track": `var(--color-pair-${track?.color ?? "orange"})` } as CSSProperties}>
        <LessonScene slug={slug} place={mission?.place}>
          <p className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-base text-muted">
            {track && (
              <>
                <Link href={`/courses#${track.id}`} transitionTypes={["nav-back"]} className="inline-flex items-center gap-1.5 font-bold text-ink underline-offset-4 hover:underline">
                  <span className="h-3 w-3 rounded-full border-2 border-ink bg-(--track)" aria-hidden />
                  {track.name}
                </Link>
                <span aria-hidden>/</span>
              </>
            )}
            {info.label}
          </p>
          <h1 className="text-4xl sm:text-5xl">{mod.title}</h1>
          <p className="mt-4 text-xl">{mod.summary}</p>
          {mission && (
            <PingSays>
              {mission.arrive} <span className="text-muted">(You are at {mission.where}.)</span>
            </PingSays>
          )}
          <ul className="mt-5 flex flex-wrap gap-2">
            <li className="chip">{info.level}</li>
            <li className="chip">{info.lessons.length} lessons</li>
            <li className="chip">About {duration(info.minutes)}</li>
            <li className="chip">{info.questions} quiz questions</li>
          </ul>
          <div className="mt-6">
            <ModuleStart slug={slug} />
          </div>
        </LessonScene>
        <div className="grid items-start gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_1fr]">
          <div className="rounded-xl border-2 border-ink bg-surface px-5 py-4 shadow-[5px_5px_0_var(--track)] lg:col-start-2">
            <h2 className="font-sans text-base font-bold tracking-normal">What you need first</h2>
            <p className="mt-1">{needs(slug)}</p>
          </div>

          <section className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
            <h2 className="mb-4 text-3xl">Lessons</h2>
            <LessonList slug={slug} times />
            {after && track && (
              <Link className="card mt-10 block p-4" href={`/learn/${after.slug}`} transitionTypes={["nav-forward"]}>
                <span className="block text-sm font-bold text-muted">Next in {track.name}</span>
                <span className="block font-bold">
                  {after.label}: {after.title}
                </span>
              </Link>
            )}
          </section>

          <section className="rounded-xl border-2 border-ink bg-surface p-5 shadow-[5px_5px_0_var(--color-pair-green)] lg:col-start-2">
            <h2 className="mb-3 text-2xl">Tips worth keeping</h2>
            <ul className="space-y-2">
              {mod.tips.map((tip) => (
                <li key={tip} className="flex gap-3">
                  <span className="led led-on mt-2 flex-none" aria-hidden />
                  <span className="min-w-0">{rich(tip)}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </PageTransition>
  );
}

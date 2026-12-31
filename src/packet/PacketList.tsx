"use client";
import Link from "next/link";
import { useState } from "react";
import { useProgress } from "@/lib/progress";
import { levels, topics, type Job, type Topic } from "./types";

type Card = Pick<Job, "slug" | "title" | "topic" | "level" | "minutes"> & { goal: string };

export function PacketList({ jobs }: { jobs: Card[] }) {
  const { done } = useProgress();
  const [topic, setTopic] = useState<Topic | "">("");
  const [level, setLevel] = useState(0);
  const has = (slug: string) => done.includes(`packet/${slug}`);
  const count = jobs.filter((j) => has(j.slug)).length;
  const shown = jobs.filter((j) => (!topic || j.topic === topic) && (!level || j.level === level));
  const groups = topics.map((t) => ({ ...t, jobs: shown.filter((j) => j.topic === t.id) })).filter((g) => g.jobs.length);
  const next = jobs.find((j) => !has(j.slug));
  const pick = (on: boolean) => `cursor-pointer rounded-full border-2 border-ink px-3 py-1 text-base font-bold ${on ? "bg-ink text-on-ink" : "bg-surface hover:bg-panel"}`;

  return (
    <div className="space-y-8">
      <header className="max-w-3xl">
        <h1 className="text-4xl sm:text-5xl">Packet Tracer activities</h1>
        <p className="mt-3 text-xl">
          {jobs.length} jobs from real workplaces. Build each one in Cisco Packet Tracer, then upload your <code className="code">.pkt</code> file. You see what is wrong, how to fix it, and what else breaks because of it.
        </p>
        <p className="mt-2 text-muted">Your file is read in this browser and never sent anywhere.</p>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          {next && (
            <Link href={`/packet-tracer/${next.slug}`} className="btn whitespace-normal" transitionTypes={["nav-forward"]}>
              {count ? "Go on: " : "Start: "}
              {next.title}
            </Link>
          )}
          <p className="font-bold">
            {count} of {jobs.length} done
          </p>
        </div>
      </header>

      <div className="space-y-3">
        <div role="group" aria-label="Topic" className="flex flex-wrap gap-2">
          <button className={pick(!topic)} aria-pressed={!topic} onClick={() => setTopic("")}>
            All topics
          </button>
          {topics.map((t) => (
            <button key={t.id} className={pick(topic === t.id)} aria-pressed={topic === t.id} onClick={() => setTopic(t.id)}>
              {t.name}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Level" className="flex flex-wrap gap-2">
          {[0, 1, 2, 3].map((l) => (
            <button key={l} className={pick(level === l)} aria-pressed={level === l} onClick={() => setLevel(l)}>
              {l ? levels[l as 1 | 2 | 3] : "All levels"}
            </button>
          ))}
        </div>
        <p role="status" className="text-base text-muted">
          {shown.length} shown
        </p>
      </div>

      {groups.map((g) => (
        <section key={g.id}>
          <h2 className="text-3xl">{g.name}</h2>
          <p className="text-muted">{g.about}</p>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {g.jobs.map((j) => (
              <li key={j.slug} className="flex">
                <Link href={`/packet-tracer/${j.slug}`} transitionTypes={["nav-forward"]} className="card card-lift flex w-full flex-col p-4">
                  <span className="flex items-start justify-between gap-3">
                    <span className="font-display text-lg leading-tight font-bold">{j.title}</span>
                    <span className={`led mt-1 flex-none ${has(j.slug) ? "led-on" : ""}`} aria-hidden />
                  </span>
                  <span className="mt-2 text-base text-muted">{j.goal.replace(/`/g, "")}</span>
                  <span className="mt-auto pt-3 text-base font-bold">
                    {has(j.slug) ? "Done" : `${levels[j.level]}, ${j.minutes} minutes`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

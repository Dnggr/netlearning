"use client";
import Link from "next/link";
import { useId, useLayoutEffect, useState, useSyncExternalStore } from "react";
import { tracks } from "@/content/tracks";
import type { TrackId } from "@/content/types";

export type GlossaryEntry = { id: string; term: string; means: string; track: TrackId };

// Words that start with a digit or a symbol, such as 802.1Q, share one heading.
const letterOf = (term: string) => (/^[a-z]/i.test(term) ? term[0].toUpperCase() : "0-9");

// The part of the address after the #. A lesson links to one word as /glossary#network-packet.
function watchHash(changed: () => void) {
  window.addEventListener("hashchange", changed);
  window.addEventListener("popstate", changed);
  // A page that was kept in the background hears nothing while it is hidden, so look once on the way back in.
  queueMicrotask(changed);
  return () => {
    window.removeEventListener("hashchange", changed);
    window.removeEventListener("popstate", changed);
  };
}
const readHash = () => window.location.hash.slice(1);

export function GlossaryList({ entries }: { entries: GlossaryEntry[] }) {
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState<TrackId | "all">("all");
  const id = useId();
  const linked = useSyncExternalStore(watchHash, readHash, () => "");

  // This page is kept when you leave it. Clear the filter on the way out, so that a link
  // to one word always finds that word on the page.
  useLayoutEffect(
    () => () => {
      setQuery("");
      setSubject("all");
    },
    [],
  );

  const asked = query.trim().toLowerCase();
  const shown = entries.filter((entry) => (subject === "all" || entry.track === subject) && (!asked || entry.term.toLowerCase().includes(asked) || entry.means.toLowerCase().includes(asked)));
  const letters = [...new Set(shown.map((entry) => letterOf(entry.term)))];

  return (
    <div className="max-w-3xl">
      <div className="rounded-xl border-2 border-ink bg-surface p-4">
        <label className="block font-bold" htmlFor={id}>
          Find a word
        </label>
        <input
          id={id}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="packet, sudo, phishing..."
          autoComplete="off"
          className="mt-2 w-full rounded-lg border-2 border-ink bg-panel px-4 py-2.5"
        />
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Show words from">
          <button type="button" aria-pressed={subject === "all"} onClick={() => setSubject("all")} className={`chip cursor-pointer ${subject === "all" ? "bg-ink text-on-ink" : ""}`}>
            All subjects
          </button>
          {tracks.map((track) => (
            <button key={track.id} type="button" aria-pressed={subject === track.id} onClick={() => setSubject(track.id)} className={`chip cursor-pointer ${subject === track.id ? "bg-ink text-on-ink" : ""}`}>
              <span className="h-2.5 w-2.5 rounded-full border border-current" style={{ background: `var(--color-pair-${track.color})` }} aria-hidden />
              {track.name}
            </button>
          ))}
        </div>
        <p className="mt-3 text-base text-muted" role="status">
          {shown.length === entries.length ? `${entries.length} words` : `${shown.length} of ${entries.length} words`}
        </p>
      </div>

      {letters.length > 1 && (
        <nav aria-label="Jump to a letter" className="mt-5 flex flex-wrap gap-1.5">
          {letters.map((letter) => (
            <a key={letter} href={`#letter-${letter.toLowerCase()}`} className="grid h-10 min-w-10 place-items-center rounded-lg border-2 border-ink bg-surface px-2 font-mono font-bold hover:bg-ink hover:text-on-ink">
              {letter}
            </a>
          ))}
        </nav>
      )}

      {shown.length === 0 && (
        <p className="mt-8">
          No word matches that. The{" "}
          <Link href="/search" className="font-bold underline underline-offset-4">
            search page
          </Link>{" "}
          looks through every lesson as well.
        </p>
      )}

      {letters.map((letter) => (
        <section key={letter} className="mt-8">
          <h2 id={`letter-${letter.toLowerCase()}`} className="scroll-mt-24 border-b-2 border-ink pb-1 font-mono text-3xl">
            {letter}
          </h2>
          <dl>
            {shown
              .filter((entry) => letterOf(entry.term) === letter)
              .map((entry) => {
                const track = tracks.find((t) => t.id === entry.track);
                return (
                  <div key={entry.id} id={entry.id} className={`glossary-entry scroll-mt-24 border-b border-line px-3 py-4 ${linked === entry.id ? "glossary-linked" : ""}`}>
                    <dt className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-display text-2xl leading-tight font-bold">{entry.term}</span>
                      {track && (
                        <span className="inline-flex items-center gap-1.5 text-sm text-muted">
                          <span className="h-2.5 w-2.5 rounded-full border border-ink" style={{ background: `var(--color-pair-${track.color})` }} aria-hidden />
                          {track.name}
                        </span>
                      )}
                    </dt>
                    <dd className="mt-1">{entry.means}</dd>
                  </div>
                );
              })}
          </dl>
        </section>
      ))}
    </div>
  );
}

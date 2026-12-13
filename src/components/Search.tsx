"use client";
import Link from "next/link";
import { useId, useState } from "react";

export type SearchRecord = { slug: string; title: string; module: string; text: string };
export type SearchWord = { term: string; means: string; href: string };
type Hit = SearchRecord & { score: number; snippet: string };

// A hit needs every word of the query somewhere. Words in the title count for
// much more than words in the body, so the lesson about a thing beats the
// lessons that merely mention it.
function find(index: SearchRecord[], query: string): Hit[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const hits: Hit[] = [];
  for (const lesson of index) {
    const title = lesson.title.toLowerCase();
    const group = lesson.module.toLowerCase();
    const text = lesson.text.toLowerCase();
    let score = 0;
    for (const term of terms) {
      const inText = text.split(term).length - 1;
      if (!inText && !title.includes(term) && !group.includes(term)) {
        score = 0;
        break;
      }
      score += (title.includes(term) ? 20 : 0) + (group.includes(term) ? 5 : 0) + Math.min(inText, 6);
    }
    if (score > 0) hits.push({ ...lesson, score, snippet: snippetFor(lesson.text, terms[0]) });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, 25);
}

function snippetFor(text: string, term: string) {
  const at = text.toLowerCase().indexOf(term);
  if (at < 0) return text.slice(0, 160) + "...";
  const from = Math.max(0, at - 70);
  return (from ? "..." : "") + text.slice(from, from + 180).trim() + "...";
}

function Highlight({ text, terms }: { text: string; terms: string[] }) {
  const pattern = terms.filter(Boolean).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  if (!pattern) return <>{text}</>;
  return (
    <>
      {text.split(new RegExp(`(${pattern})`, "gi")).map((part, i) =>
        new RegExp(`^(${pattern})$`, "i").test(part) ? (
          <mark key={i} className="bg-pair-orange/35 text-ink">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

// index: every lesson as searchable text. words: the glossary, so that a search for a
// single term can answer with its meaning before listing the lessons.
export function Search({ index, words }: { index: SearchRecord[]; words: SearchWord[] }) {
  const [query, setQuery] = useState("");
  const id = useId();
  const asked = query.trim().toLowerCase();
  const terms = asked.split(/\s+/).filter(Boolean);
  const hits = find(index, query);
  const meanings = asked.length < 2 ? [] : words.filter((word) => word.term.toLowerCase() === asked || (asked.length > 2 && word.term.toLowerCase().startsWith(asked))).slice(0, 3);

  return (
    <div className="max-w-2xl">
      <label className="block text-xl font-bold" htmlFor={id}>
        What are you looking for?
      </label>
      <input
        id={id}
        type="search"
        autoFocus
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="ARP, subnet mask, chmod, phishing..."
        className="mt-2 w-full rounded-lg border-2 border-ink bg-surface px-4 py-3 text-xl"
      />

      {!query && (
        <div className="mt-6">
          <p className="text-muted">Try one of these.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {["ARP", "subnet mask", "default gateway", "DHCP", "chmod", "sudo", "phishing", "firewall", "ransomware"].map((s) => (
              <button key={s} className="btn btn-quiet font-mono text-base" onClick={() => setQuery(s)}>
                {s}
              </button>
            ))}
          </div>
          <p className="mt-6">
            Looking for what a word means?{" "}
            <Link className="font-bold underline underline-offset-4" href="/glossary">
              Open the glossary
            </Link>
          </p>
        </div>
      )}

      {meanings.length > 0 && (
        <ul className="mt-5 space-y-3">
          {meanings.map((word) => (
            <li key={word.href} className="pop border-l-8 border-pair-orange bg-surface px-5 py-4">
              <p className="text-sm font-bold tracking-wide text-muted uppercase">What it means</p>
              <p className="mt-1">
                <strong>{word.term}.</strong> {word.means}{" "}
                <Link className="font-bold whitespace-nowrap underline underline-offset-4" href={word.href}>
                  Glossary
                </Link>
              </p>
            </li>
          ))}
        </ul>
      )}

      {query && (
        <p className="mt-5 text-muted" role="status">
          {hits.length === 0 ? "No lesson found. Try a shorter or more common word." : `${hits.length} lesson${hits.length === 1 ? "" : "s"}`}
        </p>
      )}

      <ul className="mt-3 space-y-3">
        {hits.map((hit) => (
          <li key={hit.slug}>
            <Link href={`/learn/${hit.slug}`} className="card block p-4">
              <p className="text-base text-muted">{hit.module}</p>
              <p className="text-xl font-bold">
                <Highlight text={hit.title} terms={terms} />
              </p>
              <p className="mt-1 text-base">
                <Highlight text={hit.snippet} terms={terms} />
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

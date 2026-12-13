"use client";
import { useId, useState } from "react";
import { judge, passphrase } from "@/lib/password";

const examples = ["password", "Summer2026!", "Tr0ub4dor&3", "kX9#mQ2$vL7!pR4z", "maple-rocket-violin-thursday-copper"];
const BAR = ["bg-pair-brown", "bg-pair-brown", "bg-pair-orange", "bg-pair-green", "bg-pair-green"];

// Type a password and see roughly how long it would survive, and why.
export function PasswordLab() {
  const [text, setText] = useState("Summer2026!");
  const id = useId();
  const verdict = judge(text);

  return (
    <div>
      <label htmlFor={id} className="font-bold">
        Try a password
      </label>
      <p className="text-base text-muted">Use made-up ones, never a real password of yours. Nothing you type leaves this page, but it is a good habit everywhere.</p>
      <input
        id={id}
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, 64))}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        className="mt-2 w-full rounded-lg border-2 border-ink bg-surface px-3 py-2 font-mono text-lg"
      />
      <div className="mt-2 flex flex-wrap gap-2">
        {examples.map((example) => (
          <button key={example} onClick={() => setText(example)} className="cursor-pointer rounded-md border-2 border-line bg-surface px-2 py-1 font-mono text-sm transition-transform hover:-translate-y-0.5 hover:border-ink">
            {example}
          </button>
        ))}
        <button onClick={() => setText(passphrase())} className="cursor-pointer rounded-md border-2 border-ink bg-ink px-2 py-1 text-sm font-bold text-on-ink transition-transform hover:-translate-y-0.5">
          Random five words
        </button>
      </div>

      <div role="status" className="mt-4">
        {text ? (
          <>
            <div className="flex gap-1.5" aria-hidden>
              {[0, 1, 2, 3, 4].map((step) => (
                <span key={step} className={`h-3 flex-1 rounded-full border-2 border-ink transition-colors ${step <= verdict.level ? BAR[verdict.level] : "bg-surface"}`} />
              ))}
            </div>
            <p key={verdict.label} className="pop mt-2 font-display text-3xl font-bold">
              {verdict.label}
            </p>
            <p className="mt-1">{verdict.why}</p>
            {verdict.caveat && (
              <p className="mt-2 border-l-8 border-pair-brown bg-panel px-4 py-2">
                <strong>Careful.</strong> {verdict.caveat}
              </p>
            )}
            <dl className="mt-3 grid gap-2 sm:grid-cols-2">
              <div className="rounded-lg border-2 border-ink bg-panel px-4 py-3">
                <dt className="text-base text-muted">If the site stored it badly</dt>
                <dd className="font-display text-xl font-bold">{verdict.fast}</dd>
              </div>
              <div className="rounded-lg border-2 border-ink bg-panel px-4 py-3">
                <dt className="text-base text-muted">If the site stored it well</dt>
                <dd className="font-display text-xl font-bold">{verdict.slow}</dd>
              </div>
            </dl>
            <ul className="mt-3 grid gap-1">
              {verdict.notes.map((note) => (
                <li key={note.text} className="flex items-start gap-2 text-base">
                  <span aria-hidden className={`mt-1 flex h-5 w-5 flex-none items-center justify-center rounded-full text-xs font-bold ${note.good ? "bg-pair-green text-on-green" : "bg-pair-brown text-on-brown"}`}>
                    {note.good ? "✓" : "!"}
                  </span>
                  <span>
                    <span className="sr-only">{note.good ? "Good: " : "Problem: "}</span>
                    {note.text}
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-muted">Type something, or pick an example.</p>
        )}
      </div>
      <p className="mt-4 text-base text-muted">
        How to read this: the times assume a thief has stolen a site&apos;s password database and is guessing on their own hardware, 10 billion tries a second against a badly protected one and 10 thousand a second against a well protected one. You cannot know how a site stores yours, so plan for the bad case. These are rough estimates for learning, not a guarantee.
      </p>
    </div>
  );
}

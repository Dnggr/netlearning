"use client";
import { useId, useState } from "react";
import { Burst } from "./Burst";

// The certificate itself, with a box for the name and a button to print it. The name is only
// drawn on the page: it is not saved and not sent anywhere.
export function PrintCertificate({ did, title, children }: { did: string; title: string; children: React.ReactNode }) {
  const [name, setName] = useState("");
  const id = useId();
  return (
    <div>
      <div className="mb-6 max-w-md print:hidden">
        <label htmlFor={id} className="font-bold">
          What name should it say?
        </label>
        <p className="text-base text-muted">A first name or a nickname is best. It stays on this page. We do not save it or send it.</p>
        <input id={id} value={name} maxLength={40} onChange={(e) => setName(e.target.value)} autoComplete="off" className="mt-2 w-full rounded-lg border-2 border-ink bg-surface px-3 py-2" />
      </div>
      <div className="certificate max-w-3xl overflow-clip rounded-xl border-4 border-ink bg-surface p-8 text-center sm:p-12">
        <div className="cable rounded-full" aria-hidden />
        <p className="mt-8 font-bold tracking-wide text-muted uppercase">This is to say that</p>
        <p className="relative mt-3 min-h-[1.2em] font-display text-5xl font-bold wrap-anywhere">
          {name || "Your name"}
          <span className="print:hidden">
            <Burst />
          </span>
        </p>
        <p className="mx-auto mt-5 max-w-[44ch] text-xl">{did}</p>
        <p className="mt-3 font-display text-4xl font-bold">{title}</p>
        <p className="mx-auto mt-5 max-w-[52ch]">{children}</p>
        <p className="mt-8 font-display text-2xl font-bold">NetLearning</p>
        <div className="cable mt-6 rounded-full" aria-hidden />
      </div>
      <button className="btn mt-6 print:hidden" onClick={() => window.print()}>
        Print it
      </button>
    </div>
  );
}

"use client";
import { useState } from "react";

// A block of text to copy and fill in.
export function Template({ title, text }: { title: string; text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-bold">{title}</p>
        <button
          className="btn btn-quiet text-base"
          onClick={async () => {
            await navigator.clipboard.writeText(text);
            setCopied(true);
          }}
        >
          {copied ? "Copied" : "Copy the template"}
        </button>
      </div>
      <pre className="mt-3 max-h-96 overflow-auto rounded-lg border-2 border-ink bg-panel p-3 font-mono text-sm whitespace-pre-wrap">{text}</pre>
    </div>
  );
}

"use client";
import { useRef, useState } from "react";

// A block of text to copy and fill in.
export function Template({ title, text }: { title: string; text: string }) {
  const [note, setNote] = useState("");
  const block = useRef<HTMLPreElement>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setNote("Copied");
    } catch {
      // Some browsers refuse a page the clipboard. Select the text instead, so that copying it by hand is one step.
      if (block.current) window.getSelection()?.selectAllChildren(block.current);
      setNote("Selected. Now copy it");
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-bold">{title}</p>
        <button className="btn btn-quiet text-base" onClick={copy}>
          <span role="status">{note || "Copy the template"}</span>
        </button>
      </div>
      <pre ref={block} tabIndex={0} role="region" aria-label={title} className="mt-3 max-h-96 overflow-auto rounded-lg border-2 border-ink bg-panel p-3 font-mono text-sm whitespace-pre-wrap">
        {text}
      </pre>
    </div>
  );
}

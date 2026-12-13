"use client";
import { useState } from "react";

// What a terminal or a file would show. Lines that begin with "$ " are commands a person
// types, and they are the only part that Copy takes.
export function CodeBlock({ code, title }: { code: string; title?: string }) {
  const [note, setNote] = useState("");
  const lines = code.split("\n");
  const commands = lines.filter((line) => line.startsWith("$ ")).map((line) => line.slice(2));
  const copyable = commands.length > 0 || lines.length > 1;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(commands.length ? commands.join("\n") : code);
      setNote("Copied");
    } catch {
      setNote("Select the text to copy it");
    }
    setTimeout(() => setNote(""), 2200);
  };

  return (
    <figure className="reveal overflow-hidden rounded-lg border-2 border-ink bg-[#0b1220] text-white shadow-[4px_4px_0_var(--color-ink)]">
      <figcaption className="flex min-h-10 items-center gap-2 border-b border-[#2a3a55] bg-[#16203a] px-3 py-1 font-mono text-sm text-[#a9b6c9]">
        <span className="flex gap-1.5" aria-hidden>
          <i className="h-2.5 w-2.5 rounded-full bg-[#e8731a]" />
          <i className="h-2.5 w-2.5 rounded-full bg-[#2e9b57]" />
          <i className="h-2.5 w-2.5 rounded-full bg-[#2563c9]" />
        </span>
        <span className="min-w-0 flex-1 truncate">{title ?? (commands.length ? "Terminal" : "Example")}</span>
        {copyable && (
          <button onClick={copy} className="cursor-pointer rounded border border-[#3a4c6b] px-2 py-0.5 font-bold text-white transition-colors hover:border-white">
            <span role="status">{note || (commands.length ? (commands.length > 1 ? "Copy the commands" : "Copy the command") : "Copy")}</span>
          </button>
        )}
      </figcaption>
      <pre tabIndex={0} role="region" aria-label={title ?? (commands.length ? "Terminal" : "Example")} className="overflow-x-auto px-4 py-3 font-mono text-[0.9rem] leading-relaxed">
        <code>
          {lines.map((line, i) => (
            <span key={i} className="block min-h-[1.6em] whitespace-pre">
              {line.startsWith("$ ") ? (
                <>
                  <span className="text-[#7ee0a1] select-none">$ </span>
                  <span className="font-bold text-[#f0a35e]">{line.slice(2)}</span>
                </>
              ) : line.startsWith("#") ? (
                <span className="text-[#a9b6c9]">{line}</span>
              ) : (
                line
              )}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}

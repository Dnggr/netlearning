"use client";
import { useEffect, useRef, useState } from "react";
import { Burst } from "@/components/Burst";
import { QuestionCard } from "@/components/QuestionCard";
import type { Question } from "@/content/types";
import type { IosStep } from "./IosSim";

// A command that only shows something. `out` is what the device prints.
export type Show = { accept: RegExp; out: string[] };
export type ConsoleProps = {
  start: string; // the first prompt
  brief?: string; // the ticket, shown above the screen
  shows: Show[];
  // The commands that repair the fault, in order. Nothing tells the learner what they are.
  fix?: IosStep[];
  after?: Show[]; // what the show commands print once the fault is repaired
  hints?: string[];
  suggestions?: string[];
  done?: string;
  diagnosis?: Question;
};

// A free command line with a fault to find: look around with show commands, then type the fix.
export function Console({ start, brief, shows, fix = [], after = [], hints = [], suggestions = [], done, diagnosis }: ConsoleProps) {
  const [step, setStep] = useState(0);
  const [lines, setLines] = useState<{ text: string; kind: "in" | "out" | "bad" }[]>([]);
  const [input, setInput] = useState("");
  const [hint, setHint] = useState(0);
  const screen = useRef<HTMLDivElement>(null);
  const fixed = fix.length > 0 && step === fix.length;
  const prompt = step === 0 ? start : fix[step - 1].prompt;

  useEffect(() => {
    screen.current!.scrollTop = screen.current!.scrollHeight;
  }, [lines]);

  const submit = (raw: string) => {
    const typed = raw.trim().replace(/\s+/g, " ");
    if (!typed) return;
    const lower = typed.toLowerCase().replace(/^do /, "");
    const echo = { text: `${prompt}${typed}`, kind: "in" as const };
    const print = (out: string[]) => setLines([...lines, echo, ...out.map((text) => ({ text, kind: "out" as const }))]);
    // Cisco commands ignore case; Linux options such as -I do not, so try the text as typed as well.
    const ok = (accept: RegExp) => accept.test(lower) || accept.test(typed);
    const show = [...(fixed ? after : []), ...shows].find((s) => ok(s.accept));
    setInput("");
    if (show) return print(show.out);
    if (!fixed && fix[step] && ok(fix[step].accept)) {
      setStep(step + 1);
      return print(fix[step].output ?? []);
    }
    setLines([...lines, echo, { text: !start.includes("$") ? "% That command does not help here, or it belongs in a different mode." : `${typed.split(" ")[0]}: command not found, or not part of this exercise.`, kind: "bad" }]);
  };

  return (
    <div>
      {brief && (
        <p className="border-l-8 border-pair-orange bg-panel px-4 py-3">
          <strong>Ticket:</strong> {brief}
        </p>
      )}
      <div ref={screen} role="log" aria-label="Command line" className="mt-3 h-72 overflow-auto rounded-t-lg border-2 border-b-0 border-ink bg-[#0b1220] p-3 font-mono text-sm whitespace-pre text-white">
        {lines.length === 0 && <p className="whitespace-normal text-[#c3cfdb]">{fix.length ? "Look around with show commands first. When you know the cause, type the commands that repair it." : "Type a command, or select one below."}</p>}
        {lines.map((line, i) => (
          <p key={i} className={line.kind === "in" ? "text-[#f0a35e]" : line.kind === "bad" ? "text-[#ff9b9b]" : ""}>
            {line.text || " "}
          </p>
        ))}
      </div>
      <form
        className="flex rounded-b-lg border-2 border-ink bg-surface"
        onSubmit={(e) => {
          e.preventDefault();
          submit(input);
        }}
      >
        <label className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 px-3 pt-1 font-mono text-sm sm:pt-0 sm:text-base">
          <span aria-hidden className="flex-none whitespace-nowrap">
            {prompt}
          </span>
          <span className="sr-only">Command</span>
          <input value={input} onChange={(e) => setInput(e.target.value)} autoCapitalize="off" autoCorrect="off" spellCheck={false} className="min-w-32 flex-1 py-2 outline-none" />
        </label>
        <button className="btn btn-flat rounded-none rounded-br-md">Enter</button>
      </form>

      {suggestions.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button key={s} className="cursor-pointer rounded-md border-2 border-line bg-surface px-3 py-2 font-mono text-sm transition-transform hover:-translate-y-0.5 hover:border-ink" onClick={() => submit(s)}>
              {s}
            </button>
          ))}
        </div>
      )}

      <div role="status" className="mt-3">
        {fixed && (
          <p className="pop relative w-fit font-bold">
            <span className="led led-on mr-2" aria-hidden />
            {done}
            <Burst />
          </p>
        )}
        {!fixed && hints.slice(0, hint).map((text, i) => (
          <p key={i} className="pop mt-1 border-l-8 border-pair-green bg-panel px-4 py-2 text-base">
            <strong>Hint {i + 1}:</strong> {text}
          </p>
        ))}
        {!fixed && hint < hints.length && (
          <button className="btn btn-quiet mt-2 text-base" onClick={() => setHint(hint + 1)}>
            {hint === 0 ? "I am stuck, give me a hint" : "Another hint"}
          </button>
        )}
      </div>
      {diagnosis && (
        <div className="mt-5 border-t-2 border-ink pt-4">
          <QuestionCard question={diagnosis} />
        </div>
      )}
    </div>
  );
}

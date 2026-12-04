"use client";
import { useEffect, useRef, useState } from "react";
import { Burst } from "@/components/Burst";

// One command the learner has to type. `accept` is tested against the lower-cased input,
// so it can allow the usual abbreviations. `prompt` is the prompt after the command succeeds.
export type IosStep = { goal: string; accept: RegExp; show: string; prompt: string; output?: string[] };

// A guided command line in the style of Cisco IOS: one goal at a time.
export function IosSim({ start, steps, done }: { start: string; steps: IosStep[]; done: string }) {
  const [index, setIndex] = useState(0);
  const [lines, setLines] = useState<{ text: string; kind: "in" | "out" | "bad" }[]>([]);
  const [input, setInput] = useState("");
  const [misses, setMisses] = useState(0);
  const screen = useRef<HTMLDivElement>(null);
  const prompt = index === 0 ? start : steps[index - 1].prompt;
  const step = steps[index];

  useEffect(() => {
    screen.current!.scrollTop = screen.current!.scrollHeight;
  }, [lines]);

  const submit = () => {
    const typed = input.trim().replace(/\s+/g, " ");
    if (!typed || !step) return;
    const echo = { text: `${prompt}${typed}`, kind: "in" as const };
    if (step.accept.test(typed.toLowerCase())) {
      setLines([...lines, echo, ...(step.output ?? []).map((text) => ({ text, kind: "out" as const }))]);
      setIndex(index + 1);
      setMisses(0);
    } else {
      setLines([...lines, echo, { text: "% Invalid input. That is not the command this step needs.", kind: "bad" }]);
      setMisses(misses + 1);
    }
    setInput("");
  };

  return (
    <div>
      <div role="status" className="min-h-[5.5em]">
        {step ? (
          <>
            <p className="text-base text-muted">
              Step {index + 1} of {steps.length}
            </p>
            <p key={index} className="pop text-xl font-bold">
              {step.goal}
            </p>
            {misses >= 2 && (
              <p className="text-base">
                Hint: it starts with <code className="font-mono font-bold">{step.show.split(" ")[0]}</code>
              </p>
            )}
          </>
        ) : (
          <p className="pop relative w-fit text-xl font-bold">
            <span className="led led-on mr-2" aria-hidden />
            {done}
            <Burst />
          </p>
        )}
      </div>

      <div ref={screen} role="log" aria-label="Command line" className="mt-2 h-64 overflow-y-auto rounded-t-lg border-2 border-b-0 border-ink bg-[#0b1220] p-3 font-mono text-sm whitespace-pre text-white">
        {lines.length === 0 && <p className="whitespace-normal text-[#c3cfdb]">Type the command for each step and press Enter. Abbreviations such as conf t work.</p>}
        {lines.map((line, i) => (
          <p key={i} className={line.kind === "in" ? "text-[#f0a35e]" : line.kind === "bad" ? "text-[#ff9b9b]" : ""}>
            {line.text}
          </p>
        ))}
      </div>
      <form
        className="flex rounded-b-lg border-2 border-ink bg-surface"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <label className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 px-3 pt-1 font-mono text-sm sm:pt-0 sm:text-base">
          <span aria-hidden className="flex-none whitespace-nowrap">
            {prompt}
          </span>
          <span className="sr-only">Command</span>
          <input value={input} onChange={(e) => setInput(e.target.value)} disabled={!step} autoCapitalize="off" autoCorrect="off" spellCheck={false} className="min-w-32 flex-1 py-2 outline-none" />
        </label>
        <button className="btn btn-flat rounded-none rounded-br-md" disabled={!step}>
          Enter
        </button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2">
        {step && (
          <button className="btn btn-quiet text-base" onClick={() => setInput(step.show)}>
            Show me the command
          </button>
        )}
        {index > 0 && (
          <button
            className="btn btn-quiet text-base"
            onClick={() => {
              setIndex(0);
              setLines([]);
              setMisses(0);
            }}
          >
            Start again
          </button>
        )}
      </div>
    </div>
  );
}

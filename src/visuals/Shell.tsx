"use client";
import { useEffect, useRef, useState } from "react";
import { Burst } from "@/components/Burst";
import { rich } from "@/lib/rich";
import { complete, createShell, prompt, run, type Line, type Seg } from "./shell/engine";
import type { ShellScenario } from "./shell/scenarios";

type Row = (Seg | { text: string; tone: "prompt" | "typed" })[];

const TONE: Record<string, string> = {
  err: "text-[#ff9b9b]",
  dir: "font-bold text-[#8ab4ff]",
  exec: "font-bold text-[#7ee0a1]",
  dim: "text-[#a9b6c9]",
  ok: "text-[#7ee0a1]",
  hit: "font-bold text-[#f0a35e]",
  prompt: "text-[#7ee0a1]",
  typed: "text-white",
};

// Messages wrap to fit the screen. Command output keeps its columns and scrolls sideways instead.
const wraps = (row: Row) => row[0]?.tone === "err" || row[0]?.tone === "dim";

// A practice Linux terminal with a list of small tasks. Everything runs in the page: nothing can break.
export function Shell({ label, brief, files, options, state, commands = {}, missions, outro }: ShellScenario) {
  const fresh = () => ({ shell: createShell(files(), { ...options, state: state?.() }), rows: [] as Row[], done: missions.map(() => false), last: -1 });
  const [game, setGame] = useState(fresh);
  const [input, setInput] = useState("");
  const [back, setBack] = useState(0); // how far the up arrow has walked into the history
  const [hint, setHint] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);

  const current = game.done.indexOf(false);
  const finished = current === -1;
  const count = game.done.filter(Boolean).length;
  const here = prompt(game.shell);

  useEffect(() => {
    screen.current!.scrollTop = screen.current!.scrollHeight;
  }, [game.rows]);

  const echo = (text: string): Row => [
    { text: here, tone: "prompt" },
    { text, tone: "typed" },
  ];

  const submit = (line: string) => {
    const cols = Math.max(24, Math.floor(((screen.current?.clientWidth ?? 520) - 28) / 8.4));
    const result = run({ ...game.shell, cols }, line, commands);
    const done = game.done.map((was, i) => was || missions[i].done(result.shell, result));
    let last = game.last;
    done.forEach((now, i) => {
      if (now && !game.done[i]) last = i;
    });
    const rows: Row[] = result.clear ? [] : [...game.rows, echo(line)];
    setGame({ shell: result.shell, rows: [...rows, ...(result.lines as Line[])].slice(-400), done, last });
    setInput("");
    setBack(0);
    if (done[current]) setHint(false);
  };

  const recall = (steps: number) => {
    const history = game.shell.history;
    const next = Math.min(Math.max(back + steps, 0), history.length);
    setBack(next);
    setInput(next ? history[history.length - next] : "");
  };

  const finish = () => {
    const result = complete(game.shell, input, commands);
    setInput(result.input);
    if (result.choices.length) setGame({ ...game, rows: [...game.rows, echo(input), [{ text: result.choices.join("   "), tone: "dim" }]] });
  };

  // After a press on one of the on-screen keys, typing should carry on where it was.
  const refocus = () => field.current?.focus();

  return (
    <div>
      <p className="text-base">{rich(brief)}</p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="font-display text-lg font-bold">{finished ? "All tasks done" : `Task ${current + 1} of ${missions.length}`}</p>
        <p className="flex items-center gap-1.5" aria-label={`${count} of ${missions.length} tasks done`} role="img">
          {game.done.map((done, i) => (
            <span key={i} className={`led ${done ? "led-on" : ""} ${i === current ? "led-blink" : ""}`} />
          ))}
        </p>
      </div>

      <div key={current} className="pop relative mt-2 rounded-lg border-2 border-ink bg-panel p-4">
        {finished ? (
          <>
            <p className="font-bold">
              <span className="led led-on mr-2" aria-hidden />
              {rich(outro)}
            </p>
            <p className="mt-1 text-base text-muted">The terminal still works, so keep exploring. Nothing here can break.</p>
            <Burst />
          </>
        ) : (
          <>
            <p className="text-lg font-bold">{rich(missions[current].goal)}</p>
            {hint && <p className="pop mt-2 border-l-8 border-pair-green bg-surface px-3 py-2 text-base">{rich(missions[current].hint)}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              {!hint && (
                <button type="button" className="btn btn-quiet text-base" onClick={() => setHint(true)}>
                  Give me a hint
                </button>
              )}
              <button type="button" className="btn btn-quiet text-base" onClick={() => {
                  setInput(missions[current].show);
                  refocus();
                }}>
                Show me the command
              </button>
            </div>
          </>
        )}
      </div>

      <div className="mt-3 overflow-hidden rounded-lg border-2 border-ink bg-[#0b1220] text-white">
        <div className="flex items-center gap-2 border-b border-[#2a3a55] bg-[#16203a] px-3 py-1.5">
          <span aria-hidden className="flex gap-1.5">
            <i className="h-2.5 w-2.5 rounded-full bg-pair-orange" />
            <i className="h-2.5 w-2.5 rounded-full bg-pair-green" />
            <i className="h-2.5 w-2.5 rounded-full bg-pair-blue" />
          </span>
          <span className="min-w-0 flex-1 truncate text-center font-mono text-xs text-[#a9b6c9]">{here.replace(/\$ $/, "")}</span>
          <button
            type="button"
            className="cursor-pointer rounded border border-[#3a4c6b] px-2 py-0.5 font-mono text-xs text-[#c9d4e3] hover:border-white hover:text-white"
            onClick={() => {
              setGame(fresh());
              setInput("");
              setBack(0);
              setHint(false);
            }}
          >
            Start over
          </button>
        </div>
        <div
          ref={screen}
          className="h-64 overflow-auto p-3 font-mono text-[13px] leading-relaxed sm:h-80 sm:text-sm"
          onClick={() => {
            if (!window.getSelection()?.toString()) field.current?.focus({ preventScroll: true });
          }}
        >
          <div role="log" aria-label={`${label}: terminal output`}>
            {game.rows.length === 0 && <p className="whitespace-normal text-[#a9b6c9]">Click here, type a command and press Enter. This is a practice machine in your browser, so you cannot break anything.</p>}
            {game.rows.map((row, i) => (
              <div key={i} className={wraps(row) ? "break-words whitespace-pre-wrap" : "whitespace-pre"}>
                {row.map((seg, n) => (
                  <span key={n} className={seg.tone ? TONE[seg.tone] : undefined}>
                    {seg.text}
                  </span>
                ))}
                {row.every((seg) => !seg.text) && " "}
              </div>
            ))}
          </div>
          <form
            className="flex flex-wrap items-center"
            onSubmit={(e) => {
              e.preventDefault();
              submit(input);
            }}
          >
            <label className="contents">
              <span aria-hidden className="flex-none whitespace-pre text-[#7ee0a1] max-sm:text-base">
                {here}
              </span>
              <span className="sr-only">Command for the practice terminal</span>
              <input
                ref={field}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  setBack(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowUp") {
                    e.preventDefault();
                    recall(1);
                  } else if (e.key === "ArrowDown") {
                    e.preventDefault();
                    recall(-1);
                  } else if (e.key === "Tab" && !e.shiftKey && input.trim()) {
                    e.preventDefault(); // with nothing typed, Tab still moves on to the next control
                    finish();
                  } else if (e.ctrlKey && e.key === "l") {
                    e.preventDefault();
                    setGame({ ...game, rows: [] });
                  } else if (e.ctrlKey && e.key === "c" && !window.getSelection()?.toString()) {
                    e.preventDefault();
                    setGame({ ...game, rows: [...game.rows, echo(`${input}^C`)] });
                    setInput("");
                  }
                }}
                autoCapitalize="none"
                autoCorrect="off"
                autoComplete="off"
                spellCheck={false}
                enterKeyHint="send"
                className="min-w-24 flex-1 bg-transparent py-1 text-white caret-[#f0a35e] outline-none max-sm:text-base"
              />
            </label>
          </form>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-[#2a3a55] bg-[#16203a] px-3 py-2">
          <button type="button" className="key" onClick={() => {
              finish();
              refocus();
            }} title="Finish the name you started typing">
            Tab
          </button>
          <button type="button" className="key" onClick={() => {
              recall(1);
              refocus();
            }} aria-label="Previous command" title="Bring back the previous command">
            ↑
          </button>
          <button type="button" className="key" onClick={() => {
              recall(-1);
              refocus();
            }} aria-label="Next command" title="Go forward again">
            ↓
          </button>
          <span className="hidden min-w-0 flex-1 truncate text-xs text-[#a9b6c9] sm:block">Tab finishes a name for you. ↑ brings back your last command.</span>
          <button type="button" className="key ml-auto bg-pair-orange text-on-orange" onClick={() => {
              submit(input);
              refocus();
            }}>
            Run
          </button>
        </div>
      </div>

      <div role="status" className="mt-3 min-h-6">
        {game.last >= 0 && (
          <p key={game.last} className="pop border-l-8 border-pair-green bg-panel px-4 py-3 text-base">
            <strong>Done: {missions[game.last].goal.replace(/\*\*|`/g, "").replace(/\.$/, "")}.</strong> {rich(missions[game.last].learned)}
          </p>
        )}
      </div>
    </div>
  );
}

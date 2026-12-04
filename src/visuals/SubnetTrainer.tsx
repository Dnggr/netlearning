"use client";
import { useEffect, useState } from "react";
import { ipText, maskOf, maskText, parseIp } from "@/lab/sim";
import { saveQuiz, useProgress } from "@/lib/progress";

type Task = { ip: number; prefix: number; kind: number; started: number };
const kinds = ["network address", "broadcast address", "first usable host", "last usable host", "number of usable hosts", "subnet mask"];
const levels = [
  { name: "Warm-up, /24 to /30", from: 24, to: 30 },
  { name: "Interview, /16 to /30", from: 16, to: 30 },
  { name: "Anything, /8 to /30", from: 8, to: 30 },
];
const pick = (from: number, to: number) => from + Math.floor(Math.random() * (to - from + 1));

function solve({ ip, prefix, kind }: Task) {
  const size = 2 ** (32 - prefix);
  const network = (ip & maskOf(prefix)) >>> 0;
  const broadcast = network + size - 1;
  return [ipText(network), ipText(broadcast), ipText(network + 1), ipText(broadcast - 1), String(size - 2), maskText(prefix)][kind];
}

// The working, written the way you would do it in your head.
function working({ ip, prefix }: Task) {
  const octet = Math.floor((prefix - 1) / 8); // the octet where the mask stops being 255
  const block = 2 ** (8 - (prefix - octet * 8));
  const value = (ip >>> (8 * (3 - octet))) & 255;
  const start = Math.floor(value / block) * block;
  const size = 2 ** (32 - prefix);
  const network = (ip & maskOf(prefix)) >>> 0;
  return `/${prefix} is the mask ${maskText(prefix)}. The interesting octet is number ${octet + 1}, where the block size is 256 minus ${256 - block}, which is ${block}. Counting in steps of ${block}, the value ${value} falls in the block that starts at ${start}. So the network is ${ipText(network)}, the next network starts at ${ipText(network + size)}, and the broadcast is one below that: ${ipText(network + size - 1)}. Usable hosts run from ${ipText(network + 1)} to ${ipText(network + size - 2)}: ${(size - 2).toLocaleString("en")} of them.`;
}

export function SubnetTrainer() {
  const best = useProgress().quiz["subnet-streak"] ?? 0;
  const [level, setLevel] = useState(0);
  const [task, setTask] = useState<Task | null>(null);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<{ right: boolean; seconds: number } | null>(null);
  const [streak, setStreak] = useState(0);
  const [times, setTimes] = useState<number[]>([]);
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (!task || result) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [task, result]);

  const next = (lv = level) => {
    // Private ranges only, so every question looks like an address from a real network.
    const start = [`10.${pick(0, 255)}`, `172.${pick(16, 31)}`, "192.168"][pick(0, 2)];
    setTask({ ip: parseIp(`${start}.${pick(0, 255)}.${pick(1, 254)}`)!, prefix: pick(levels[lv].from, levels[lv].to), kind: pick(0, 5), started: Date.now() });
    setNow(Date.now());
    setInput("");
    setResult(null);
  };

  const check = () => {
    if (!task || result || !input.trim()) return;
    const right = input.trim().replace(/[\s,]/g, "") === solve(task);
    const seconds = Math.round((Date.now() - task.started) / 1000);
    setResult({ right, seconds });
    setStreak(right ? streak + 1 : 0);
    if (right) setTimes([...times, seconds]);
    if (right && streak + 1 > best) saveQuiz("subnet-streak", streak + 1);
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {levels.map((l, i) => (
          <button
            key={l.name}
            aria-pressed={level === i && task !== null}
            className={`btn text-base ${level === i && task ? "" : "btn-quiet"}`}
            onClick={() => {
              setLevel(i);
              setStreak(0);
              setTimes([]);
              next(i);
            }}
          >
            {l.name}
          </button>
        ))}
      </div>

      {!task ? (
        <p className="mt-4">Pick a level to start. Questions never run out. Aim for ten in a row, each in under a minute.</p>
      ) : (
        <>
          <p className="mt-4 flex flex-wrap gap-x-5 font-mono text-base">
            <span>Streak {streak}</span>
            <span>Best {Math.max(best, streak)}</span>
            <span>Average {times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0}s</span>
            <span className={!result && now - task.started > 60000 ? "text-warn" : ""}>This one {result ? result.seconds : Math.max(0, Math.round((now - task.started) / 1000))}s</span>
          </p>
          <p key={task.started} className="pop mt-3 text-xl">
            What is the <strong>{kinds[task.kind]}</strong> of
            <span className="block font-mono text-3xl font-bold">
              {task.kind === 5 ? `a /${task.prefix} network` : `${ipText(task.ip)}/${task.prefix}`}
            </span>
          </p>
          <form
            className="mt-3 flex flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (result) next();
              else check();
            }}
          >
            <label className="min-w-40 flex-1">
              <span className="sr-only">Your answer</span>
              <input value={input} onChange={(e) => setInput(e.target.value)} readOnly={result !== null} inputMode="decimal" autoComplete="off" placeholder={task.kind === 4 ? "a number" : "0.0.0.0"} className="w-full rounded-md border-2 border-ink bg-surface px-3 py-2 font-mono text-xl" />
            </label>
            <button className="btn">{result ? "Next question" : "Check"}</button>
          </form>
          <div role="status" className="mt-3 min-h-[9em]">
            {result && (
              <div className={`pop border-l-8 bg-panel px-4 py-3 ${result.right ? "border-pair-green" : "border-pair-brown"}`}>
                <p>
                  <strong>{result.right ? `Correct, in ${result.seconds} seconds.` : "Not quite."}</strong> The answer is <strong className="font-mono">{solve(task)}</strong>.
                </p>
                <p className="mt-1 text-base">{working(task)}</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

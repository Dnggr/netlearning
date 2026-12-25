"use client";
import { useId, useState } from "react";
import { Burst } from "@/components/Burst";
import { bestCuts, BUDGET, orders, parts, planCost, planScore, slice } from "./explorer";

// The Mission 5 games: slicing addresses, giving a robot orders and planning a library.
// The rules live in explorer.ts.

const pick = "cursor-pointer rounded-md border-2 border-ink px-3 py-2 font-bold transition-transform hover:-translate-y-0.5";
const hues = ["#e8731a", "#2e9b57", "#2563c9", "#ffd166"];

function Well({ children }: { children: React.ReactNode }) {
  return (
    <p className="pop relative mt-3 w-fit font-bold">
      <span className="led led-on mr-2" aria-hidden />
      {children}
      <Burst />
    </p>
  );
}

// ---- Subnets: cut a street of 256 addresses to fit the guests ----

export function CakeSlicer() {
  const [cuts, setCuts] = useState(0);
  const [at, setAt] = useState(0);
  const [note, setNote] = useState("");
  const [won, setWon] = useState(false);
  const { slices, size, usable, prefix } = slice(cuts);
  const order = orders[at];

  const cut = (n: number) => {
    setCuts(n);
    setNote("");
  };

  return (
    <div>
      <p className="text-base text-muted">
        Order {at + 1} of {orders.length}
      </p>
      <p className="font-display text-2xl font-bold">{order.who}</p>
      <p>Make the slices as small as you can, but big enough to fit them all.</p>
      <div className="mt-4 flex h-20 overflow-hidden rounded-lg border-2 border-ink" aria-hidden>
        {Array.from({ length: slices }, (_, i) => (
          <span key={i} className="flex-1 border-r-2 border-ink last:border-r-0" style={{ background: hues[i % hues.length], opacity: i === 0 ? 1 : 0.4 }} />
        ))}
      </div>
      <p className="mt-1 flex justify-between font-mono text-base" aria-hidden>
        <span>0</span>
        <span>255</span>
      </p>
      <p role="status" className="mt-2">
        <strong>
          {slices} {slices === 1 ? "slice" : "slices"}
        </strong>{" "}
        with {size} numbers in each. You can use <strong>{usable}</strong> of them. Experts write this as <span className="code">/{prefix}</span>
      </p>
      {!won && (
        <div className="mt-3 flex flex-wrap gap-2">
          <button className={`${pick} bg-surface disabled:opacity-40`} disabled={cuts === 6} onClick={() => cut(cuts + 1)}>
            Cut in half
          </button>
          <button className={`${pick} bg-surface disabled:opacity-40`} disabled={cuts === 0} onClick={() => cut(cuts - 1)}>
            Join back up
          </button>
          <button
            className="btn"
            onClick={() => {
              const best = bestCuts(order.need);
              if (cuts === best) setWon(true);
              else setNote(cuts > best ? `Too small! You need room for ${order.need}, and this slice has only ${usable}.` : "They all fit, but you wasted a lot of cake. Can you cut it once more?");
            }}
          >
            Serve it
          </button>
        </div>
      )}
      <div role="status" className="mt-3 min-h-[4em]">
        {note && <p>{note}</p>}
        {won && (
          <>
            <p>
              <strong>Just right!</strong> You need {order.need} and you have {usable}.
            </p>
            {at === orders.length - 1 && <Well>All the guests got a slice. You can do subnets!</Well>}
            <button
              className="btn mt-3"
              onClick={() => {
                setAt((at + 1) % orders.length);
                setWon(false);
                cut(0);
              }}
            >
              {at === orders.length - 1 ? "Play again" : "Next order"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ---- Scripts: pick the orders, set the loop, let the robot run ----

const goals = [
  { job: "Say hello to 6 computers.", times: 6, say: "hello" },
  { job: "Update 12 computers.", times: 12, say: "update" },
];
const step = "h-11 w-11 cursor-pointer rounded border-2 border-white bg-[#22304d] font-bold disabled:cursor-default disabled:opacity-40";
const orderWords = ["hello", "update", "dance"];

export function RobotLoop() {
  const [at, setAt] = useState(0);
  const [times, setTimes] = useState(1);
  const [word, setWord] = useState("dance");
  const [ran, setRan] = useState<{ times: number; word: string } | null>(null);
  const id = useId();
  const goal = goals[at];
  const right = ran && ran.times === goal.times && ran.word === goal.say;
  const feedback = !ran ? "" : ran.word !== goal.say ? `The robot did what you said: ${ran.word}. Is that what you meant?` : ran.times < goal.times ? `It stopped too soon. ${goal.times - ran.times} did not get done.` : `It went too far. There are only ${goal.times} computers!`;

  return (
    <div>
      <p className="text-base text-muted">
        Job {at + 1} of {goals.length}
      </p>
      <p className="font-display text-2xl font-bold">{goal.job}</p>
      <div className="mt-4 space-y-2 rounded-lg border-2 border-ink bg-[#0b1220] p-4 font-mono text-white">
        <p className="flex flex-wrap items-center gap-2">
          repeat
          <button aria-label="Fewer times" disabled={times === 1} onClick={() => setTimes(times - 1)} className={step}>
            −
          </button>
          <output className="w-8 text-center font-bold">{times}</output>
          <button aria-label="More times" disabled={times === 15} onClick={() => setTimes(times + 1)} className={step}>
            +
          </button>
          times
        </p>
        <p className="flex flex-wrap items-center gap-2 pl-6">
          <label htmlFor={`${id}-word`}>go to the next computer and</label>
          <select id={`${id}-word`} value={word} onChange={(e) => setWord(e.target.value)} className="rounded border-2 border-white bg-[#22304d] px-2 py-1">
            {orderWords.map((w) => (
              <option key={w}>{w}</option>
            ))}
          </select>
        </p>
        <p>done</p>
      </div>
      <button className="btn mt-4" onClick={() => setRan({ times, word })}>
        Run the script
      </button>
      <div role="status" className="mt-4 min-h-[9em]">
        {ran && (
          <>
            <ol className="flex flex-wrap gap-2">
              {Array.from({ length: Math.max(ran.times, goal.times) }, (_, i) => (
                <li key={`${i}-${ran.times}-${ran.word}`} className={`pop rounded-md border-2 px-2 py-1 text-base ${i >= ran.times ? "border-dashed border-line text-muted" : i >= goal.times ? "border-ink bg-pair-brown text-on-brown" : ran.word === goal.say ? "border-ink bg-pair-green text-on-green" : "border-ink bg-pair-orange text-on-orange"}`}>
                  {i + 1}: {i >= ran.times ? "not done" : i >= goal.times ? "no computer!" : ran.word}
                </li>
              ))}
            </ol>
            {right ? (
              <>
                <Well>{at === goals.length - 1 ? "Both jobs done! You wrote three lines, and the robot did the rest." : "It worked! Now a bigger job. See how little you have to change."}</Well>
                <button
                  className="btn mt-3"
                  onClick={() => {
                    setAt((at + 1) % goals.length);
                    setRan(null);
                  }}
                >
                  {at === goals.length - 1 ? "Play again" : "Next job"}
                </button>
              </>
            ) : (
              <p className="mt-3">{feedback}</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ---- The library ----

export function PlanLibrary() {
  const [picks, setPicks] = useState<number[]>(parts.map(() => -1));
  const [open, setOpen] = useState(false);
  const group = useId();
  const spent = planCost(picks);
  const missing = picks.filter((p) => p < 0).length;
  const score = planScore(picks);

  return (
    <div>
      <p role="status" className={`font-display text-2xl font-bold ${spent > BUDGET ? "text-warn" : ""}`}>
        {spent > BUDGET ? `You are ${spent - BUDGET} over! Swap something.` : `Coins left: ${BUDGET - spent} of ${BUDGET}`}
      </p>
      <div className="mt-4 space-y-5">
        {parts.map((part, i) => (
          <fieldset key={part.id} disabled={open}>
            <legend className="font-bold">
              {i + 1}. {part.name}
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {part.options.map((option, n) => (
                <label key={option.name} className={`rounded-lg border-2 border-ink px-3 py-2 has-focus-visible:outline-3 has-focus-visible:outline-pair-blue ${picks[i] === n ? "bg-pair-blue text-on-blue" : "bg-surface"} ${open ? "" : "cursor-pointer"}`}>
                  <input type="radio" name={`${group}-${part.id}`} className="sr-only" checked={picks[i] === n} onChange={() => setPicks(picks.map((p, j) => (j === i ? n : p)))} />
                  <strong>{option.name}</strong> ({option.cost === 0 ? "free" : `${option.cost} ${option.cost === 1 ? "coin" : "coins"}`})
                </label>
              ))}
            </div>
            {open && (
              <p className={`pop mt-2 border-l-8 bg-panel px-4 py-2 ${part.options[picks[i]].ok ? "border-pair-green" : "border-pair-brown"}`}>
                <strong>{part.options[picks[i]].ok ? "It works." : "Trouble!"}</strong> {part.options[picks[i]].says}
              </p>
            )}
          </fieldset>
        ))}
      </div>
      {!open ? (
        <>
          <button className="btn mt-5" disabled={missing > 0 || spent > BUDGET} onClick={() => setOpen(true)}>
            Open the library
          </button>
          {missing > 0 && <p className="mt-2 text-base text-muted">Pick one for each. {missing} to go.</p>}
        </>
      ) : (
        <div role="status">
          <p className="mt-5 font-display text-3xl font-bold">
            {score} of {parts.length} went well.
          </p>
          {score === parts.length ? <Well>The town loves it! You are a real network builder.</Well> : <p className="mt-1">Read what went wrong, then change your plan.</p>}
          <button className="btn mt-4" onClick={() => setOpen(false)}>
            Change my plan
          </button>
        </div>
      )}
    </div>
  );
}

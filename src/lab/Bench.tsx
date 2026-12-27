"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Burst } from "@/components/Burst";
import { Ping, PlaceArt, SkyArt } from "@/components/Scene";
import { markDone } from "@/lib/progress";
import { play } from "@/lib/sound";
import { press } from "@/visuals/Device";
import { H, OnBench, Packet, Room, W } from "./BenchArt";
import { blank, type Challenge } from "./challenges";
import type { Job } from "./jobs";
import { EMPTY, readBench, saveBench } from "./saved";
import { Settings } from "./Settings";
import { addresses, inspect, ping, type Device, type Net, type PingResult } from "./sim";

const kinds = { pc: "PC", switch: "SW", router: "R" } as const;
const narrow = () => !matchMedia("(min-width: 64rem)").matches;
const smooth = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? ("auto" as const) : ("smooth" as const));

type Props = { challenge?: Challenge; job?: Job; number?: number; lesson?: string; next?: Challenge };

// One job, or the empty room where anything can be built. It is only ever drawn in the browser,
// so the network that was built last time can be read as it starts.
export function Bench({ challenge, job, number, lesson, next }: Props) {
  const [net, setNet] = useState<Net>(() => (challenge ? structuredClone(challenge.net) : readBench()));
  const [selected, setSelected] = useState<string | null>(null);
  const [cabling, setCabling] = useState(false);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [note, setNote] = useState("");
  const [report, setReport] = useState<string[] | null>(null);
  const [run, setRun] = useState<{ result: PingResult; step: number; turn: number; goal: boolean } | null>(null);
  const [fixed, setFixed] = useState(false);
  const [sure, setSure] = useState(false);
  const dragging = useRef<string | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const answer = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
    // On a phone the bench is wider than the screen, so start in the middle, where challenges are drawn.
    const bench = svg.current!.parentElement!;
    bench.scrollLeft = (bench.scrollWidth - bench.clientWidth) / 2;
  }, []);
  useEffect(() => {
    if (!challenge) saveBench(net);
  }, [challenge, net]);

  const byId = (id: string) => net.devices.find((d) => d.id === id);
  const pcs = net.devices.filter((d) => d.kind === "pc");
  const fromId = pcs.some((p) => p.id === from) ? from : (pcs[0]?.id ?? "");
  const targets = net.devices.flatMap((d) => addresses(net, d).map((ip) => ({ ip, id: d.id, name: d.name })));
  // Until the learner picks a target: the challenge's goal, else another PC, else anything.
  const others = targets.filter((t) => t.id !== fromId);
  const preferred = others.find((t) => t.id === challenge?.to) ?? others.find((t) => byId(t.id)!.kind === "pc") ?? others[0];
  const toIp = targets.some((t) => t.ip === to) ? to : (preferred?.ip ?? "");

  const last = run ? run.result.path.length - 1 : 0;
  const finished = run !== null && run.step >= last;
  const won = finished && run.result.ok;

  useEffect(() => {
    if (!run || run.step >= run.result.path.length - 1) return;
    const timer = setTimeout(() => {
      const step = run.step + 1;
      setRun({ ...run, step });
      if (step < run.result.path.length - 1) play("tap");
      else {
        play(!run.result.ok ? "wrong" : run.goal || !challenge ? "right" : "tap");
        if (run.goal && challenge) {
          markDone(`lab/${challenge.slug}`);
          setFixed(true);
        }
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [run, challenge]);
  // On a small screen the room, the settings and the answer are far apart. Show the room while
  // the packet travels, and then the answer.
  // An answer came back, but it is not the one that the job asks for.
  const got = finished && run.result.ok ? byId(run.result.targetId!)?.name : undefined;
  const wanted = challenge && byId(challenge.to);
  const missed =
    !got || !challenge || run?.goal
      ? undefined
      : wanted && got !== wanted.name && toIp === wanted.ip
        ? `Someone answered, but it was ${got} and not ${wanted.name}! They both have the address ${toIp}.`
        : `${got} answered, so that way is good. But this job is to get a ping from ${byId(challenge.from)?.name ?? "PC1"} to ${wanted?.name ?? "PC2"}.`;
  const unnamed = wanted && !wanted.ip ? wanted : undefined;
  const travelling = run !== null && !finished;
  useEffect(() => {
    if (travelling && narrow()) svg.current!.parentElement!.scrollIntoView({ block: "start", behavior: smooth() });
  }, [travelling]);
  useEffect(() => {
    if (finished && narrow()) answer.current?.scrollIntoView({ block: "nearest", behavior: smooth() });
  }, [finished]);

  useEffect(() => {
    if (fixed) end.current?.scrollIntoView({ block: "nearest", behavior: smooth() });
  }, [fixed]);

  const change = (to: Net) => {
    setNet(to);
    setRun(null);
    setNote("");
    setReport(null);
    setSure(false);
  };
  const update = (id: string, patch: Partial<Device>) => change({ ...net, devices: net.devices.map((d) => (d.id === id ? { ...d, ...patch } : d)) });

  const restart = () => {
    change(challenge ? structuredClone(challenge.net) : EMPTY);
    setSelected(null);
    setCabling(false);
    setFixed(false);
    setFrom("");
    setTo("");
  };

  const add = (kind: Device["kind"]) => {
    const count = net.devices.filter((d) => d.kind === kind).length;
    const id = `d${net.seq}`;
    const spot = net.devices.length;
    const fresh = blank(kind, id, `${kinds[kind]}${count + 1}`, 110 + (spot % 5) * 145, 130 + (Math.floor(spot / 5) % 3) * 125);
    change({ ...net, seq: net.seq + 1, devices: [...net.devices, fresh] });
    setSelected(id);
    play("tap");
  };

  const connect = (a: string, b: string) => {
    setCabling(false);
    const full = [a, b].map(byId).find((d) => d!.kind === "pc" && net.links.some((l) => l.a === d!.id || l.b === d!.id));
    if (net.links.some((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a))) return setNote("Those two are already connected.");
    if (full) return setNote(`${full.name} is a PC with one network port, and it is in use. Connect more devices through a switch.`);
    change({ ...net, seq: net.seq + 1, links: [...net.links, { id: `l${net.seq}`, a, b }] });
    play("tap");
  };

  const remove = (id: string) => {
    change({ ...net, devices: net.devices.filter((d) => d.id !== id), links: net.links.filter((l) => l.id !== id && l.a !== id && l.b !== id) });
    setSelected(null);
    setCabling(false);
  };

  const first = selected && byId(selected);
  const choose = (id: string) => {
    if (cabling && first && selected !== id) connect(first.id, id);
    else setSelected(id);
  };

  const spot = (e: PointerEvent) => {
    const box = svg.current!.getBoundingClientRect();
    return { x: ((e.clientX - box.left) * W) / box.width, y: ((e.clientY - box.top) * H) / box.height };
  };
  const move = (e: PointerEvent) => {
    if (cabling) setPointer(spot(e));
    const id = dragging.current;
    if (!id) return;
    const at = spot(e);
    const x = Math.round(Math.min(W - 55, Math.max(55, at.x)));
    const y = Math.round(Math.min(H - 60, Math.max(85, at.y)));
    setNet({ ...net, devices: net.devices.map((d) => (d.id === id ? { ...d, x, y } : d)) });
  };

  const send = () => {
    const result = ping(net, fromId, toIp);
    const turn = result.path.indexOf(result.targetId ?? "");
    const goal = result.ok && !!challenge && fromId === challenge.from && result.targetId === challenge.to;
    setNote("");
    setReport(null);
    if (narrow()) setSelected(null);
    setRun({ result, step: 0, turn: turn < 0 ? Infinity : turn, goal });
    if (result.path.length > 1) play("send");
    else play(result.ok ? "right" : "wrong");
  };

  const check = () => {
    // In a challenge the goal itself is checked too, so a missing route shows up.
    const goal = challenge && byId(challenge.from) && byId(challenge.to) ? ping(net, challenge.from, byId(challenge.to)!.ip || "0.0.0.0") : null;
    setReport([...inspect(net), ...(goal && !goal.ok ? [`The ping would not get there yet. ${goal.plain}`] : [])]);
  };

  const step = run ? Math.min(run.step, last) : 0;
  const packetAt = run ? byId(run.result.path[step]) : undefined;
  // On a phone only part of the room fits, so look at the place where the packet is, and in the end at both of those who talked.
  const target = won ? byId(run.result.targetId!) : undefined;
  const packetX = packetAt && (target ? (packetAt.x + target.x) / 2 : packetAt.x);
  useEffect(() => {
    const bench = svg.current!.parentElement!;
    if (packetX === undefined || bench.scrollWidth <= bench.clientWidth) return;
    bench.scrollTo({ left: (packetX / W) * bench.scrollWidth - bench.clientWidth / 2, behavior: smooth() });
  }, [packetX]);
  const lit = !challenge || fixed;
  // The cable that the packet has just come down.
  const busy = (link: { a: string; b: string }) => {
    if (!run || step === 0 || finished) return false;
    const [a, b] = [run.result.path[step - 1], run.result.path[step]];
    return (link.a === a && link.b === b) || (link.a === b && link.b === a);
  };
  // The way there and the way back, one stop after the other.
  const legs = run ? [run.result.path.slice(0, Math.min(run.turn, last) + 1), run.result.path.slice(Math.min(run.turn, last))].filter((leg, i) => i === 0 || (leg.length > 0 && run.turn <= last)) : [];

  return (
    <article>
      <div className="scene lab-scene">
        <SkyArt />
        <div className="relative mx-auto flex w-full max-w-6xl flex-wrap items-end gap-x-8 px-4 pt-6 sm:px-5 lg:flex-nowrap">
          <div className="w-full max-w-3xl flex-1 basis-96 rounded-2xl border-2 border-ink bg-surface p-5 shadow-[6px_6px_0_var(--color-pair-blue)] sm:p-6 lg:mb-10">
            <p className="text-base font-bold text-muted">{job ? `Job ${number}: ${job.where}` : "The lab"}</p>
            <h1 ref={heading} tabIndex={-1} className="mt-1 text-3xl sm:text-5xl">
              {challenge?.title ?? "The empty room"}
            </h1>
            <p className="mt-3 text-xl">
              <strong className="font-display">{job?.who ?? "Ping"}: </strong>
              {job?.call ?? "This room is all yours, agent! Build any network you like. I will keep it for you until you come back."}
            </p>
          </div>
          <div className="lab-place" aria-hidden>
            <svg viewBox="0 0 360 210" className="block h-full overflow-visible">
              <PlaceArt place={job?.place ?? "racks"} lit={lit ? 1 : 0} at={{ x: 0, y: 10, width: 360 }} />
            </svg>
            <Ping happy={fixed} className="h-16 w-16 sm:h-24 sm:w-24" />
          </div>
        </div>
        <div className="home-ground" aria-hidden />
      </div>

      {challenge && job && (
        <div className="mb-6 max-w-[75ch]">
          <p>
            <strong>The job:</strong> {challenge.brief}
          </p>
          <dl className="mt-3 space-y-1">
            {job.words.map(([word, means]) => (
              <div key={word}>
                <dt className="inline font-bold">New word, {word}: </dt>
                <dd className="inline">{means}</dd>
              </div>
            ))}
          </dl>
          <details className="mt-3">
            <summary className="cursor-pointer font-bold">Show a hint</summary>
            <p>
              {challenge.hint} Stuck? The lesson{" "}
              <Link href={`/learn/${job.lesson}`} className="font-bold underline underline-offset-4">
                {lesson}
              </Link>{" "}
              has all that you need.
            </p>
          </details>
        </div>
      )}

      <div className="grid gap-x-6 gap-y-3 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 lg:col-start-1">
          <div className="flex flex-wrap items-center gap-2">
            {(["pc", "switch", "router"] as const).map((kind) => (
              <button key={kind} className="btn btn-quiet lab-tool" onClick={() => add(kind)}>
                Add a {kind === "pc" ? "PC" : kind}
              </button>
            ))}
            <button
              className={`btn lab-tool ${cabling ? "" : "btn-quiet"}`}
              aria-pressed={cabling}
              disabled={net.devices.length < 2}
              onClick={() => {
                setCabling(!cabling);
                setPointer(null);
                if (!first) setSelected(null);
              }}
            >
              {!cabling ? "Connect a cable" : first ? `From ${first.name} to which one?` : "Tap the first device"}
            </button>
            {net.devices.length > 0 && (
              <button className="lab-tool px-2 py-2 font-bold underline underline-offset-4" onClick={() => (sure || challenge ? restart() : setSure(true))}>
                {challenge ? "Start again" : sure ? "Yes, clear it all" : "Clear the room"}
              </button>
            )}
          </div>

          <p className="mt-3 text-base text-muted sm:hidden">Swipe the room sideways to see all of it. Drag a device to move it.</p>
          <div tabIndex={0} role="region" aria-label="Lab bench" className={`lab-bench mt-3 scroll-mt-20 ${lit ? "lab-lit" : ""} ${cabling ? "lab-cabling" : ""}`} data-place={job?.place}>
            <svg
              ref={svg}
              viewBox={`0 0 ${W} ${H}`}
              className="block w-full max-sm:min-w-[40rem]"
              onPointerMove={move}
              onPointerUp={() => (dragging.current = null)}
              onPointerLeave={() => {
                dragging.current = null;
                setPointer(null);
              }}
              onKeyDown={(e) => e.key === "Escape" && setCabling(false)}
            >
              <Room sign={job?.where ?? "The empty room"} lit={lit} />
              {net.devices.length === 0 && (
                <text x={W / 2} y={H / 2 + 20} textAnchor="middle" fontSize={22} fontWeight={700} fill="var(--ink)">
                  Nothing here yet. Add a PC to start.
                </text>
              )}
              {net.links.map((link) => {
                const a = byId(link.a)!;
                const b = byId(link.b)!;
                const line = { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
                return (
                  <g key={link.id} {...press(() => setSelected(link.id), `Cable between ${a.name} and ${b.name}`)}>
                    <line {...line} stroke="transparent" strokeWidth={22} />
                    <line {...line} stroke="#0b1526" strokeWidth={8} strokeLinecap="round" />
                    <line {...line} stroke={selected === link.id ? "#e8731a" : busy(link) ? "#ffd35c" : "#4d8df0"} strokeWidth={4} strokeLinecap="round" />
                    {[
                      [a, b],
                      [b, a],
                    ].map(([end, other]) => {
                      const port = end.ports[link.id];
                      const vlan = end.vlans?.[link.id] ?? 1;
                      // What this end of the cable is set to: a router address, or a switch port's VLAN.
                      const label =
                        end.kind === "router"
                          ? port?.ip || (port?.subs?.length ? `${port.subs.length} sub-interface${port.subs.length === 1 ? "" : "s"}` : "")
                          : end.kind === "switch" && vlan !== 1
                            ? vlan === "trunk"
                              ? "trunk"
                              : `VLAN ${vlan}`
                            : "";
                      const reach = Math.min(0.45, (end.kind === "router" ? 80 : 62) / Math.hypot(other.x - end.x, other.y - end.y));
                      return (
                        label && (
                          <text
                            key={end.id}
                            x={end.x + (other.x - end.x) * reach}
                            y={end.y + (other.y - end.y) * reach - 12}
                            textAnchor="middle"
                            fontSize={12.5}
                            fontWeight={700}
                            fontFamily="var(--font-jetbrains)"
                            fill="var(--ink)"
                            stroke="var(--surface)"
                            strokeWidth={5}
                            paintOrder="stroke"
                          >
                            {label}
                          </text>
                        )
                      );
                    })}
                  </g>
                );
              })}
              {cabling && first && pointer && <line x1={first.x} y1={first.y} x2={pointer.x} y2={pointer.y} stroke="#e8731a" strokeWidth={4} strokeDasharray="8 7" strokeLinecap="round" pointerEvents="none" />}
              {net.devices.map((d, i) => {
                const stopped = finished && !run.result.ok && d.id === run.result.path[last];
                const met = won && !missed && (d.id === fromId || d.id === run.result.targetId);
                const fill = met ? "#2e9b57" : stopped ? "#b8653a" : selected === d.id ? "#e8731a" : "var(--surface)";
                return (
                  <g
                    key={d.id}
                    {...press(() => choose(d.id), d.name)}
                    aria-pressed={selected === d.id}
                    onPointerDown={() => (dragging.current = d.id)}
                    style={{ touchAction: "none", cursor: cabling ? "crosshair" : "grab" }}
                  >
                    <rect x={d.x - 36} y={d.y - 28} width={72} height={86} fill="transparent" />
                    <OnBench device={d} order={i} fill={fill} mood={fixed || met ? "happy" : challenge ? "waiting" : "calm"} />
                    {d.kind === "pc" && (
                      <text x={d.x} y={d.y + 57} textAnchor="middle" fontSize={12.5} fontWeight={700} fontFamily="var(--font-jetbrains)" fill="var(--ink)" stroke="var(--surface)" strokeWidth={5} paintOrder="stroke">
                        {d.ip || "no address"}
                      </text>
                    )}
                  </g>
                );
              })}
              {packetAt && !won && <Packet x={packetAt.x} y={packetAt.y} state={finished ? "lost" : run!.step > run!.turn ? "back" : "there"} />}
            </svg>
          </div>
        </div>

        <aside key={selected} className="pop w-full space-y-3 self-start rounded-xl border-2 border-ink bg-surface p-4 shadow-[5px_5px_0_var(--color-pair-blue)] lg:col-start-2 lg:row-span-2 lg:row-start-1">
          {selected && (
            <button className="float-right py-1 text-base font-bold underline lg:hidden" onClick={() => setSelected(null)}>
              Close
            </button>
          )}
          <Settings net={net} selected={selected} update={update} remove={remove} />
        </aside>

        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          <div className="flex flex-wrap items-end gap-3">
            <label>
              <span className="block text-base font-bold">Ping from</span>
              <select value={fromId} onChange={(e) => setFrom(e.target.value)} className="min-w-20 rounded-md border-2 border-ink bg-surface px-2 py-2">
                {pcs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="block text-base font-bold">to</span>
              <select value={toIp} onChange={(e) => setTo(e.target.value)} className="min-w-20 rounded-md border-2 border-ink bg-surface px-2 py-2">
                {targets.map((t) => (
                  <option key={`${t.id}${t.ip}`} value={t.ip}>
                    {t.name} ({t.ip})
                  </option>
                ))}
              </select>
            </label>
            <button className="btn" disabled={!fromId || !toIp || (run !== null && !finished)} onClick={send}>
              Send ping
            </button>
            <button className="btn btn-quiet" disabled={net.devices.length === 0} onClick={check}>
              Check my network
            </button>
          </div>
          {run && (
            <div className="lab-trace" aria-hidden>
              {legs.map((leg, l) => (
                <p key={l}>
                  <span className="w-14 font-sans">{l ? "Back" : "There"}</span>
                  {leg.map((id, i) => {
                    const at = i + (l ? run.turn : 0);
                    const stuck = finished && !run.result.ok && at === last && l === legs.length - 1;
                    return (
                      <span key={i} className={`lab-hop ${at > step ? "" : stuck ? "lab-hop-stuck" : l ? "lab-hop-back" : "lab-hop-there"}`}>
                        {byId(id)?.name}
                      </span>
                    );
                  })}
                </p>
              ))}
            </div>
          )}
          <p ref={answer} role="status" className="mt-3 min-h-[4.5em] scroll-mb-[calc(1rem+var(--tabs))]">
            {note}
            {!note &&
              !run &&
              (!fromId || !toIp) &&
              (unnamed ? `${unnamed.name} has no address yet, so there is nowhere to send a ping. Tap it and give it one.` : "To ping you need a PC to send from and a device with an address to send to.")}
            {run && !finished && "Packet on its way."}
            {finished && (
              <>
                <strong>{!run.result.ok ? "Ping failed." : missed ? "Not quite." : "Ping succeeded."}</strong> {missed ?? run.result.plain}
                {!run.result.ok && (
                  <span className="mt-2 block text-base text-muted">
                    <strong>In network words: </strong>
                    {run.result.why}
                  </span>
                )}
              </>
            )}
          </p>
          {report && (
            <div role="status" className="pop mt-2 rounded-xl border-2 border-ink bg-surface p-4">
              {report.length === 0 ? (
                <p className="flex items-center gap-2 font-bold">
                  <span className="led led-on" aria-hidden />
                  No problems found.
                  {challenge ? " Send a ping to prove it." : ""}
                </p>
              ) : (
                <>
                  <p className="font-bold">
                    {report.length} {report.length === 1 ? "thing" : "things"} to fix
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {report.map((line) => (
                      <li key={line} className="border-l-8 border-pair-brown bg-panel px-3 py-1.5">
                        {line}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
          <div ref={end} role="status" className="scroll-mb-[calc(1rem+var(--tabs))] overflow-x-clip">
            {fixed && job && (
              <div className="pop relative border-l-8 border-pair-green bg-surface px-5 py-4">
                <p className="relative flex w-fit items-center gap-2 font-bold">
                  <span className="led led-on" aria-hidden />
                  Challenge solved. {job.where} is back online!
                  <Burst />
                </p>
                <p className="mt-2 text-xl">
                  <strong className="font-display">{job.who}: </strong>
                  {job.thanks}
                </p>
              </div>
            )}
          </div>
          <nav aria-label="Jobs" className="mt-5 flex flex-wrap gap-3">
            {fixed && next && (
              <a className="btn whitespace-normal" href={`#${next.slug}`}>
                Next job: {next.title}
              </a>
            )}
            <a className={fixed && !next ? "btn" : "btn btn-quiet"} href="#jobs">
              Back to all the jobs
            </a>
          </nav>
        </div>
      </div>
    </article>
  );
}

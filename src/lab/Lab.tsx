"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Burst } from "@/components/Burst";
import { markDone, useProgress } from "@/lib/progress";
import { Device as Glyph, press } from "@/visuals/Device";
import { blank, challenges } from "./challenges";
import {
  addresses,
  inspect,
  maskText,
  parseIp,
  ping,
  type Device,
  type Net,
  type PingResult,
} from "./sim";

const W = 800;
const H = 480;
const INK = "var(--ink)";
const empty: Net = { devices: [], links: [], seq: 1 };
const kinds = { pc: "PC", switch: "SW", router: "R" } as const;
const prefixes = [0, 8, 16, 24, 25, 26, 30];
const vlanIds = [1, 10, 20, 30, 40, 99];

function IpField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const bad = value !== "" && parseIp(value) === null;
  return (
    <label className="block">
      <span className="block text-base font-bold">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        inputMode="decimal"
        aria-invalid={bad}
        className={`w-full rounded-md border-2 bg-surface px-2 py-1 font-mono text-base ${bad ? "border-pair-brown" : "border-ink"}`}
      />
      {bad && (
        <span className="text-sm text-warn">
          Four numbers from 0 to 255, like 192.168.1.10
        </span>
      )}
    </label>
  );
}

function MaskField({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className="block text-base font-bold">Subnet mask</span>
      <select
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full rounded-md border-2 border-ink bg-surface px-2 py-1 font-mono text-base"
      >
        {prefixes.map((p) => (
          <option key={p} value={p}>
            {maskText(p)} (/{p})
          </option>
        ))}
      </select>
    </label>
  );
}

export function Lab() {
  const progress = useProgress();
  const [net, setNet] = useState<Net>(empty);
  const [selected, setSelected] = useState<string | null>(null);
  const [cabling, setCabling] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [note, setNote] = useState("");
  const [report, setReport] = useState<string[] | null>(null);
  const [run, setRun] = useState<{ result: PingResult; step: number } | null>(
    null,
  );
  const dragging = useRef<string | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  // On a phone the bench is wider than the screen, so start in the middle, where challenges are drawn.
  useEffect(() => {
    const bench = svg.current!.parentElement!;
    bench.scrollLeft = (bench.scrollWidth - bench.clientWidth) / 2;
  }, [active]);

  const challenge = active === null ? null : challenges[active];
  const byId = (id: string) => net.devices.find((d) => d.id === id);
  const device = selected ? byId(selected) : undefined;
  const cable = net.links.find((l) => l.id === selected);
  const pcs = net.devices.filter((d) => d.kind === "pc");
  const fromId = pcs.some((p) => p.id === from) ? from : (pcs[0]?.id ?? "");
  const targets = net.devices.flatMap((d) =>
    addresses(net, d).map((ip) => ({ ip, id: d.id, name: d.name })),
  );
  // Until the learner picks a target: the challenge's goal, else another PC, else anything.
  const others = targets.filter((t) => t.id !== fromId);
  const preferred =
    others.find((t) => t.id === challenge?.to) ??
    others.find((t) => byId(t.id)!.kind === "pc") ??
    others[0];
  const toIp = targets.some((t) => t.ip === to) ? to : (preferred?.ip ?? "");

  const last = run ? run.result.path.length - 1 : 0;
  const finished = run !== null && run.step >= last;
  useEffect(() => {
    if (!run || run.step >= run.result.path.length - 1) return;
    const timer = setTimeout(() => setRun({ ...run, step: run.step + 1 }), 450);
    return () => clearTimeout(timer);
  }, [run]);

  const change = (next: Net) => {
    setNet(next);
    setRun(null);
    setNote("");
    setReport(null);
  };
  const update = (id: string, patch: Partial<Device>) =>
    change({
      ...net,
      devices: net.devices.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    });

  const load = (index: number | null) => {
    setActive(index);
    change(index === null ? empty : structuredClone(challenges[index].net));
    setSelected(null);
    setCabling(false);
    setFrom("");
    setTo("");
  };

  const add = (kind: Device["kind"]) => {
    const count = net.devices.filter((d) => d.kind === kind).length;
    const id = `d${net.seq}`;
    const spot = net.devices.length;
    const fresh = blank(
      kind,
      id,
      `${kinds[kind]}${count + 1}`,
      110 + (spot % 5) * 145,
      110 + (Math.floor(spot / 5) % 3) * 130,
    );
    change({ ...net, seq: net.seq + 1, devices: [...net.devices, fresh] });
    setSelected(id);
  };

  const connect = (a: string, b: string) => {
    setCabling(false);
    const single = [a, b]
      .map(byId)
      .find(
        (d) =>
          d!.kind === "pc" &&
          net.links.some((l) => l.a === d!.id || l.b === d!.id),
      );
    if (
      net.links.some(
        (l) => (l.a === a && l.b === b) || (l.a === b && l.b === a),
      )
    )
      return setNote("Those two are already connected.");
    if (single)
      return setNote(
        `${single.name} is a PC with one network port, and it is in use. Connect more devices through a switch.`,
      );
    change({
      ...net,
      seq: net.seq + 1,
      links: [...net.links, { id: `l${net.seq}`, a, b }],
    });
  };

  const remove = (id: string) => {
    change({
      ...net,
      devices: net.devices.filter((d) => d.id !== id),
      links: net.links.filter((l) => l.id !== id && l.a !== id && l.b !== id),
    });
    setSelected(null);
  };

  const choose = (id: string) => {
    if (cabling && selected && selected !== id && byId(selected))
      connect(selected, id);
    else setSelected(id);
  };

  const move = (e: PointerEvent) => {
    if (!dragging.current) return;
    const box = svg.current!.getBoundingClientRect();
    const x = Math.round(
      Math.min(W - 40, Math.max(40, ((e.clientX - box.left) * W) / box.width)),
    );
    const y = Math.round(
      Math.min(H - 60, Math.max(35, ((e.clientY - box.top) * H) / box.height)),
    );
    setNet({
      ...net,
      devices: net.devices.map((d) =>
        d.id === dragging.current ? { ...d, x, y } : d,
      ),
    });
  };

  const send = () => {
    const result = ping(net, fromId, toIp);
    setRun({ result, step: 0 });
    if (
      result.ok &&
      challenge &&
      fromId === challenge.from &&
      result.targetId === challenge.to
    )
      markDone(`lab/${challenge.slug}`);
  };

  const packetAt = run
    ? byId(run.result.path[Math.min(run.step, last)])
    : undefined;

  return (
    <div>
      <label className="block sm:hidden">
        <span className="block font-bold">Challenge</span>
        <select
          value={active ?? ""}
          onChange={(e) =>
            load(e.target.value === "" ? null : Number(e.target.value))
          }
          className="w-full rounded-md border-2 border-ink bg-surface px-2 py-2"
        >
          <option value="">Free build</option>
          {challenges.map((c, i) => (
            <option key={c.slug} value={i}>
              {i + 1}. {c.title}
              {progress.done.includes(`lab/${c.slug}`) ? " (solved)" : ""}
            </option>
          ))}
        </select>
      </label>
      <div className="hidden flex-wrap gap-2 sm:flex">
        <button
          aria-pressed={active === null}
          className={`btn ${active === null ? "" : "btn-quiet"}`}
          onClick={() => load(null)}
        >
          Free build
        </button>
        {challenges.map((c, i) => (
          <button
            key={c.slug}
            aria-pressed={active === i}
            className={`btn ${active === i ? "" : "btn-quiet"}`}
            onClick={() => load(i)}
          >
            <span
              className={`led mr-2 ${progress.done.includes(`lab/${c.slug}`) ? "led-on" : ""}`}
              aria-hidden
            />
            {c.title}
          </button>
        ))}
      </div>
      <div className="mt-4 max-w-[75ch]">
        {challenge ? (
          <>
            <p>{challenge.brief}</p>
            <details className="mt-1">
              <summary className="cursor-pointer font-bold">
                Show a hint
              </summary>
              <p>{challenge.hint}</p>
            </details>
          </>
        ) : (
          <p>
            Build any network you like. Add devices, drag them into place, cable
            them, give them addresses and send a ping. Or pick a challenge
            above.
          </p>
        )}
      </div>

      <div className="mt-5 grid gap-x-6 gap-y-3 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 lg:col-start-1">
          <div className="flex flex-wrap items-center gap-2">
            <button className="btn btn-quiet" onClick={() => add("pc")}>
              Add a PC
            </button>
            <button className="btn btn-quiet" onClick={() => add("switch")}>
              Add a switch
            </button>
            <button className="btn btn-quiet" onClick={() => add("router")}>
              Add a router
            </button>
          </div>

          <p className="mt-3 text-base text-muted sm:hidden">
            Swipe the bench sideways to see all of it. Drag a device to move it.
          </p>
          <div tabIndex={0} role="region" aria-label="Lab bench" className="mt-3 overflow-x-auto rounded-xl border-2 border-ink bg-surface shadow-[5px_5px_0_var(--color-ink)]">
            <svg
              ref={svg}
              viewBox={`0 0 ${W} ${H}`}
              className="block w-full max-sm:min-w-[40rem]"
              onPointerMove={move}
              onPointerUp={() => (dragging.current = null)}
              onPointerLeave={() => (dragging.current = null)}
            >
              {net.devices.length === 0 && (
                <text
                  x={W / 2}
                  y={H / 2}
                  textAnchor="middle"
                  fontSize={20}
                  fill="var(--muted)"
                >
                  The bench is empty. Add a PC to start.
                </text>
              )}
              {net.links.map((link) => {
                const a = byId(link.a)!;
                const b = byId(link.b)!;
                return (
                  <g
                    key={link.id}
                    {...press(
                      () => setSelected(link.id),
                      `Cable between ${a.name} and ${b.name}`,
                    )}
                  >
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke="transparent"
                      strokeWidth={20}
                    />
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={selected === link.id ? "#e8731a" : INK}
                      strokeWidth={selected === link.id ? 5 : 3}
                    />
                    {[
                      [a, b],
                      [b, a],
                    ].map(([end, other]) => {
                      const port = end.ports[link.id];
                      const vlan = end.vlans?.[link.id] ?? 1;
                      // What this end of the cable is set to: a router address, or a switch port's VLAN.
                      const label =
                        end.kind === "router"
                          ? port?.ip ||
                            (port?.subs?.length
                              ? `${port.subs.length} sub-interfaces`
                              : "")
                          : end.kind === "switch" && vlan !== 1
                            ? vlan === "trunk"
                              ? "trunk"
                              : `VLAN ${vlan}`
                            : "";
                      const reach = Math.min(
                        0.45,
                        (end.kind === "router" ? 80 : 62) /
                          Math.hypot(other.x - end.x, other.y - end.y),
                      );
                      return (
                        label && (
                          <text
                            key={end.id}
                            x={end.x + (other.x - end.x) * reach}
                            y={end.y + (other.y - end.y) * reach - 12}
                            textAnchor="middle"
                            fontSize={12}
                            fontFamily="var(--font-jetbrains)"
                            fill={INK}
                            stroke="var(--surface)"
                            strokeWidth={4}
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
              {net.devices.map((d) => {
                const end = finished && d.id === run.result.path[last];
                const fill = end
                  ? run.result.ok
                    ? "#2e9b57"
                    : "#7a4b2a"
                  : selected === d.id
                    ? "#e8731a"
                    : "var(--surface)";
                return (
                  <g
                    key={d.id}
                    {...press(() => choose(d.id), d.name)}
                    aria-pressed={selected === d.id}
                    onPointerDown={() => (dragging.current = d.id)}
                    style={{ touchAction: "none" }}
                  >
                    <rect
                      x={d.x - 36}
                      y={d.y - 28}
                      width={72}
                      height={86}
                      fill="transparent"
                    />
                    <Glyph
                      kind={d.kind}
                      x={d.x}
                      y={d.y}
                      label={d.name}
                      fill={fill}
                    />
                    {d.kind === "pc" && (
                      <text
                        x={d.x}
                        y={d.y + 56}
                        textAnchor="middle"
                        fontSize={12}
                        fontFamily="var(--font-jetbrains)"
                        fill={INK}
                      >
                        {d.ip || "no address"}
                      </text>
                    )}
                  </g>
                );
              })}
              {packetAt && !(finished && run!.result.ok) && (
                <circle
                  r={9}
                  fill={finished ? "#7a4b2a" : "#e8731a"}
                  stroke={INK}
                  strokeWidth={2}
                  style={{
                    transform: `translate(${packetAt.x}px, ${packetAt.y - 34}px)`,
                    transition: "transform 400ms ease-in-out",
                  }}
                />
              )}
            </svg>
          </div>
        </div>

        <aside
          key={selected}
          className="pop space-y-3 self-start rounded-xl lg:col-start-2 lg:row-span-2 lg:row-start-1 w-full border-2 border-ink bg-surface p-4 shadow-[5px_5px_0_var(--color-ink)]"
        >
          {(device || cable) && (
            <button
              className="float-right py-1 text-base font-bold underline lg:hidden"
              onClick={() => setSelected(null)}
            >
              Close
            </button>
          )}
          {!device && !cable && (
            <p>Select a device or a cable to see its settings.</p>
          )}

          {cable && (
            <>
              <h2 className="text-2xl">
                Cable {byId(cable.a)!.name} to {byId(cable.b)!.name}
              </h2>
              <button
                className="btn btn-quiet"
                onClick={() => remove(cable.id)}
              >
                Remove cable
              </button>
            </>
          )}

          {device && (
            <>
              <h2 className="text-2xl">{device.name}</h2>

              {device.kind === "switch" && (
                <>
                  <p className="text-base">
                    Ports in the same VLAN can talk to each other. A trunk
                    carries every VLAN, for links to another switch or to a
                    router.
                  </p>
                  {net.links
                    .filter((l) => l.a === device.id || l.b === device.id)
                    .map((link) => (
                      <label key={link.id} className="block">
                        <span className="block text-base font-bold">
                          Port to{" "}
                          {byId(link.a === device.id ? link.b : link.a)!.name}
                        </span>
                        <select
                          value={device.vlans?.[link.id] ?? 1}
                          onChange={(e) =>
                            update(device.id, {
                              vlans: {
                                ...device.vlans,
                                [link.id]:
                                  e.target.value === "trunk"
                                    ? "trunk"
                                    : Number(e.target.value),
                              },
                            })
                          }
                          className="w-full rounded-md border-2 border-ink bg-surface px-2 py-1 text-base"
                        >
                          {vlanIds.map((v) => (
                            <option key={v} value={v}>
                              Access, VLAN {v}
                            </option>
                          ))}
                          <option value="trunk">Trunk, all VLANs</option>
                        </select>
                      </label>
                    ))}
                </>
              )}

              {device.kind === "pc" && (
                <>
                  <IpField
                    label="IP address"
                    value={device.ip}
                    onChange={(ip) => update(device.id, { ip })}
                  />
                  <MaskField
                    value={device.prefix}
                    onChange={(prefix) => update(device.id, { prefix })}
                  />
                  <IpField
                    label="Default gateway"
                    value={device.gateway}
                    onChange={(gateway) => update(device.id, { gateway })}
                  />
                </>
              )}

              {device.kind === "router" && (
                <>
                  {net.links.filter(
                    (l) => l.a === device.id || l.b === device.id,
                  ).length === 0 && (
                    <p>
                      A router gets one port for each cable. Connect a cable to
                      set an address.
                    </p>
                  )}
                  {net.links
                    .filter((l) => l.a === device.id || l.b === device.id)
                    .map((link) => {
                      const port = device.ports[link.id] ?? {
                        ip: "",
                        prefix: 24,
                      };
                      const set = (patch: Partial<typeof port>) =>
                        update(device.id, {
                          ports: {
                            ...device.ports,
                            [link.id]: { ...port, ...patch },
                          },
                        });
                      return (
                        <fieldset
                          key={link.id}
                          className="space-y-2 border-t border-line pt-2"
                        >
                          <legend className="font-bold">
                            Port to{" "}
                            {byId(link.a === device.id ? link.b : link.a)!.name}
                          </legend>
                          <IpField
                            label="IP address"
                            value={port.ip}
                            onChange={(ip) => set({ ip })}
                          />
                          <MaskField
                            value={port.prefix}
                            onChange={(prefix) => set({ prefix })}
                          />
                          {(port.subs ?? []).map((s, i) => {
                            const setSub = (patch: Partial<typeof s>) =>
                              set({
                                subs: port.subs!.map((old, j) =>
                                  j === i ? { ...old, ...patch } : old,
                                ),
                              });
                            return (
                              <fieldset
                                key={i}
                                className="space-y-2 rounded-md bg-panel p-2"
                              >
                                <legend className="sr-only">
                                  Sub-interface {i + 1}
                                </legend>
                                <label className="block">
                                  <span className="block text-base font-bold">
                                    Sub-interface for VLAN
                                  </span>
                                  <select
                                    value={s.vlan}
                                    onChange={(e) =>
                                      setSub({ vlan: Number(e.target.value) })
                                    }
                                    className="w-full rounded-md border-2 border-ink bg-surface px-2 py-1 text-base"
                                  >
                                    {vlanIds.slice(1).map((v) => (
                                      <option key={v}>{v}</option>
                                    ))}
                                  </select>
                                </label>
                                <IpField
                                  label="IP address"
                                  value={s.ip}
                                  onChange={(ip) => setSub({ ip })}
                                />
                                <MaskField
                                  value={s.prefix}
                                  onChange={(prefix) => setSub({ prefix })}
                                />
                                <button
                                  className="text-base font-bold underline"
                                  onClick={() =>
                                    set({
                                      subs: port.subs!.filter(
                                        (_, j) => j !== i,
                                      ),
                                    })
                                  }
                                >
                                  Remove sub-interface
                                </button>
                              </fieldset>
                            );
                          })}
                          <button
                            className="text-base font-bold underline"
                            onClick={() =>
                              set({
                                subs: [
                                  ...(port.subs ?? []),
                                  {
                                    vlan:
                                      [10, 20, 30, 40, 99].find(
                                        (v) =>
                                          !port.subs?.some((s) => s.vlan === v),
                                      ) ?? 10,
                                    ip: "",
                                    prefix: 24,
                                  },
                                ],
                              })
                            }
                          >
                            Add a sub-interface
                          </button>
                        </fieldset>
                      );
                    })}

                  <div className="space-y-2 border-t border-line pt-2">
                    <p className="font-bold">Static routes</p>
                    {device.routes.length === 0 && (
                      <p className="text-base text-muted">
                        None. This router knows only the networks on its ports.
                      </p>
                    )}
                    {device.routes.map((route, i) => {
                      const set = (patch: Partial<typeof route>) =>
                        update(device.id, {
                          routes: device.routes.map((r, j) =>
                            j === i ? { ...r, ...patch } : r,
                          ),
                        });
                      return (
                        <fieldset
                          key={i}
                          className="space-y-2 rounded-md bg-panel p-2"
                        >
                          <legend className="sr-only">Route {i + 1}</legend>
                          <IpField
                            label="To network"
                            value={route.net}
                            onChange={(v) => set({ net: v })}
                          />
                          <MaskField
                            value={route.prefix}
                            onChange={(prefix) => set({ prefix })}
                          />
                          <IpField
                            label="Next hop"
                            value={route.via}
                            onChange={(via) => set({ via })}
                          />
                          <button
                            className="text-base font-bold underline"
                            onClick={() =>
                              update(device.id, {
                                routes: device.routes.filter((_, j) => j !== i),
                              })
                            }
                          >
                            Remove route
                          </button>
                        </fieldset>
                      );
                    })}
                    <button
                      className="btn btn-quiet"
                      onClick={() =>
                        update(device.id, {
                          routes: [
                            ...device.routes,
                            { net: "", prefix: 24, via: "" },
                          ],
                        })
                      }
                    >
                      Add a route
                    </button>
                  </div>
                </>
              )}

              <div className="flex flex-wrap gap-2 border-t border-line pt-3">
                <button
                  className={`btn ${cabling ? "" : "btn-quiet"}`}
                  aria-pressed={cabling}
                  onClick={() => setCabling(!cabling)}
                >
                  {cabling ? "Now select the other device" : "Connect a cable"}
                </button>
                <button
                  className="btn btn-quiet"
                  onClick={() => remove(device.id)}
                >
                  Delete {device.name}
                </button>
              </div>
            </>
          )}
        </aside>

        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          <div className="flex flex-wrap items-end gap-3">
            <label>
              <span className="block text-base font-bold">Ping from</span>
              <select
                value={fromId}
                onChange={(e) => setFrom(e.target.value)}
                className="rounded-md border-2 border-ink bg-surface px-2 py-2"
              >
                {pcs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="block text-base font-bold">to</span>
              <select
                value={toIp}
                onChange={(e) => setTo(e.target.value)}
                className="rounded-md border-2 border-ink bg-surface px-2 py-2"
              >
                {targets.map((t) => (
                  <option key={`${t.id}${t.ip}`} value={t.ip}>
                    {t.name} ({t.ip})
                  </option>
                ))}
              </select>
            </label>
            <button
              className="btn"
              disabled={!fromId || !toIp || (run !== null && !finished)}
              onClick={send}
            >
              Send ping
            </button>
            <button
              className="btn btn-quiet"
              disabled={net.devices.length === 0}
              onClick={() => {
                // In a challenge the goal itself is checked too, so a missing route shows up.
                const goal =
                  challenge && byId(challenge.from) && byId(challenge.to)
                    ? ping(
                        net,
                        challenge.from,
                        byId(challenge.to)!.ip || "0.0.0.0",
                      )
                    : null;
                setReport([
                  ...inspect(net),
                  ...(goal && !goal.ok
                    ? [`The goal is not reached yet. ${goal.why}`]
                    : []),
                ]);
              }}
            >
              Check my network
            </button>
          </div>
          <p role="status" className="mt-3 min-h-[4.5em]">
            {note}
            {!note &&
              !run &&
              (!fromId || !toIp) &&
              "To ping you need a PC to send from and a device with an address to send to."}
            {run && !finished && "Packet on its way."}
            {finished && (
              <>
                <strong>
                  {run.result.ok ? "Ping succeeded." : "Ping failed."}
                </strong>{" "}
                {run.result.why}
                {run.result.ok &&
                  challenge &&
                  progress.done.includes(`lab/${challenge.slug}`) && (
                    <span className="pop relative ml-2 inline-flex items-center gap-2 rounded-full border-2 border-ink bg-surface px-3 font-bold">
                      <span className="led led-on" aria-hidden />
                      Challenge solved
                      <Burst />
                    </span>
                  )}
              </>
            )}
          </p>
          {report && (
            <div
              role="status"
              className="pop mt-2 rounded-xl border-2 border-ink bg-surface p-4"
            >
              {report.length === 0 ? (
                <p className="flex items-center gap-2 font-bold">
                  <span className="led led-on" aria-hidden />
                  No problems found.
                  {challenge ? " The challenge's goal is reached." : ""}
                </p>
              ) : (
                <>
                  <p className="font-bold">
                    {report.length} {report.length === 1 ? "thing" : "things"}{" "}
                    to fix
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {report.map((line) => (
                      <li
                        key={line}
                        className="border-l-8 border-pair-brown bg-panel px-3 py-1.5"
                      >
                        {line}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

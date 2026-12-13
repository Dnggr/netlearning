"use client";
import { useId, useState } from "react";

type Rule = "all" | "office" | "none";
type Port = { port: number; name: string; running: boolean; rule: Rule };

const start: Port[] = [
  { port: 22, name: "SSH: remote administration", running: true, rule: "all" },
  { port: 23, name: "Telnet: remote login with no encryption", running: true, rule: "all" },
  { port: 80, name: "HTTP: the website", running: true, rule: "all" },
  { port: 443, name: "HTTPS: the website, encrypted", running: true, rule: "all" },
  { port: 3306, name: "MySQL: the database", running: true, rule: "all" },
  { port: 3389, name: "Remote desktop", running: true, rule: "all" },
];

const RULES: [Rule, string][] = [
  ["all", "Anyone"],
  ["office", "Office only"],
  ["none", "Nobody"],
];

// What a stranger on the internet finds when they knock on this port.
function outside(p: Port): "open" | "filtered" | "closed" {
  if (p.rule !== "all") return "filtered";
  return p.running ? "open" : "closed";
}

// What is still wrong with the way this port is set up, if anything.
function advice(p: Port): string | null {
  const view = outside(p);
  if (p.port === 23 && p.running) return "Telnet sends passwords as readable text. Blocking it is not enough: switch the service off and use SSH.";
  if (p.port === 3306 && view === "open") return "A database should never face the internet. Only the web server on this same machine needs it, so block it for everybody.";
  if (p.port === 3306 && p.rule === "office") return "Better, but nobody in the office needs to reach the database directly either. Block it for everybody.";
  if (p.port === 3306 && !p.running) return "The website stores its data here, so the database has to keep running. Leave it on and let the firewall hide it.";
  if (p.port === 3389 && p.running) return "Nothing on a Linux web server needs remote desktop. A service nobody uses is pure risk: switch it off.";
  if (p.port === 22 && view === "open") return "Bots try passwords on every open port 22 on the internet, all day. Allow SSH from the office only.";
  if (p.port === 22 && (!p.running || p.rule === "none")) return "You administer this server over SSH. Without it you are locked out. Keep it running and allow it from the office.";
  if ((p.port === 80 || p.port === 443) && view !== "open") return "This is a public website. Visitors need to reach it, so this port has to be open to anyone.";
  return null;
}

const VIEW = {
  open: { label: "open", style: "bg-pair-brown text-on-brown" },
  filtered: { label: "no answer", style: "bg-pair-green text-on-green" },
  closed: { label: "closed", style: "bg-pair-green text-on-green" },
};

// A server seen from the internet: switch services off and tighten the firewall until only the website shows.
export function Exposure() {
  const [ports, setPorts] = useState(start);
  const group = useId();
  const change = (port: number, patch: Partial<Port>) => setPorts(ports.map((p) => (p.port === port ? { ...p, ...patch } : p)));
  const open = ports.filter((p) => outside(p) === "open");
  const problems = ports.filter((p) => advice(p)).length;

  return (
    <div>
      <p className="font-bold">This web server has just been switched on. Every open port is a door a stranger can try. Close everything the public does not need.</p>

      <div className="mt-3 grid gap-2">
        {ports.map((p) => {
          const view = outside(p);
          const tip = advice(p);
          return (
            <div key={p.port} className={`rounded-lg border-2 border-ink px-3 py-2 ${tip ? "bg-surface" : "bg-pair-green/15"}`}>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <p className="min-w-40 flex-1 font-bold">
                  <span className="font-mono">{p.port}</span> <span className="font-normal">{p.name}</span>
                </p>
                <label className="flex cursor-pointer items-center gap-2 text-base">
                  <input type="checkbox" checked={p.running} onChange={() => change(p.port, { running: !p.running })} className="h-5 w-5 accent-[#2e9b57]" />
                  Service running
                </label>
                <fieldset className="flex items-center gap-1 text-base">
                  <legend className="sr-only">Firewall lets in, for port {p.port}</legend>
                  <span aria-hidden className="mr-1 text-muted">
                    Firewall lets in
                  </span>
                  {RULES.map(([rule, label]) => (
                    <label key={rule} className={`cursor-pointer rounded-md border-2 px-2 py-0.5 font-bold has-focus-visible:outline-3 has-focus-visible:outline-pair-blue ${p.rule === rule ? "border-ink bg-ink text-on-ink" : "border-line bg-surface"}`}>
                      <input type="radio" name={`${group}-${p.port}`} checked={p.rule === rule} onChange={() => change(p.port, { rule })} className="sr-only" />
                      {label}
                    </label>
                  ))}
                </fieldset>
                <p className="ml-auto text-base">
                  <span className="text-muted">From the internet: </span>
                  <span key={view} className={`pop inline-block rounded px-2 py-0.5 font-mono font-bold ${VIEW[view].style}`}>
                    {VIEW[view].label}
                  </span>
                </p>
              </div>
              {tip && <p className="mt-1 border-l-4 border-pair-brown pl-3 text-base">{tip}</p>}
            </div>
          );
        })}
      </div>

      <div role="status" className={`mt-3 border-l-8 bg-panel px-4 py-3 ${problems ? "border-pair-orange" : "border-pair-green"}`}>
        <p className="font-display text-2xl font-bold">
          {open.length} door{open.length === 1 ? "" : "s"} open to the internet
        </p>
        <p>
          {problems ? (
            `${problems} thing${problems === 1 ? "" : "s"} still to fix. Read the note under each port.`
          ) : (
            <>
              <strong>That is a hardened server.</strong> Two public doors for the website, one private door for the administrators, and nothing else running that does not need to. The set of doors a stranger can try is called the <strong>attack surface</strong>, and you have just made it as small as this job allows.
            </>
          )}
        </p>
      </div>
      <button className="btn btn-quiet mt-3 text-base" onClick={() => setPorts(start)}>
        Start again
      </button>
    </div>
  );
}

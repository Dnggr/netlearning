"use client";
import { useEffect, useRef, useState } from "react";
import { QuestionCard } from "@/components/QuestionCard";
import type { Question } from "@/content/types";
import { maskText, parseIp, sameNet } from "@/lab/sim";

// A pretend PC on a pretend network. `up` lists the addresses that answer.
export type Scenario = {
  ticket?: string;
  notes?: string;
  ip: string;
  prefix: number;
  gateway: string;
  dns: string;
  dhcp: boolean;
  up: string[];
  names: Record<string, string>;
  dnsWorks: boolean;
  diagnosis?: Question;
};

const lookupFailed = (name: string) => [`Ping request could not find host ${name}. Please check the name and try again.`];

function pingLines(s: Scenario, target: string): string[] {
  const own = parseIp(s.ip)!;
  const ip = parseIp(target)!;
  const local = sameNet(own, ip, s.prefix);
  const head = `Pinging ${target} with 32 bytes of data:`;
  const four = (line: string) => [head, line, line, line, line];
  const stats = (received: number) => ["", `Packets: Sent = 4, Received = ${received}, Lost = ${4 - received} (${(4 - received) * 25}% loss)`];

  if (target === s.ip || target.startsWith("127."))
    return [...four(`Reply from ${target}: bytes=32 time<1ms TTL=128`), ...stats(4)];
  if (!local && !s.gateway) return [head, "PING: transmit failed. General failure.", ...stats(0)];
  if ((local && !s.up.includes(target)) || (!local && !s.up.includes(s.gateway)))
    return [...four(`Reply from ${s.ip}: Destination host unreachable.`), ...stats(0)];
  if (!s.up.includes(target)) return [...four("Request timed out."), ...stats(0)];
  return [...four(`Reply from ${target}: bytes=32 time=${local ? 1 : 18}ms TTL=${local ? 64 : 117}`), ...stats(4)];
}

function run(s: Scenario, input: string): string[] {
  const [command, arg = ""] = input.trim().toLowerCase().split(/\s+/);
  const resolve = (name: string) => (parseIp(name) !== null ? name : s.dnsWorks ? s.names[name] : undefined);

  if (command === "help")
    return ["ipconfig            show this PC's network settings", "ping <target>       test whether a device answers", "tracert <target>    show each router on the way", "nslookup <name>     ask DNS for the address of a name"];

  if (command === "ipconfig")
    return [
      "Ethernet adapter:",
      `   DHCP Enabled. . . . . . . . : ${s.dhcp ? "Yes" : "No"}`,
      `   ${s.ip.startsWith("169.254.") ? "Autoconfiguration IPv4 Address" : "IPv4 Address. . . . . . . . . ."}: ${s.ip}`,
      `   Subnet Mask . . . . . . . . : ${maskText(s.prefix)}`,
      `   Default Gateway . . . . . . : ${s.gateway}`,
      `   DNS Servers . . . . . . . . : ${s.dns}`,
    ];

  if (!arg && ["ping", "tracert", "traceroute", "nslookup"].includes(command)) return [`Usage: ${command} <target>, for example ${command} example.com`];

  if (command === "ping") {
    const target = resolve(arg);
    return target ? pingLines(s, target) : lookupFailed(arg);
  }

  if (command === "tracert" || command === "traceroute") {
    const target = resolve(arg);
    if (!target) return [`Unable to resolve target system name ${arg}.`];
    const lines = [`Tracing route to ${arg}:`, ""];
    const local = sameNet(parseIp(s.ip)!, parseIp(target)!, s.prefix);
    const lost = (n: number) => `  ${n}     *        *        *     Request timed out.`;
    if (local) lines.push(s.up.includes(target) ? `  1     1 ms     1 ms     1 ms  ${target}` : lost(1));
    else if (!s.up.includes(s.gateway)) lines.push(lost(1), "", "The first hop, your default gateway, never answered.");
    else if (!s.up.includes(target)) lines.push(`  1     1 ms     1 ms     1 ms  ${s.gateway}`, lost(2), lost(3));
    else lines.push(`  1     1 ms     1 ms     1 ms  ${s.gateway}`, "  2    11 ms    12 ms    11 ms  100.64.0.1", `  3    18 ms    17 ms    18 ms  ${target}`, "", "Trace complete.");
    return lines;
  }

  if (command === "nslookup") {
    if (!s.dnsWorks) return ["DNS request timed out.", "    timeout was 2 seconds.", `*** Request to ${s.dns || "the DNS server"} timed-out`];
    if (!s.names[arg]) return [`*** ${s.dns} can't find ${arg}: Non-existent domain`];
    return [`Server:  ${s.dns}`, "", `Name:    ${arg}`, `Address: ${s.names[arg]}`];
  }

  return [`'${command}' is not recognized as a command. Type help to see what you can run.`];
}

export function Terminal({ scenario }: { scenario: Scenario }) {
  const [history, setHistory] = useState<{ input: string; output: string[] }[]>([]);
  const [input, setInput] = useState("");
  const screen = useRef<HTMLDivElement>(null);
  const suggestions = ["ipconfig", `ping ${scenario.gateway || "192.168.1.1"}`, "ping 8.8.8.8", "ping example.com", "nslookup example.com", "tracert 8.8.8.8"];

  useEffect(() => {
    screen.current!.scrollTop = screen.current!.scrollHeight;
  }, [history]);

  const submit = (text: string) => {
    if (!text.trim()) return;
    setHistory([...history, { input: text, output: run(scenario, text) }]);
    setInput("");
  };

  return (
    <div>
      {scenario.ticket && (
        <blockquote className="mb-4 border-l-8 border-pair-orange pl-4">
          <p className="text-xl">{scenario.ticket}</p>
          {scenario.notes && <p className="mt-1 text-base text-muted">{scenario.notes}</p>}
        </blockquote>
      )}

      <div ref={screen} role="log" aria-label="Command output" className="h-72 overflow-y-auto rounded-t-lg border-2 border-b-0 border-ink bg-[#0b1220] p-3 font-mono text-sm whitespace-pre-wrap text-white">
        {history.length === 0 && <p className="text-[#c3cfdb]">Type a command below, or select one of the suggestions. Try ipconfig first.</p>}
        {history.map((entry, i) => (
          <div key={i} className="pop mb-3">
            <p className="text-pair-orange">C:\&gt; {entry.input}</p>
            {entry.output.map((line, j) => (
              <p key={j} className="min-h-[1.2em]">
                {line}
              </p>
            ))}
          </div>
        ))}
      </div>
      <form
        className="flex rounded-b-lg border-2 border-ink bg-surface"
        onSubmit={(e) => {
          e.preventDefault();
          submit(input);
        }}
      >
        <label className="flex flex-1 items-center gap-2 px-3 font-mono">
          <span aria-hidden className="flex-none whitespace-nowrap">C:\&gt;</span>
          <span className="sr-only">Command</span>
          <input value={input} onChange={(e) => setInput(e.target.value)} autoCapitalize="off" autoCorrect="off" spellCheck={false} className="w-full min-w-0 py-2 outline-none" />
        </label>
        <button className="btn btn-flat rounded-none rounded-br-md">Run</button>
      </form>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {suggestions.map((s) => (
          <button key={s} className="cursor-pointer rounded-md border-2 border-line bg-surface px-3 py-2 font-mono text-sm transition-transform hover:-translate-y-0.5 hover:border-ink" onClick={() => submit(s)}>
            {s}
          </button>
        ))}
      </div>

      {scenario.diagnosis && (
        <div className="mt-6 border-t-2 border-ink pt-4">
          <QuestionCard question={scenario.diagnosis} retry />
        </div>
      )}
    </div>
  );
}

"use client";
import { useId, useRef, useState } from "react";
import { Burst } from "@/components/Burst";
import { markDone, useProgress } from "@/lib/progress";
import { rich } from "@/lib/rich";
import type { Item, Report } from "./plan";
import type { Job } from "./types";

type State = { at: "idle" } | { at: "busy"; name: string } | { at: "error"; text: string } | { at: "done"; name: string; report: Report; xml: Uint8Array; run: number };

// Everything happens here, in the browser. The converter only loads when a file is chosen.
async function check(job: Job, file: File): Promise<{ report: Report; xml: Uint8Array } | string> {
  if (/\.pka$/i.test(file.name)) return "This is a .pka activity file. Build the network in a normal file and save it as .pkt.";
  if (!/\.pkt$/i.test(file.name)) return "Choose the .pkt file that you saved from Packet Tracer.";
  const [{ convert }, { ConversionError }, { readNet }, { mark }, { MAX_INPUT_BYTES, MAX_INPUT_MB }] = await Promise.all([import("./convert/convert"), import("./convert/errors"), import("./read"), import("./plan"), import("./convert/validate")]);
  if (file.size > MAX_INPUT_BYTES) return `This file is larger than ${MAX_INPUT_MB} MB. These activities make small files, so check that it is the right one.`;
  try {
    const { xml } = await convert(new Uint8Array(await file.arrayBuffer()));
    return { report: mark(job, readNet(new TextDecoder().decode(xml))), xml };
  } catch (e) {
    return e instanceof ConversionError ? `${e.userMessage} (${e.code})` : "The file opened, but there is no network in it that this page can read.";
  }
}

function Problem({ item, first, waiting }: { item: Item; first: boolean; waiting: number }) {
  return (
    <li className={`rounded-xl border-2 border-ink bg-surface p-4 sm:p-5 ${first ? "shadow-[5px_5px_0_var(--color-pair-orange)]" : ""}`}>
      {first && <p className="mb-1 font-bold text-warn">Start here</p>}
      <h4 className="font-display text-xl font-bold">{rich(item.title)}</h4>
      <dl className="mt-3 space-y-3">
        <div>
          <dt className="text-base font-bold text-muted">What is wrong</dt>
          <dd>
            Your file has: <code className="code">{item.found}</code>
          </dd>
          <dd className="mt-1">
            It should be: <code className="code">{item.want}</code>
          </dd>
          {item.note && <dd className="mt-1">{rich(item.note)}</dd>}
        </div>
        <div>
          <dt className="text-base font-bold text-muted">How to fix it</dt>
          <dd>
            {item.fix[0] === "configure terminal" ? (
              <pre tabIndex={0} aria-label="Commands" className="mt-1 overflow-x-auto rounded-lg bg-[#0b1220] px-4 py-3 font-mono text-[0.9rem] leading-relaxed text-white">
                {["enable", ...item.fix].join("\n")}
              </pre>
            ) : (
              item.fix.join(" ")
            )}
          </dd>
        </div>
        <div>
          <dt className="text-base font-bold text-muted">What else it breaks</dt>
          <dd>{rich(item.breaks)}</dd>
          {waiting > 0 && <dd className="mt-1 font-bold">{waiting} other checks have to wait until this is fixed.</dd>}
        </div>
      </dl>
    </li>
  );
}

export function PacketCheck({ job, step }: { job: Job; step: number }) {
  const [state, setState] = useState<State>({ at: "idle" });
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const latest = useRef(0);
  const id = useId();
  const done = useProgress().done.includes(`packet/${job.slug}`);

  const take = async (file: File | undefined) => {
    if (!file) return;
    // A second file may be dropped while the first is still being read. Only the last one counts.
    const run = ++latest.current;
    setState({ at: "busy", name: file.name });
    // Give the browser a moment to show that it is working.
    await new Promise((r) => setTimeout(r, 50));
    const result = await check(job, file).catch(() => "Something went wrong while reading the file. Try again.");
    if (run !== latest.current) return;
    if (typeof result === "string") return setState({ at: "error", text: result });
    if (result.report.done) markDone(`packet/${job.slug}`);
    setState({ at: "done", name: file.name, run, ...result });
  };

  const saveXml = (xml: Uint8Array) => {
    const url = URL.createObjectURL(new Blob([xml as Uint8Array<ArrayBuffer>], { type: "application/xml" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${job.slug}.xml`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const report = state.at === "done" ? state.report : undefined;
  const by = (s: Item["state"]) => report?.items.filter((i) => i.state === s) ?? [];
  const [wrong, waiting, unknown, right] = [by("fail"), by("waiting"), by("unknown"), by("pass")];
  // Checks that wait for a missing device belong to the problem of that device.
  const waitsFor = (item: Item) => (item.layer ? 0 : waiting.filter((w) => w.devs.some((d) => item.title === `${d} is in the file`)).length);

  return (
    <section aria-labelledby={id} className="space-y-4">
      <h2 id={id} className="text-3xl">
        {step}. Check my work
      </h2>
      <p>Save your network in Packet Tracer as a .pkt file and drop it here. {done && <strong>You have done this one already.</strong>}</p>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          void take(e.dataTransfer.files[0]);
        }}
        className={`rounded-xl border-2 border-dashed border-ink p-6 text-center ${over ? "bg-panel" : "bg-surface"}`}
      >
        <input
          ref={input}
          type="file"
          accept=".pkt"
          className="sr-only"
          tabIndex={-1}
          aria-label="Your .pkt file"
          onChange={(e) => {
            void take(e.target.files?.[0]);
            // So that the same file can be chosen again after a repair.
            e.target.value = "";
          }}
        />
        <button className="btn text-xl" disabled={state.at === "busy"} onClick={() => input.current?.click()}>
          {state.at === "busy" ? "Checking..." : report ? "Check it again" : "Choose my .pkt file"}
        </button>
        <p className="mt-4 text-base text-muted">Your file stays in this browser. It is not sent anywhere.</p>
      </div>

      <div role="status">
        {state.at === "error" && <p className="border-l-8 border-pair-brown bg-surface px-5 py-4 font-bold">{state.text}</p>}
        {state.at === "done" && report && (
          <div key={state.run} className={`rise relative border-l-8 bg-surface px-5 py-4 ${report.done ? "border-pair-green" : "border-pair-orange"}`}>
            <p className="font-display text-2xl font-bold">
              {report.done ? "All correct. Job done!" : wrong.length ? `${wrong.length} ${wrong.length === 1 ? "thing" : "things"} to fix` : "Nothing wrong found, but too much could not be read"}
            </p>
            <p>
              {report.passed} of {report.total} checks passed in {state.name}.
            </p>
            {report.done && <Burst />}
          </div>
        )}
      </div>

      {report && state.at === "done" && (
        <div className="space-y-6">
          {wrong.length > 0 && (
            <div>
              <h3 className="text-2xl">To fix, in this order</h3>
              <p className="mb-3 text-base text-muted">Cables come first, then VLANs, addresses, routes and rules, and PCs last. Fix the first one and check again: others may go away with it.</p>
              <ol className="space-y-4">
                {wrong.map((item, i) => (
                  <Problem key={item.id} item={item} first={i === 0} waiting={waitsFor(item)} />
                ))}
              </ol>
            </div>
          )}
          {report.unsaved.length > 0 && (
            <p className="border-l-8 border-pair-blue bg-surface px-5 py-4">
              <strong>Not saved on the device: {report.unsaved.join(", ")}.</strong> This does not count against you, but after a restart the settings are gone. Type <code className="code">copy running-config startup-config</code> on each.
            </p>
          )}
          {unknown.length > 0 && (
            <details className="rounded-lg border-2 border-ink bg-surface">
              <summary className="cursor-pointer px-4 py-3 font-bold">{unknown.length} could not be read, so check them yourself</summary>
              <ul className="list-disc space-y-1 px-4 pb-4 pl-10">
                {unknown.map((i) => (
                  <li key={i.id}>
                    {rich(i.title)}: <code className="code">{i.want}</code>
                  </li>
                ))}
              </ul>
            </details>
          )}
          {right.length > 0 && (
            <details className="rounded-lg border-2 border-ink bg-surface">
              <summary className="cursor-pointer px-4 py-3 font-bold">{right.length} correct</summary>
              <ul className="space-y-1 px-4 pb-4">
                {right.map((i) => (
                  <li key={i.id} className="flex gap-3">
                    <span className="led led-on mt-2 flex-none" aria-hidden />
                    <span>{rich(i.title)}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
          <button className="btn btn-quiet" onClick={() => saveXml(state.xml)}>
            Download the XML
          </button>
          <p className="text-base text-muted">The XML holds your device settings, and passwords can be in it. Look before you share it.</p>
        </div>
      )}
      <p className="text-base text-muted">
        This checks the settings in your file. It can not send a ping, so do the tests above as well. The checker is new: if it says something is wrong and you are sure it is right, trust your ping. Not made or approved by Cisco.{" "}
        <a href="/packet-tracer-notice.txt" className="underline underline-offset-4">
          Licence notice
        </a>
      </p>
    </section>
  );
}

"use client";
import { useState } from "react";
import { Burst } from "@/components/Burst";
import { rich } from "@/lib/rich";

// A piece of a document. With `bad` it is something the learner should catch; with `fine` it is
// selectable but harmless, so the dangerous parts are not the only ones that can be pressed.
export type Piece = string | { text: string; bad: string } | { text: string; fine: string };
export type SpotterProps = {
  intro: string;
  title: string; // shown in the bar above the document, like a window title
  lines: Piece[][]; // an empty line is a gap
  mono?: boolean; // config files and command output
  found: string; // said when everything has been caught
};

// A document with problems hidden in it. The learner presses whatever looks wrong.
export function Spotter({ intro, title, lines, mono, found }: SpotterProps) {
  const [seen, setSeen] = useState<string[]>([]); // "line.piece" of every part pressed so far
  const [last, setLast] = useState<string | null>(null);
  const [gaveUp, setGaveUp] = useState(false);

  const flags = lines.flatMap((line, l) => line.flatMap((piece, p) => (typeof piece !== "string" && "bad" in piece ? [`${l}.${p}`] : [])));
  const caught = flags.filter((key) => seen.includes(key)).length;
  const all = caught === flags.length;
  const pieceAt = (key: string) => {
    const [l, p] = key.split(".").map(Number);
    return lines[l][p] as Exclude<Piece, string>;
  };
  const lastPiece = last ? pieceAt(last) : null;

  return (
    <div>
      <p className="font-bold">{intro}</p>
      <div className="mt-2 flex items-center gap-3">
        <p className="font-display text-xl font-bold">
          {caught} of {flags.length} found
        </p>
        <p className="flex gap-1" aria-hidden>
          {flags.map((key) => (
            <span key={key} className={`led ${seen.includes(key) ? "led-on" : ""}`} />
          ))}
        </p>
      </div>

      <div className="mt-3 overflow-hidden rounded-lg border-2 border-ink bg-surface">
        <p className="border-b-2 border-ink bg-panel px-3 py-1.5 font-mono text-sm font-bold">{title}</p>
        <div className={`px-3 py-3 ${mono ? "overflow-x-auto font-mono text-sm" : ""}`}>
          {lines.map((line, l) => (
            <p key={l} className={`${mono ? "min-w-max whitespace-pre" : ""} ${line.length ? "py-0.5" : "h-4"}`}>
              {line.map((piece, p) => {
                if (typeof piece === "string") return <span key={p}>{piece}</span>;
                const key = `${l}.${p}`;
                const bad = "bad" in piece;
                const shown = seen.includes(key) || (gaveUp && bad);
                return (
                  <button
                    key={p}
                    aria-pressed={seen.includes(key)}
                    onClick={() => {
                      if (!seen.includes(key)) setSeen([...seen, key]);
                      setLast(key);
                    }}
                    className={`cursor-pointer rounded px-1 text-left underline decoration-dotted decoration-2 underline-offset-4 transition-colors ${mono ? "whitespace-pre" : ""} ${
                      shown ? (bad ? "bg-pair-brown text-on-brown decoration-transparent" : "bg-pair-green/25 decoration-transparent") : "decoration-line hover:bg-panel"
                    } ${last === key ? "ring-2 ring-ink" : ""}`}
                  >
                    {piece.text}
                  </button>
                );
              })}
            </p>
          ))}
        </div>
      </div>

      <div role="status" className="mt-3 min-h-[6em]">
        {lastPiece && (
          <p key={last} className={`pop border-l-8 bg-panel px-4 py-3 ${"bad" in lastPiece ? "border-pair-brown" : "border-pair-green"}`}>
            <strong>{"bad" in lastPiece ? "Well spotted." : "That part is fine."}</strong> {rich("bad" in lastPiece ? lastPiece.bad : lastPiece.fine)}
          </p>
        )}
        {!lastPiece && <p className="text-base text-muted">Press any underlined part that looks wrong to you. Some of them are perfectly innocent.</p>}
        {all && (
          <p className="pop relative mt-2 w-fit font-bold">
            <span className="led led-on mr-2" aria-hidden />
            {found}
            {!gaveUp && <Burst />}
          </p>
        )}
      </div>
      {!all && (
        <button
          className="btn btn-quiet mt-1 text-base"
          onClick={() => {
            setGaveUp(true);
            setSeen([...new Set([...seen, ...flags])]);
            setLast(null);
          }}
        >
          Show me what I missed
        </button>
      )}
      {gaveUp && all && <p className="mt-2 text-base text-muted">Press any highlighted part to read why it matters.</p>}
    </div>
  );
}

"use client";
import { useState } from "react";
import { Burst } from "@/components/Burst";
import { CHANNELS, clashes, filmSizes, PICTURE, playFilm, QR_CORNERS, rowsRight, scanCode } from "./explorer";

// The three toys of Mission 7. The rules are in explorer.ts.

// Read a code of ones and zeros and colour in the squares.
export function Pixels() {
  const blank = () => PICTURE.map((row) => [...row].map(() => false));
  const [on, setOn] = useState(blank);
  const right = rowsRight(on);
  const done = right === PICTURE.length;
  return (
    <div>
      <p className="font-bold">Tap a square to colour it in. 1 is coloured in, 0 is blank.</p>
      <div className="mt-4 w-full max-w-md space-y-1">
        {PICTURE.map((row, r) => (
          <div key={r} role="group" aria-label={`Row ${r + 1}, code ${[...row].join(" ")}`} className="flex items-center gap-2">
            <code className="w-[5.2em] flex-none text-base" aria-hidden>
              {row}
            </code>
            <div className="grid flex-1 grid-cols-7 gap-1">
              {[...row].map((_, c) => (
                <button
                  key={c}
                  aria-label={`Row ${r + 1}, square ${c + 1}`}
                  aria-pressed={on[r][c]}
                  className={`aspect-square cursor-pointer rounded border-2 border-ink ${on[r][c] ? "bg-pair-orange" : "bg-surface"}`}
                  onClick={() => setOn(on.map((line, i) => (i === r ? line.map((v, j) => (j === c ? !v : v)) : line)))}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <p role="status" className={`relative mt-4 w-fit ${done ? "pop font-bold" : ""}`}>
        {done ? "It is a heart! You read the code just like a screen does." : `${right} of ${PICTURE.length} rows match the code.`}
        {done && <Burst />}
      </p>
      <button className="btn btn-quiet mt-4" onClick={() => setOn(blank())}>
        Start again
      </button>
    </div>
  );
}

function Options({ title, names, value, onPick }: { title: string; names: string[]; value: number; onPick: (i: number) => void }) {
  return (
    <fieldset className="mt-4 first:mt-0">
      <legend className="font-bold">{title}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {names.map((name, i) => (
          <button key={name} aria-pressed={value === i} className={`cursor-pointer rounded-lg border-2 border-ink px-3 py-2 ${value === i ? "bg-pair-blue font-bold text-on-blue" : "bg-surface"}`} onClick={() => onPick(i)}>
            {name}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

const WAITS = [0, 2, 4];

// Pick a picture size and how long to fill the jar, then see which seconds play.
export function FilmJar() {
  const [size, setSize] = useState(1);
  const [wait, setWait] = useState(0);
  const [shown, setShown] = useState(false);
  const plays = playFilm(WAITS[wait], filmSizes[size].need);
  const stops = plays.filter((ok) => !ok).length;
  const pick = (set: (i: number) => void) => (i: number) => {
    set(i);
    setShown(false);
  };
  return (
    <div>
      <p className="mb-4">Watch out: the Wi-Fi will drop in seconds 5 and 6!</p>
      <Options title="1. How big is the picture?" names={filmSizes.map((s) => s.name)} value={size} onPick={pick(setSize)} />
      <Options title="2. How long do you fill the jar first?" names={WAITS.map((w) => (w ? `${w} seconds` : "Not at all"))} value={wait} onPick={pick(setWait)} />
      <button className="btn mt-5" onClick={() => setShown(true)}>
        Play the film
      </button>
      <div role="status" className="mt-5 min-h-[10em]">
        {shown && (
          <>
            <ol className="grid grid-cols-5 gap-2">
              {plays.map((ok, i) => (
                <li key={i} className={`rounded-lg border-2 bg-surface py-2 text-center text-base ${ok ? "border-pair-green" : "border-dashed border-pair-brown font-bold"}`}>
                  <span className="block text-muted">
                    <span className="sr-only">Second </span>
                    {i + 1}
                  </span>
                  {ok ? "plays" : "stops"}
                </li>
              ))}
            </ol>
            <p className={`relative mt-4 w-fit ${stops ? "" : "pop font-bold"}`}>
              {stops === 0
                ? wait === 0
                  ? "It never stops! A small picture fills the jar while you watch."
                  : "It never stops! The jar was full when the Wi-Fi went away."
                : size === 2
                  ? `It stops for ${stops} seconds. This picture needs more than your line can bring, so the jar runs dry.`
                  : `It stops for ${stops} seconds. The jar was empty when the Wi-Fi went away.`}
              {stops === 0 && <Burst />}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

// Six flats that all start on channel 6. Tap to change, until no neighbours share.
export function Channels() {
  const [flats, setFlats] = useState([6, 6, 6, 6, 6, 6]);
  const bad = clashes(flats);
  const noisy = new Set(bad.flat());
  return (
    <div>
      <p className="font-bold">Tap a flat to change its channel. Flats side by side, or one above the other, must not share.</p>
      <div className="mt-4 grid max-w-md grid-cols-2 gap-2 rounded-xl border-2 border-ink bg-panel p-3">
        {flats.map((channel, i) => (
          <button
            key={i}
            className={`cursor-pointer rounded-lg border-2 bg-surface px-3 py-4 text-center ${noisy.has(i) ? "border-dashed border-pair-brown" : "border-pair-green"}`}
            onClick={() => setFlats(flats.map((c, j) => (j === i ? CHANNELS[(CHANNELS.indexOf(c) + 1) % CHANNELS.length] : c)))}
          >
            <span className="block text-base text-muted">Flat {i + 1}</span>
            <strong className="block">Channel {channel}</strong>
            <span className="block text-base">{noisy.has(i) ? "Too noisy!" : "Clear"}</span>
          </button>
        ))}
      </div>
      <p role="status" className={`relative mt-4 w-fit ${bad.length ? "" : "pop font-bold"}`}>
        {bad.length ? `${bad.length} ${bad.length === 1 ? "pair" : "pairs"} of neighbours still share a channel.` : "All clear! All six homes can talk at once."}
        {!bad.length && <Burst />}
      </p>
    </div>
  );
}

const TILES = Array.from({ length: 25 }, (_, i) => i);
// Which of the 25 small squares in a tile are dark. It only looks like a code: it holds no link.
const dark = (tile: number, x: number, y: number) =>
  QR_CORNERS.includes(tile) ? x === 0 || x === 4 || y === 0 || y === 4 || (x === 2 && y === 2) : ((tile * 25 + y * 5 + x + 1) * 7919) % 101 % 2 === 0;

// Put mud on a square code and see when the camera gives up.
export function MuddyCode() {
  const [dirty, setDirty] = useState<number[]>([]);
  const result = scanCode(dirty);
  return (
    <div>
      <p className="font-bold">Tap to put mud on the code. How much can it take?</p>
      <div className="mt-4 grid w-full max-w-xs grid-cols-5 border-8 border-white bg-white outline-2 outline-ink">
        {TILES.map((tile) => (
          <button
            key={tile}
            aria-pressed={dirty.includes(tile)}
            aria-label={`Mud on row ${Math.floor(tile / 5) + 1}, tile ${(tile % 5) + 1}${QR_CORNERS.includes(tile) ? ", a big corner square" : ""}`}
            className="relative aspect-square cursor-pointer focus-visible:z-10"
            onClick={() => setDirty(dirty.includes(tile) ? dirty.filter((t) => t !== tile) : [...dirty, tile])}
          >
            <svg viewBox="0 0 5 5" className="block h-full w-full" shapeRendering="crispEdges" aria-hidden>
              {TILES.map((n) => dark(tile, n % 5, Math.floor(n / 5)) && <rect key={n} x={n % 5} y={Math.floor(n / 5)} width={1} height={1} fill="#14233b" />)}
              {dirty.includes(tile) && <rect width={5} height={5} fill="#8a5a33" />}
            </svg>
          </button>
        ))}
      </div>
      <p role="status" className="mt-4 min-h-[5em]">
        <strong>{result === "reads" ? "Beep! It still reads." : "No beep."}</strong>{" "}
        {result === "lost"
          ? "A big corner square is gone, so the camera can not tell where the code is or which way is up."
          : result === "full"
            ? "Too much is lost. Even the spare bits can not fill the gaps."
            : dirty.length === 0
              ? "Now make it dirty."
              : `${dirty.length} ${dirty.length === 1 ? "tile is" : "tiles are"} gone. The spare bits fill the gaps.`}
      </p>
      <button className="btn btn-quiet mt-2" onClick={() => setDirty([])}>
        Wash it
      </button>
    </div>
  );
}

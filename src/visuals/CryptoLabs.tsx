"use client";
import { useId, useState } from "react";
import { sha256 } from "@/lib/sha256";

const A = 65;
const shift = (text: string, by: number) => text.toUpperCase().replace(/[A-Z]/g, (letter) => String.fromCharCode(((letter.charCodeAt(0) - A + by + 26) % 26) + A));

// The oldest cipher there is: slide every letter along the alphabet. Then break it.
export function CipherLab() {
  const [text, setText] = useState("MEET ME AT NOON");
  const [key, setKey] = useState(3);
  const [attack, setAttack] = useState(false);
  const id = useId();
  const secret = shift(text, key);
  const plain = text.toUpperCase();

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-text`} className="font-bold">
            Your message
          </label>
          <input id={`${id}-text`} value={text} maxLength={40} onChange={(e) => setText(e.target.value)} autoComplete="off" spellCheck={false} className="mt-1 w-full rounded-lg border-2 border-ink bg-surface px-3 py-2 font-mono uppercase" />
        </div>
        <div>
          <label htmlFor={`${id}-key`} className="font-bold">
            The key: shift every letter by <span className="font-mono">{key}</span>
          </label>
          <input id={`${id}-key`} type="range" min={1} max={25} value={key} onChange={(e) => setKey(+e.target.value)} className="mt-3 w-full accent-[#e8731a]" />
        </div>
      </div>

      <div className="mt-3 overflow-x-auto rounded-lg border-2 border-line bg-surface px-3 py-2 font-mono text-sm" aria-hidden>
        <p className="min-w-max whitespace-pre text-muted">{"plain   " + [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].join(" ")}</p>
        <p className="min-w-max whitespace-pre font-bold">{"secret  " + [...shift("ABCDEFGHIJKLMNOPQRSTUVWXYZ", key)].join(" ")}</p>
      </div>

      <p className="mt-3 text-base text-muted">What travels across the network:</p>
      <p role="status" className="rounded-lg border-2 border-ink bg-[#0b1220] px-4 py-3 font-mono text-xl font-bold break-all text-[#f0a35e]">
        {secret || " "}
      </p>
      <p className="mt-2 text-base">
        Anyone who captures that sees nonsense. The person you sent it to knows the key, shifts every letter back by {key}, and reads your message. That is <strong>encryption</strong>: a method everybody knows, and a key only two people know.
      </p>

      <div className="mt-4 border-t-2 border-ink pt-4">
        <p className="font-bold">Now be the attacker. You have the scrambled text but not the key.</p>
        {!attack ? (
          <button className="btn mt-2" onClick={() => setAttack(true)}>
            Try every possible key
          </button>
        ) : (
          <>
            <ol className="pop mt-2 grid h-56 gap-0.5 overflow-auto rounded-lg border-2 border-ink bg-[#0b1220] p-3 font-mono text-sm text-white">
              {Array.from({ length: 25 }, (_, i) => i + 1).map((guess) => {
                const tried = shift(secret, -guess);
                const hit = tried === plain;
                return (
                  <li key={guess} className={`flex gap-3 rounded px-1 ${hit ? "bg-pair-green font-bold" : "text-[#a9b6c9]"}`}>
                    <span className="w-14 flex-none">key {guess}</span>
                    <span className="break-all">{tried}</span>
                    {hit && <span className="sr-only">: this is the message</span>}
                  </li>
                );
              })}
            </ol>
            <p role="status" className="mt-2 border-l-8 border-pair-brown bg-panel px-4 py-3">
              <strong>Broken.</strong> There are only 25 keys, so trying all of them takes no time at all, and exactly one line reads as words. The cipher that protects your bank login, AES-256, has more possible keys than there are atoms in the Milky Way. Same idea, a key space too big to walk through.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

// Two texts and their fingerprints. Change one character and compare.
export function HashLab() {
  const [first, setFirst] = useState("Pay Sam 100 pounds");
  const [second, setSecond] = useState("Pay Sam 900 pounds");
  const id = useId();
  const hashes = [sha256(first), sha256(second)];
  const same = hashes[0] === hashes[1];
  const differ = [...hashes[0]].filter((char, i) => char !== hashes[1][i]).length;

  const box = (label: string, value: string, set: (text: string) => void, n: number) => (
    <div>
      <label htmlFor={`${id}-${n}`} className="font-bold">
        {label}
      </label>
      <input id={`${id}-${n}`} value={value} maxLength={80} onChange={(e) => set(e.target.value)} autoComplete="off" spellCheck={false} className="mt-1 w-full rounded-lg border-2 border-ink bg-surface px-3 py-2 font-mono" />
      <p className="mt-2 text-sm text-muted">Its SHA-256 fingerprint:</p>
      <p className="rounded-lg border-2 border-ink bg-[#0b1220] px-3 py-2 font-mono text-sm leading-relaxed break-all text-white">
        {[...hashes[n]].map((char, i) => (
          <span key={i} className={char !== hashes[1 - n][i] ? "text-[#f0a35e]" : "text-[#7ee0a1]"}>
            {char}
          </span>
        ))}
      </p>
    </div>
  );

  return (
    <div>
      <p className="font-bold">A hash turns any text into a fixed-length fingerprint. Change one character in either box.</p>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {box("Text A", first, setFirst, 0)}
        {box("Text B", second, setSecond, 1)}
      </div>
      <p role="status" className={`mt-3 min-h-[5em] border-l-8 bg-panel px-4 py-3 ${same ? "border-pair-green" : "border-pair-orange"}`}>
        {same ? (
          <>
            <strong>Identical fingerprints.</strong> The same input always gives the same hash, on any computer, forever. That is how a download page can publish a fingerprint and you can check that your copy matches it.
          </>
        ) : (
          <>
            <strong>{differ} of the 64 characters are different.</strong> The two texts are almost the same, yet the fingerprints have nothing in common. So a hash exposes even the smallest change, and nobody can work backwards from the fingerprint to the text.
          </>
        )}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button className="btn btn-quiet text-base" onClick={() => setSecond(first)}>
          Make B the same as A
        </button>
        <button className="btn btn-quiet text-base" onClick={() => setSecond(first + ".")}>
          Add one full stop to B
        </button>
      </div>
    </div>
  );
}

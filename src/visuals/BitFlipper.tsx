"use client";
import { useState } from "react";

const places = [128, 64, 32, 16, 8, 4, 2, 1];
const targets = [192, 168, 10, 255, 172, 37];

export function BitFlipper() {
  const [bits, setBits] = useState(places.map(() => false));
  const [round, setRound] = useState(0);
  const value = places.reduce((sum, place, i) => sum + (bits[i] ? place : 0), 0);
  const target = targets[round % targets.length];

  return (
    <div>
      <p>
        Each switch is one bit. Turn bits on to make the number <strong className="font-mono text-2xl">{target}</strong>.
      </p>
      <div className="mt-4 flex gap-1 sm:gap-2">
        {places.map((place, i) => (
          <div key={place} className="flex-1 text-center">
            <span className="font-mono text-sm sm:text-base">{place}</span>
            <button
              aria-pressed={bits[i]}
              aria-label={`${bits[i] ? 1 : 0}, bit worth ${place}`}
              onClick={() => setBits(bits.map((b, j) => (j === i ? !b : b)))}
              className={`block h-16 w-full cursor-pointer rounded-md border-2 border-ink font-mono text-2xl font-bold ${bits[i] ? "bg-pair-blue text-on-blue" : "bg-surface"}`}
            >
              {bits[i] ? 1 : 0}
            </button>
          </div>
        ))}
      </div>
      <p role="status" className="mt-4 flex min-h-12 flex-wrap items-center gap-3 text-xl">
        <span>
          Your number: <strong className="font-mono text-2xl">{value}</strong>
        </span>
        {value === target && (
          <>
            <strong>Correct.</strong>
            <button
              className="btn"
              onClick={() => {
                setRound(round + 1);
                setBits(places.map(() => false));
              }}
            >
              Next number
            </button>
          </>
        )}
      </p>
    </div>
  );
}

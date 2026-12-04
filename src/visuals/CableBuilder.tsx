"use client";
import { useState } from "react";
import { Burst } from "@/components/Burst";
import { wires, wireStyle } from "@/lib/wire";

export function CableBuilder() {
  const [order, setOrder] = useState([3, 0, 6, 1, 7, 2, 5, 4]);
  const [selected, setSelected] = useState<number | null>(null);
  const inPlace = order.filter((wire, pin) => wire === pin).length;

  const pick = (pin: number) => {
    if (selected === null) return setSelected(pin);
    const next = [...order];
    [next[selected], next[pin]] = [next[pin], next[selected]];
    setOrder(next);
    setSelected(null);
  };

  return (
    <div>
      <p>Select two wires to swap them. Pin 1 is on the left.</p>
      <div className="mt-4 w-full max-w-sm rounded-b-xl border-2 border-t-0 border-ink bg-panel px-3 pb-3">
        <div className="flex gap-1 sm:gap-2">
          {order.map((wire, pin) => (
            <div key={pin} className="flex-1 text-center">
              <button
                onClick={() => pick(pin)}
                aria-pressed={selected === pin}
                aria-label={`Pin ${pin + 1}: ${wires[wire].name}`}
                className={`block h-28 w-full cursor-pointer rounded-b border-2 border-t-0 border-ink transition-transform hover:translate-y-1 ${selected === pin ? "translate-y-3 outline-3 outline-offset-2 outline-pair-blue" : ""}`}
                style={wireStyle(wires[wire])}
              />
              <span className="font-mono text-sm">{pin + 1}</span>
            </div>
          ))}
        </div>
      </div>
      <p role="status" className="relative mt-3 flex w-fit items-center gap-2 font-bold">
        <span className={`led ${inPlace === 8 ? "led-on" : ""}`} aria-hidden />
        {inPlace === 8 && <Burst />}
        {inPlace === 8 ? "Link up. You wired a T568B plug." : `${inPlace} of 8 wires in place`}
      </p>
      <p className="mt-1 text-base text-muted">
        T568B order: white/orange, orange, white/green, blue, white/blue, green, white/brown, brown.
      </p>
    </div>
  );
}

import type { KeyboardEvent } from "react";

export type DeviceKind = "pc" | "switch" | "router" | "server" | "cloud" | "firewall";

const INK = "var(--ink)";

const shapes: Record<DeviceKind, React.ReactNode> = {
  pc: (
    <>
      <rect x={-20} y={-18} width={40} height={27} rx={3} />
      <path d="M0 9v7M-11 17h22" fill="none" />
    </>
  ),
  switch: (
    <>
      <rect x={-27} y={-11} width={54} height={22} rx={4} />
      {[-18, -9, 0, 9, 18].map((x) => (
        <rect key={x} x={x - 2.5} y={-2.5} width={5} height={5} fill={INK} stroke="none" />
      ))}
    </>
  ),
  router: (
    <>
      <circle r={19} />
      <path d="M-11 0h22M0 -11v22M7 -4l4 4-4 4M-7 -4l-4 4 4 4" fill="none" />
    </>
  ),
  server: (
    <>
      <rect x={-15} y={-21} width={30} height={42} rx={3} />
      <path d="M-9 -11h18M-9 -2h18" fill="none" />
      <circle cx={7} cy={11} r={2} fill={INK} stroke="none" />
    </>
  ),
  firewall: (
    <>
      <rect x={-24} y={-15} width={48} height={30} rx={2} />
      <path d="M-24 -5h48M-24 5h48M-8 -15v10M10 -15v10M-16 -5v10M2 -5v10M18 -5v10M-8 5v10M10 5v10" fill="none" strokeWidth={1.5} />
    </>
  ),
  cloud: <path d="M-17 14a11 11 0 0 1-3-21 14 14 0 0 1 27-4 12 12 0 0 1 10 25z" />,
};

// An SVG device glyph centred on (x, y) with its label underneath.
export function Device({
  kind,
  x,
  y,
  label,
  fill = "var(--surface)",
  dim,
}: {
  kind: DeviceKind;
  x: number;
  y: number;
  label?: string;
  fill?: string;
  dim?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={dim ? 0.3 : 1} stroke={INK} strokeWidth={2} fill={fill}>
      {shapes[kind]}
      {label && (
        <text y={40} textAnchor="middle" fontSize={14} fill={INK} stroke="var(--surface)" strokeWidth={5} paintOrder="stroke">
          {label}
        </text>
      )}
    </g>
  );
}

// Props that make an SVG element behave like a button.
export const press = (action: () => void, label: string) => ({
  role: "button",
  tabIndex: 0,
  "aria-label": label,
  style: { cursor: "pointer" },
  onClick: action,
  onKeyDown: (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      action();
    }
  },
});

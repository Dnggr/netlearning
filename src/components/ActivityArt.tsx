import type { ReactNode } from "react";

const line = { stroke: "#0b1526", strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const FACE = ["00111100", "01000010", "10100101", "10000001", "10100101", "10011001", "01000010", "00111100"];
const cup = (x: number, turn: number) => <path d="M-13-16h26l-5 32H-8z" transform={`translate(${x} -34) rotate(${turn})`} fill="#e8731a" />;
const kid = (x: number, y: number, shirt: string) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-9 0v-13q0-8 9-8t9 8V0z" fill={shirt} />
    <circle cy={-28} r={8} fill="#c98d5e" />
  </g>
);

// What each activity leaves you with. All of them stand on y=0 and are about 100 wide and 80 high.
const made: Record<string, ReactNode> = {
  "bead-name": (
    <>
      <path d="M-48-52q48 74 96 0" fill="none" />
      {[-40, -30, -19, -7, 7, 19, 30, 40].map((x, i) => (
        <circle key={x} cx={x} cy={-16 - (x * x) / 58} r={7} fill={[0, 3, 4, 6].includes(i) ? "#e8731a" : "#4d8df0"} />
      ))}
    </>
  ),
  "secret-picture": (
    <>
      <rect x={-40} y={-80} width={80} height={80} fill="#fffdf4" />
      {FACE.flatMap((row, y) => [...row].map((bit, x) => bit === "1" && <rect key={`${x},${y}`} x={-36 + x * 9} y={-76 + y * 9} width={9} height={9} fill="#e8a13a" strokeWidth={1} />))}
    </>
  ),
  "stop-the-waves": (
    <>
      <path d="M-36-54h44v54h-44z" fill="#c3cfdb" />
      <path d="m-36-40 14 8 12-10 18 12M-36-18l20-8 24 12" fill="none" strokeWidth={2} />
      <path d="M22-14q10-13 0-26M32-6q18-21 0-42" fill="none" stroke="#4d8df0" strokeWidth={5} />
      <path d="m16-52 30 50" stroke="#d43d2a" strokeWidth={5} />
    </>
  ),
  "cup-phone": (
    <>
      <path d="M-34-34h68" />
      {cup(-38, 90)}
      {cup(38, -90)}
      <path d="M-56-8v8M56-8v8" stroke="none" />
      <path d="M-8-52q8-8 16 0M-14-60q14-14 28 0" fill="none" stroke="#2e9b57" />
    </>
  ),
  "crack-it": (
    <>
      <path d="M-40-64h64l14 14V0h-78z" fill="#f3e2c0" />
      <path d="M-28-48h36M-28-34h52M-28-20h30" fill="none" strokeDasharray="9 6" />
      <circle cx={24} cy={-14} r={12} fill="#cfe8f7" />
      <path d="m33-5 12 10" strokeWidth={6} />
    </>
  ),
  "dice-words": (
    <>
      <rect x={-46} y={-44} width={42} height={42} rx={7} fill="#fffdf4" />
      <rect x={4} y={-54} width={42} height={42} rx={7} fill="#d43d2a" transform="rotate(12 25 -33)" />
      <g stroke="none" fill="#0b1526">
        {[[-36, -34], [-25, -23], [-14, -12]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r={4} />
        ))}
      </g>
      <g stroke="none" fill="#fff" transform="rotate(12 25 -33)">
        {[[15, -44], [35, -44], [15, -22], [35, -22]].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r={4} />
        ))}
      </g>
    </>
  ),
  "catch-the-change": (
    <>
      <path d="M-42-62h84V0h-84z" fill="#fffdf4" />
      <text x={0} y={-36} textAnchor="middle" fontSize={20} fontWeight={700} fill="#0b1526" stroke="none">
        2+4+1
      </text>
      <text x={0} y={-10} textAnchor="middle" fontSize={24} fontWeight={700} fill="#b03524" stroke="none">
        = 7?
      </text>
    </>
  ),
  "hub-or-switch": (
    <>
      {kid(-38, 0, "#4d8df0")}
      {kid(38, 0, "#8a4c9a")}
      {kid(0, -40, "#2e9b57")}
      <rect x={-16} y={-26} width={32} height={22} rx={3} fill="#e8a13a" />
      <path d="M-24-15h-5M24-15h5M0-32v-4" strokeDasharray="3 4" />
    </>
  ),
  "clap-storm": (
    <>
      <path d="M-26 0q-12-20 0-44l8-14q6-4 8 4l-2 14 14-20q7-4 8 4L-4-6Z" fill="#e0ac7c" />
      <path d="M26 0q12-20 0-44l-8-14q-6-4-8 4l2 14L-2-60q-7-4-8 4L4-6Z" fill="#c98d5e" />
      <path d="M0-70v-10M-24-66l-6-9M24-66l6-9" stroke="#e8731a" strokeWidth={4} />
    </>
  ),
  "string-gps": (
    <>
      <path d="M-46-72h92V0h-92z" fill="#cfe5b8" />
      <g fill="none" strokeWidth={2.5}>
        <circle cx={-18} cy={-46} r={20} stroke="#4d8df0" />
        <circle cx={20} cy={-46} r={19} stroke="#e8731a" />
        <circle cx={2} cy={-20} r={19} stroke="#8a4c9a" />
      </g>
      <path d="m-3-43 8 8M5-43l-8 8" stroke="#b03524" strokeWidth={5} />
    </>
  ),
  "be-the-ai": (
    <>
      <path d="M-30-46h60V0h-60z" fill="#c3cfdb" />
      <path d="M0-46v-14" />
      <circle cy={-64} r={6} fill="#e8731a" />
      <circle cx={-12} cy={-28} r={6} fill="#ffd35c" />
      <circle cx={12} cy={-28} r={6} fill="#ffd35c" />
      <path d="M-12-12h24" />
      <path d="M-50-20q8-10 10 0t10 0M50-20q-8-10-10 0t-10 0" fill="none" />
    </>
  ),
  "tablet-drill": (
    <>
      <rect x={-44} y={-62} width={56} height={62} rx={6} fill="#14233b" />
      <rect x={-38} y={-55} width={44} height={46} fill="#d43d2a" />
      <path d="M-16-48v18M-16-20v1" stroke="#fff" strokeWidth={6} />
      <circle cx={28} cy={-22} r={20} fill="#fffdf4" />
      <path d="M28-34v12l8 6M28-42v-6M22-49h12" fill="none" />
    </>
  ),
  "rub-it-out": (
    <>
      <path d="M-40-66h70V0h-70z" fill="#fffdf4" />
      <path d="M-34-46h58v30h-58z" fill="#8f99a6" stroke="none" />
      <text x={-5} y={-24} textAnchor="middle" fontSize={20} fontWeight={700} fill="#fff" stroke="none">
        moon
      </text>
      <path d="m24-22 20-30 8 6-20 30-11 5z" fill="#ffd35c" />
    </>
  ),
  "paper-page": (
    <>
      <path d="M-46-70h92V0h-92z" fill="#fffdf4" />
      <path d="M-46-70h92v12h-92z" fill="#c3cfdb" />
      <path d="M-38-50h50v12h-50z" fill="#ffd35c" />
      <path d="M-38-32h70v8h-70z" fill="#f7b8c8" />
      <path d="M-38-18h32v11h-32z" fill="#5fd08a" />
    </>
  ),
  "snack-trap": (
    <>
      <path d="M-36-40h72V0h-72z" fill="#4d8df0" />
      <path d="M-40-52h80v12h-80z" fill="#c3cfdb" />
      <path d="M-24-30h48v18h-48z" fill="#fffdf4" />
      <path d="M-14-21h28" />
      <path d="m30-44 12-4 2 8z" fill="#fff" />
    </>
  ),
  "bot-or-not": (
    <>
      {kid(-30, 0, "#e8731a")}
      <path d="M16-30h32V0H16zM32-30v-8" fill="#c3cfdb" />
      <circle cx={26} cy={-18} r={3} fill="#0b1526" />
      <circle cx={38} cy={-18} r={3} fill="#0b1526" />
      <path d="M-8-56q0-14 12-14t12 12q0 8-12 12v5" fill="none" strokeWidth={5} />
      <circle cx={4} cy={-31} r={2} fill="#0b1526" />
    </>
  ),
  "envelope-detective": (
    <>
      <rect x={-46} y={-58} width={92} height={58} rx={3} fill="#f3e2c0" />
      <rect x={22} y={-50} width={16} height={19} fill="#d43d2a" />
      <path d="M-34-26h42M-34-16h30" />
      <circle cx={-14} cy={-40} r={11} fill="none" stroke="#33548a" />
    </>
  ),
  "late-referee": (
    <>
      {kid(-24, 0, "#4d8df0")}
      <path d="M-34-30h20v6h-20z" fill="#d43d2a" />
      <path d="M8-34h20a14 14 0 1 1-13 20z" fill="#e8a13a" />
      <circle cx={27} cy={-20} r={5} fill="#0b1526" />
      <path d="M14-46v-12M26-46l5-11M4-42l-8-9" stroke="#2e9b57" />
    </>
  ),
};

// What it is, is the puzzle. So until it is done, the secret picture is a blank grid.
const puzzle = (
  <>
    <rect x={-40} y={-80} width={80} height={80} fill="#fffdf4" />
    <path d="M-20-80V0M0-80V0M20-80V0M-40-60h80M-40-40h80M-40-20h80" strokeWidth={1.5} />
    <text x={0} y={-24} textAnchor="middle" fontSize={46} fontWeight={700} fill="#b03524" stroke="none">
      ?
    </text>
  </>
);

// `built` runs from 0 to 1. What is not there yet shows as a faint shape, and the rest is filled in from the ground up.
export function Made({ slug, built }: { slug: string; built: number }) {
  const id = `made-${slug}`;
  if (built >= 1) return <g {...line}>{made[slug]}</g>;
  const art = slug === "secret-picture" ? puzzle : made[slug];
  return (
    <g {...line}>
      <g className="den-ghost">{art}</g>
      <clipPath id={id}>
        <rect className="den-build" x={-70} y={-90} width={140} height={100} style={{ transform: `translateY(${(1 - built) * 92}px)` }} />
      </clipPath>
      <g clipPath={`url(#${id})`}>{art}</g>
    </g>
  );
}

const den = (
  <g {...line}>
    <path d="M-2000 196H2720v60H-2000z" fill="#6b4a35" />
    <path d="M40 24h150v92H40z" fill="#c98a4b" />
    <g fill="none" strokeWidth={6}>
      <path d="M66 40v44" stroke="#8a5a2c" />
      <path d="M56 40h22" stroke="#7d8797" strokeWidth={12} />
      <path d="M112 42v46" stroke="#7d8797" />
      <path d="M112 74v26" stroke="#d43d2a" strokeWidth={10} />
      <circle cx={156} cy={54} r={11} stroke="#7d8797" />
      <path d="M156 66v36" stroke="#7d8797" />
    </g>
    <path d="M540 22h126v86H540zM603 22v86M540 65h126" fill="#9fd0ee" />
    <path d="M530 108h146v10H530z" fill="#5a3a22" />
    <path d="M360-60V4" />
    <path d="M334 22q0-20 26-20t26 20z" fill="#d43d2a" />
    <path d="M334 24 236 168h248L386 24z" fill="#ffe9a8" opacity={0.35} stroke="none" />
    <path d="M226 168h268v14H226z" fill="#a9713f" />
    <path d="M244 182v46M476 182v46" strokeWidth={9} />
  </g>
);
const yard = (
  <g {...line}>
    <path d="M-2000 256V150q590-50 1180-20t1180-10 1180 10 1180 10v116z" fill="#5b8a4a" stroke="none" />
    <path d="M-2000 196H2720v60H-2000z" fill="#6fa055" />
    <path d="M96 190v-70" stroke="#7a4b2a" strokeWidth={14} />
    <circle cx={96} cy={80} r={52} fill="#2e8b50" />
    <path d="M560 190v-66h112v66zM548 126l68-46 68 46z" fill="#b8452f" />
    <path d="M600 190v-40h32v40z" fill="#5a3a22" />
    <path d="M226 168h268v14H226z" fill="#a9713f" />
    <path d="M250 182l-18 44M470 182l18 44" strokeWidth={9} />
  </g>
);

// The bench in the den, or the table in the yard, with what is being made on top of it.
export function Bench({ where, slug, built, children }: { where: "den" | "yard"; slug: string; built: number; children: ReactNode }) {
  return (
    <svg viewBox="0 -8 720 254" aria-hidden>
      {where === "den" ? den : yard}
      <g transform="translate(360 167) scale(1.45)">
        <Made slug={slug} built={built} />
      </g>
      <g transform="translate(508 136)">{children}</g>
    </svg>
  );
}

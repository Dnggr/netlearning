"use client";
import { type CSSProperties, type PointerEvent, type ReactNode, useId, useRef } from "react";
import type { CaseScene, PropId, RoomId } from "@/content/caseScenes";
import { Ping } from "./Scene";

const line = { stroke: "#0b1526", strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// A room is 720 wide and 270 high, with the floor from y=205. It has four spots for things. A spot is where a thing stands.
type Room = { wall: string; floor: string; spots: [number, number][]; art: ReactNode };
const legs = (x: number, w: number, y: number) => <path d={`M${x + 10} ${y}V224M${x + w - 10} ${y}V224`} fill="none" strokeWidth={6} />;

const roomArt: Record<RoomId, Room> = {
  home: {
    wall: "#e7c9a0",
    floor: "#9a6a42",
    spots: [
      [92, 158],
      [246, 92],
      [400, 168],
      [640, 142],
    ],
    art: (
      <>
        <path d="M36 158h120v12H36z" fill="#7a4b2a" />
        {legs(36, 120, 170)}
        <path d="M190 92h112v10H190z" fill="#7a4b2a" />
        <path d="M296 224v-50q0-14 16-14h16v-34q0-12 12-12h120q12 0 12 12v34h16q16 0 16 14v50z" fill="#c4573f" />
        <path d="M328 168h144v26H328z" fill="#d97a5e" />
        <path d="M584 142h112v82H584zM584 182h112" fill="#8a5a3a" />
        <path d="M340 26h96v62h-96zM388 26v62M340 57h96" fill="#9fd0ee" />
      </>
    ),
  },
  bedroom: {
    wall: "#b9b3dc",
    floor: "#6f5a86",
    spots: [
      [88, 170],
      [250, 88],
      [412, 158],
      [640, 150],
    ],
    art: (
      <>
        <path d="M20 224v-94h12v94zM32 170h146q14 0 14 16v24H32z" fill="#4d8df0" />
        <path d="M34 156h40q8 0 8 14H34z" fill="#ffffff" />
        <path d="M196 88h110v10H196z" fill="#5b4a78" />
        <path d="M340 158h148v12H340z" fill="#8a5a3a" />
        {legs(340, 148, 170)}
        <path d="M588 150h104v74H588zM588 187h104" fill="#5b4a78" />
        <path d="M350 22h70v54h-70z" fill="#f3efe4" />
        <path d="m358 68 20-28 14 18 8-10 14 20z" fill="#2e9b57" />
      </>
    ),
  },
  school: {
    wall: "#cfe0c8",
    floor: "#8b9a6b",
    spots: [
      [90, 162],
      [250, 96],
      [412, 162],
      [640, 140],
    ],
    art: (
      <>
        <path d="M26 162h128v12H26zM348 162h128v12H348z" fill="#c98a4b" />
        {legs(26, 128, 174)}
        {legs(348, 128, 174)}
        <path d="M184 96h132v10H184z" fill="#7a4b2a" />
        <path d="M344 14h176v86H344z" fill="#2c4d42" />
        <path d="M360 34h60M360 52h96M360 70h40M470 78l18-34 18 34z" fill="none" stroke="#dfeee4" />
        <path d="M580 140h118v84H580zM639 140v84" fill="#7a4b2a" />
      </>
    ),
  },
  office: {
    wall: "#c3d3e2",
    floor: "#5d6f86",
    spots: [
      [90, 160],
      [250, 94],
      [410, 160],
      [640, 138],
    ],
    art: (
      <>
        <path d="M24 160h132v12H24zM344 160h132v12H344z" fill="#e9edf2" />
        {legs(24, 132, 172)}
        {legs(344, 132, 172)}
        <path d="M192 94h116v10H192z" fill="#5d6f86" />
        <path d="M584 138h112v86H584zM584 166h112M584 194h112M632 152h16M632 180h16M632 208h16" fill="#8fa3bf" />
        <path d="M340 20h170v66H340zM383 20v66M425 20v66M468 20v66" fill="#e8f3fb" />
      </>
    ),
  },
  shop: {
    wall: "#f0d6c4",
    floor: "#a2543f",
    spots: [
      [100, 150],
      [262, 88],
      [420, 150],
      [640, 150],
    ],
    art: (
      <>
        <path d="M20 0h260v18H20z" fill="#d43d2a" />
        <path d="M20 18h260q-16 22-32 0-16 22-32 0-17 22-33 0-16 22-33 0-16 22-32 0-17 22-33 0-16 22-33 0-16 22-32 0z" fill="#fff" />
        <path d="M200 88h126v10H200z" fill="#7a4b2a" />
        <path d="M24 150h464v14H24z" fill="#f3efe4" />
        <path d="M34 164h444v60H34zM182 164v60M330 164v60" fill="#c9764f" />
        <path d="M584 150h112v12H584z" fill="#7a4b2a" />
        {legs(584, 112, 162)}
      </>
    ),
  },
  street: {
    wall: "#8fc6e8",
    floor: "#77a35c",
    spots: [
      [96, 172],
      [262, 118],
      [420, 172],
      [640, 150],
    ],
    art: (
      <>
        <path d="M-2000 205V160q360-60 720-40t720 10 720-20 800 0 800-20v125z" fill="#5b8a4a" stroke="none" />
        <path d="M30 172h132v10H30zM348 172h144v10H348z" fill="#a9713f" />
        {legs(30, 132, 182)}
        {legs(348, 144, 182)}
        <path d="M206 118h112v12H206z" fill="#7a4b2a" />
        <path d="M262 130v94" fill="none" strokeWidth={8} />
        <path d="M588 150h104v74H588z" fill="#9aa5a8" />
        <path d="M336 160V96" strokeWidth={12} stroke="#7a4b2a" />
        <circle cx={336} cy={66} r={42} fill="#2e8b50" />
      </>
    ),
  },
  library: {
    wall: "#d9c7b0",
    floor: "#7a5a44",
    spots: [
      [92, 160],
      [250, 92],
      [412, 160],
      [640, 146],
    ],
    art: (
      <>
        <path d="M26 160h132v12H26zM346 160h132v12H346z" fill="#8a5a3a" />
        {legs(26, 132, 172)}
        {legs(346, 132, 172)}
        <path d="M184 92h132v10H184z" fill="#5a3a22" />
        <path d="M340 10h180v92H340zM340 56h180" fill="#5a3a22" />
        {Array.from({ length: 22 }, (_, i) => (
          <rect
            key={i}
            x={347 + (i % 11) * 15.4}
            y={(i < 11 ? 18 : 64) + ((i * 7) % 5) * 2}
            width={11}
            height={(i < 11 ? 36 : 36) - ((i * 7) % 5) * 2}
            fill={["#c4573f", "#2f5fb3", "#e8a13a", "#2e9b57", "#8a4c9a"][(i * 3) % 5]}
            strokeWidth={1.5}
          />
        ))}
        <path d="M582 146h116v78H582zM582 184h116" fill="#5a3a22" />
      </>
    ),
  },
};

const SKIN = ["#f2c9a1", "#c98d5e", "#8a5a3a", "#e0ac7c", "#6b4228"];
const HAIR = ["#2b1c12", "#7a4b2a", "#c98a2b", "#14233b", "#a03c22"];
const SHIRT = ["#2e9b57", "#4d8df0", "#e8731a", "#8a4c9a", "#d43d2a"];

// Someone in the story. The same name always looks the same. Standing on y=0.
function Someone({ who, happy, bust }: { who: string; happy: boolean; bust?: boolean }) {
  const n = [...who].reduce((sum, c) => sum * 3 + c.charCodeAt(0), 7);
  const hair = /^(Gran|Mr Gray|Mr Cole)(?!.*friend)/.test(who) ? "#d5dbe2" : HAIR[n % 5];
  return (
    <g {...line} transform={bust ? "translate(0 32) scale(.8)" : undefined}>
      {!bust && <path d="M-11-34V0M11-34V0" stroke="#14233b" strokeWidth={11} />}
      <path d="M-22-32v-26q0-16 22-16t22 16v26z" fill={SHIRT[n % 5]} />
      {!bust && <path d={happy ? "M-21-60-38-84M21-60 38-84" : "M-21-60-32-36M21-60 32-36"} stroke={SKIN[n % 5]} strokeWidth={8} />}
      <circle cy={-92} r={20} fill={SKIN[n % 5]} />
      <path d="M-21-92q-3-26 21-26t21 26q-8-12-21-12t-21 12z" fill={hair} />
      <circle cx={-7} cy={-91} r={2} fill="#0b1526" strokeWidth={1} />
      <circle cx={7} cy={-91} r={2} fill="#0b1526" strokeWidth={1} />
      <path d={happy ? "M-7-83q7 8 14 0" : "M-6-80q6-6 12 0"} fill="none" strokeWidth={2.5} />
    </g>
  );
}

// The things that clues are about. Each one stands on y=0 and is about 60 wide.
const thingArt: Record<Exclude<PropId, "person">, ReactNode> = {
  phone: (
    <>
      <rect x={-16} y={-56} width={32} height={56} rx={6} fill="#14233b" />
      <rect x={-11} y={-49} width={22} height={36} rx={2} fill="#9fd0ee" />
      <path d="M-6-38H6M-6-30H2" strokeWidth={2.5} />
      <circle cy={-6} r={2} fill="#fff" stroke="none" />
    </>
  ),
  laptop: (
    <>
      <rect x={-32} y={-48} width={64} height={42} rx={4} fill="#14233b" />
      <rect x={-26} y={-42} width={52} height={30} fill="#9fd0ee" />
      <path d="M-18-33h24M-18-25h34" strokeWidth={2.5} />
      <path d="M-40-6h80l-5 6h-70z" fill="#c3cfdb" />
    </>
  ),
  router: (
    <>
      <path d="M-24-20v-30M24-20v-30" />
      <rect x={-34} y={-22} width={68} height={20} rx={5} fill="#22304d" />
      <g stroke="none" fill="#5fd08a">
        <circle className="led-blink" cx={-20} cy={-12} r={3} />
        <circle className="led-blink" cx={-8} cy={-12} r={3} style={{ animationDelay: "-1s" }} />
        <circle cx={4} cy={-12} r={3} fill="#e8a13a" />
      </g>
      <path d="M-8-38q8-8 16 0M-15-46q15-14 30 0" fill="none" />
    </>
  ),
  note: (
    <>
      <path d="M-22-60h34l12 12V0h-46z" fill="#fffdf4" />
      <path d="M12-60v12h12M-14-40h24M-14-30h30M-14-20h30M-14-10h16" fill="none" strokeWidth={2.5} />
    </>
  ),
  mail: (
    <>
      <rect x={-32} y={-44} width={64} height={42} rx={3} fill="#fffdf4" />
      <path d="m-32-42 32 24 32-24" fill="none" />
      <circle cx={28} cy={-44} r={8} fill="#d43d2a" />
    </>
  ),
  clock: (
    <>
      <path d="m-16-6-6 6M16-6l6 6" />
      <circle cy={-30} r={27} fill="#fffdf4" />
      <path d="M0-48v18l12 8" fill="none" strokeWidth={4} />
      <path d="M-20-56q-8 2-10 10M20-56q8 2 10 10" fill="none" />
    </>
  ),
  printer: (
    <>
      <path d="M-20-40v-20h40v20" fill="#fffdf4" />
      <rect x={-36} y={-42} width={72} height={32} rx={5} fill="#c3cfdb" />
      <path d="M-22-18h44V0h-44z" fill="#fffdf4" />
      <circle cx={26} cy={-32} r={3} fill="#5fd08a" stroke="none" />
      <path d="M-14-10h28" strokeWidth={2.5} />
    </>
  ),
  switch: (
    <>
      <rect x={-40} y={-26} width={80} height={24} rx={3} fill="#3f6b8f" />
      {[-30, -14, 2, 18].map((x) => (
        <rect key={x} x={x} y={-18} width={11} height={10} fill="#0b1526" strokeWidth={1.5} />
      ))}
      <path d="M-25-12q0 26-20 12M7-12q4 30 26 12" fill="none" stroke="#e8731a" strokeWidth={4} />
    </>
  ),
  server: (
    <>
      <rect x={-22} y={-70} width={44} height={70} rx={3} fill="#22304d" />
      {[-62, -46, -30].map((y) => (
        <g key={y}>
          <rect x={-16} y={y} width={32} height={11} fill="#8fa3bf" strokeWidth={1.5} />
          <circle className="led-blink" cx={10} cy={y + 5.5} r={2.5} fill="#2e9b57" stroke="none" style={{ animationDelay: `${y / 20}s` }} />
        </g>
      ))}
    </>
  ),
  key: (
    <>
      <circle cx={-16} cy={-24} r={15} fill="#ffd35c" />
      <circle cx={-16} cy={-24} r={5} fill="#0b1526" />
      <path d="M-1-28h36v18h-8v-9h-8v9h-8v-9H-1z" fill="#ffd35c" />
    </>
  ),
  photo: (
    <>
      <path d="M-28-56h56V0h-56z" fill="#fffdf4" />
      <path d="M-22-50h44v36h-44z" fill="#9fd0ee" />
      <path d="m-22-14 14-20 10 12 8-8 12 16z" fill="#2e9b57" />
      <circle cx={10} cy={-40} r={5} fill="#ffd35c" strokeWidth={2} />
    </>
  ),
  camera: (
    <>
      <path d="M-14 0h28M0 0v-16" />
      <circle cy={-34} r={21} fill="#fffdf4" />
      <circle cy={-34} r={11} fill="#0b1526" />
      <circle className="twinkle" cx={13} cy={-48} r={3} fill="#d43d2a" stroke="none" />
    </>
  ),
  food: (
    <>
      <path d="M-34-4h68q-8 4-34 4t-34-4z" fill="#fffdf4" />
      <path d="M-24-6v-18q0-12 24-12t24 12v18z" fill="#c98a4b" />
      <path d="M-24-22q8 8 16 0t16 0 16 0" fill="none" stroke="#f7b8c8" strokeWidth={6} />
      <circle cy={-42} r={6} fill="#d43d2a" />
    </>
  ),
  window: (
    <>
      <path d="M-32-68h64v64h-64z" fill="#9fd0ee" />
      <path d="M0-68v64M-32-36h64M-38-3h76" />
      <circle cx={16} cy={-54} r={6} fill="#ffd35c" strokeWidth={2} />
    </>
  ),
  sign: (
    <>
      <path d="M0 0v-24" strokeWidth={6} />
      <rect x={-34} y={-66} width={68} height={42} rx={4} fill="#ffd35c" />
      <path d="M-22-54h44M-22-44h44M-22-34h26" strokeWidth={3} />
    </>
  ),
  bag: (
    <>
      <path d="M-12-46v-8q0-10 12-10t12 10v8" fill="none" />
      <rect x={-26} y={-48} width={52} height={48} rx={10} fill="#2f5fb3" />
      <path d="M-18-20h36v14h-36z" fill="#4d8df0" />
    </>
  ),
  gauge: (
    <>
      <path d="M-34-4a34 34 0 0 1 68 0z" fill="#fffdf4" />
      <path d="M-24-6a24 24 0 0 1 12-20" fill="none" stroke="#2e9b57" strokeWidth={7} />
      <path d="M-6-29a24 24 0 0 1 14 1" fill="none" stroke="#e8a13a" strokeWidth={7} />
      <path d="M14-25a24 24 0 0 1 10 19" fill="none" stroke="#d43d2a" strokeWidth={7} />
      <path d="M0-4l12-18" strokeWidth={4} />
    </>
  ),
  box: (
    <>
      <path d="M-28-40h56V0h-56z" fill="#c98a4b" />
      <path d="M-28-40-18-52h56l-10 12zM28-40l10-12v40L28 0z" fill="#a9713f" />
      <path d="M-6-40h12v14H-6z" fill="#f3e2c0" />
    </>
  ),
  lamp: (
    <>
      <path d="M-14 0h28M0 0v-34" strokeWidth={4} />
      <path d="M-14-60h28l10 28h-48z" fill="#ffd35c" />
    </>
  ),
};

// The scene of a case. Every thing in it is a clue. Each clue found stays lit, and solving the case puts the lights on.
// The list of clues under it does the same job for a keyboard or a screen reader, so the drawing is hidden from those.
export function CaseRoom({ scene, found, solved, onLook, children }: { scene: CaseScene; found: number[]; solved: boolean; onLook: (clue: number) => void; children: ReactNode }) {
  const [room, things, who] = scene;
  const { wall, floor, art } = roomArt[room];
  // No one sits on a shelf: a person in the second spot stands on the floor under it.
  const spots = roomArt[room].spots.map(([x, y], i) => (i === 1 && things[1] === "person" ? [x - 20, 240] : [x, y]));
  const torch = useRef<SVGCircleElement>(null);
  const id = useId();
  const last = found.at(-1);
  const ping = last === undefined ? 190 : spots[last][0] + (last === 3 ? 0 : 64);

  const shine = (event: PointerEvent<SVGSVGElement>) => {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    torch.current?.setAttribute("cx", String(((event.clientX - box.left) / box.width) * 720));
    torch.current?.setAttribute("cy", String(((event.clientY - box.top) / box.height) * 306 - 36));
  };

  return (
    <div className="scene case-room" style={{ "--wall": solved ? wall : `color-mix(in srgb, ${wall} 36%, #0b1526)` } as CSSProperties}>
      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-6 sm:px-5 sm:pt-8">
        <div className="rise max-w-3xl rounded-2xl border-2 border-ink bg-surface p-5 shadow-[6px_6px_0_var(--color-pair-orange)] sm:p-7">{children}</div>
      </div>
      <svg viewBox="0 -36 720 306" aria-hidden onPointerMove={shine}>
        <defs>
          <radialGradient id={`${id}g`}>
            <stop offset="55%" stopColor="#000" />
            <stop offset="100%" stopColor="#000" stopOpacity={0} />
          </radialGradient>
          <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-2000} y={-1000} width={4720} height={2000}>
            <rect x={-2000} y={-1000} width={4720} height={2000} fill="#fff" />
            <circle ref={torch} cx={190} cy={170} r={84} fill={`url(#${id}g)`} />
            {found.map((i) => (
              <circle key={i} className="case-hole" cx={spots[i][0]} cy={spots[i][1] - 30} r={92} fill={`url(#${id}g)`} />
            ))}
          </mask>
        </defs>
        <rect x={-2000} y={-1000} width={4720} height={1206} fill={wall} />
        <rect x={-2000} y={205} width={4720} height={80} fill={floor} />
        <path d="M-2000 205H2720" stroke="#0b1526" strokeWidth={3} />
        <g {...line}>{art}</g>
        <g transform="translate(540 246)">
          <Someone who={who} happy={solved} />
        </g>
        {things.map((thing, i) => (
          <g key={i} {...line} transform={`translate(${spots[i][0]} ${spots[i][1]})`}>
            {thing === "person" ? <Someone who={`${who} and a friend ${i}`} happy={solved} bust={i !== 1} /> : thingArt[thing]}
          </g>
        ))}
        <rect className="case-dark" x={-2000} y={-1000} width={4720} height={2000} fill="#0b1526" mask={`url(#${id}m)`} opacity={solved ? 0 : 0.64} pointerEvents="none" />
        {!solved &&
          things.map((_, i) => (
            <g key={i} className="case-thing" transform={`translate(${spots[i][0]} ${spots[i][1]})`} onClick={() => onLook(i)}>
              <rect x={-56} y={-96} width={112} height={106} fill="transparent" />
              <g className={found.includes(i) ? "" : "case-badge"} stroke="#0b1526" strokeWidth={3}>
                <circle cx={38} cy={-72} r={17} fill={found.includes(i) ? "#5fd08a" : "#ffd35c"} />
                <text x={38} y={-64} textAnchor="middle" fontSize={23} fontWeight={700} fill="#0b1526" stroke="none">
                  {i + 1}
                </text>
              </g>
            </g>
          ))}
        <g className="case-ping" style={{ transform: `translate(${ping - 44}px, 172px)` }} pointerEvents="none">
          <Ping happy={solved} detective size={88} />
        </g>
      </svg>
    </div>
  );
}

// The wall of the detective office: one card for each case, in the order of the list below.
export function EvidenceBoard({ solved, children }: { solved: boolean[]; children: ReactNode }) {
  const count = solved.filter(Boolean).length;
  const colours = ["#e8731a", "#2e9b57", "#4d8df0", "#ffd35c", "#d43d2a"];
  return (
    <div className="scene case-board">
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-5 sm:py-8">
        <div className="flex items-end gap-6">
          <div className="min-w-0 max-w-3xl flex-1 rounded-2xl border-2 border-ink bg-surface p-5 shadow-[6px_6px_0_var(--color-pair-orange)] sm:p-7">{children}</div>
          <div className="hidden lg:block">
            <Ping happy={count > 0} detective className="h-52 w-52" />
          </div>
        </div>
        <div
          className="case-pins mt-6 flex flex-wrap gap-x-2 gap-y-2.5 sm:gap-x-3"
          role="img"
          aria-label={`A wall with ${solved.length} cards, one for each case. ${count} of them ${count === 1 ? "is" : "are"} in colour.`}
        >
          {solved.map((on, i) => (
            <span key={i} className="case-card" style={{ rotate: `${((i * 7) % 9) - 4}deg` }}>
              <span style={on ? { background: colours[(i * 3) % 5] } : undefined} />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

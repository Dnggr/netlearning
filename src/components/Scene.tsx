import type { ReactNode } from "react";
import type { PlaceId } from "@/content/story";

const STARS = Array.from({ length: 36 }, (_, i) => ({ x: (i * i * 17 + i * 29 + 11) % 101, y: (i * i * 7 + i * 13 + 5) % 61, size: 2 + (i % 3), wait: (i % 7) * 0.6 }));

// The sky behind a scene. What it looks like is decided in the styles, by the hour that <html> carries.
export function SkyArt() {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      <div className="scene-stars">
        {STARS.map((s, i) => (
          <span key={i} className="twinkle absolute rounded-full bg-white" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size, animationDelay: `${s.wait}s` }} />
        ))}
      </div>
      <span className="scene-orb" />
      {[0, 1, 2].map((i) => (
        <span key={i} className="today-cloud" style={{ top: `${8 + i * 17}%`, animationDuration: `${70 + i * 25}s`, animationDelay: `${-20 - i * 31}s`, scale: `${1 - i * 0.2}` }} />
      ))}
    </div>
  );
}

// Ping, the robot who looks after the city.
export function Ping({ happy, detective, className, size }: { happy: boolean; detective?: boolean; className?: string; size?: number }) {
  return (
    <svg viewBox="0 0 120 130" width={size} height={size} className={`today-bob flex-none ${className ?? ""}`} aria-hidden>
      <path d="M60 22V8" stroke="var(--pen)" strokeWidth={4} />
      <circle className="twinkle" cx={60} cy={8} r={6} fill="#e8731a" stroke="var(--pen)" strokeWidth={3} />
      <rect x={20} y={22} width={80} height={58} rx={16} fill="var(--robot)" stroke="var(--pen)" strokeWidth={4} />
      <rect x={30} y={33} width={60} height={34} rx={9} fill="#14233b" />
      {happy ? (
        <path d="M40 50q6-9 12 0M68 50q6-9 12 0M52 57q8 6 16 0" fill="none" stroke="#ffd35c" strokeWidth={4} strokeLinecap="round" />
      ) : (
        <g className="today-look" fill="#ffd35c">
          <circle cx={47} cy={49} r={6} />
          <circle cx={73} cy={49} r={6} />
        </g>
      )}
      <rect x={34} y={84} width={52} height={32} rx={10} fill="#e8731a" stroke="var(--pen)" strokeWidth={4} />
      <path d={happy ? "M34 94L14 76M86 94L106 76" : "M34 94L16 106M86 94L106 80"} stroke="var(--pen)" strokeWidth={6} strokeLinecap="round" />
      <path d="M48 116v10M72 116v10" stroke="var(--pen)" strokeWidth={6} strokeLinecap="round" />
      {detective && (
        <g stroke="var(--pen)" strokeWidth={3} strokeLinejoin="round">
          <path d="M26 27q2-23 34-23t34 23z" fill="#a9773f" />
          <path d="M14 27h92l-8 7H22z" fill="#8a5a2c" />
          <circle cx={108} cy={72} r={12} fill="#cfe8f7" fillOpacity={0.7} />
          <path d="M106 84v16" strokeWidth={5} />
        </g>
      )}
    </svg>
  );
}

// Each place stands on the ground at y=200 and keeps to the middle of a 360 wide drawing, so that a phone shows all
// of it. `lit` runs from 0 to 1: the windows come on one after another as the lessons there are finished.
// `at` puts it inside another drawing.
export function PlaceArt({ place, lit, at }: { place: PlaceId; lit: number; at?: { x: number; y: number; width: number } }) {
  const DARK = "#33486b";
  // A row or block of windows. They come on from the first to the last.
  const panes = (spots: number[][], w: number, h: number, rx = 2) => spots.map(([x, y], i) => <rect key={`${x},${y}`} x={x} y={y} width={w} height={h} rx={rx} fill={lit > 0 && i < Math.ceil(lit * spots.length) ? "#ffd35c" : DARK} />);
  const lamp = lit === 1 ? "#ffd35c" : DARK;
  const line = { stroke: "#0b1526", strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const art: Record<PlaceId, () => ReactNode> = {
    post: () => (
      <g {...line}>
        <path d="M70 200v-86h220v86z" fill="#b8452f" />
        <path d="M58 114 180 62l122 52z" fill="#8f3324" />
        <path d="M180 62V22M160 34h40M166 46h28" fill="none" />
        <circle className="twinkle" cx={180} cy={20} r={5} fill="#ff6b4a" />
        <rect x={150} y={84} width={60} height={24} rx={3} fill="#f3efe4" />
        <path d="m150 86 30 14 30-14" fill="none" />
        {panes([[86, 128], [118, 128], [218, 128], [250, 128], [86, 162], [118, 162], [250, 162]], 24, 22)}
        <path d="M160 200v-52a20 20 0 0 1 40 0v52z" fill="#14233b" />
        <path d="M308 200v-34a12 12 0 0 1 24 0v34z" fill="#d43d2a" />
        <path d="M314 168h12" />
      </g>
    ),
    workshop: () => (
      <g {...line}>
        <path d="M60 200v-96l44-30v30l44-30v30l44-30v30h108v96z" fill="#3f6b5c" />
        <path d="M240 104V38h26v66M280 104V54h20v50" fill="#2c4d42" />
        <g className="motion-only" stroke="none" fill="#ffffff" opacity={0.45}>
          <circle className="scene-smoke" cx={253} cy={30} r={9} />
          <circle className="scene-smoke" cx={290} cy={46} r={7} style={{ animationDelay: "1.4s" }} />
        </g>
        <g className="spin-slow">
          <circle cx={244} cy={150} r={26} fill="#e8a13a" />
          <path d="M244 118v64M212 150h64M221 127l46 46M267 127l-46 46" strokeWidth={8} stroke="#e8a13a" />
          <circle cx={244} cy={150} r={20} fill="#e8a13a" stroke="none" />
          <circle cx={244} cy={150} r={8} fill="#14233b" />
        </g>
        {panes([[76, 122], [106, 122], [136, 122], [166, 122], [76, 156], [106, 156]], 20, 22)}
        <path d="M138 200v-44h50v44zM138 170h50M138 184h50" fill="#14233b" />
      </g>
    ),
    castle: () => (
      <g {...line}>
        <path d="M92 200v-84h176v84z" fill="#7d8797" />
        <path d="M92 116v-14h18v14h20v-14h18v14h20v-14h24v14h20v-14h18v14h20v-14h18v14z" fill="#7d8797" />
        <path d="M54 200V78h54v122zM252 200V78h54v122z" fill="#99a3b2" />
        <path d="M48 78l33-42 33 42zM246 78l33-42 33 42z" fill="#2f5fb3" />
        <path className="scene-flag" d="M81 36V14l22 7-22 7M279 36V14l22 7-22 7" fill="#e8731a" />
        {panes([[74, 96], [272, 96], [74, 132], [272, 132], [116, 134], [230, 134]], 14, 22, 7)}
        <path d="M148 200v-40a32 32 0 0 1 64 0v40z" fill="#5a3a22" />
        <path d="M164 200v-62M180 200v-70M196 200v-62" />
        <rect x={168} y={160} width={24} height={20} rx={3} fill={lit === 1 ? "#ffd35c" : "#c9a227"} />
        <path d="M173 160v-6a7 7 0 0 1 14 0v6" fill="none" />
      </g>
    ),
    tower: () => (
      <g {...line}>
        {lit > 0 && (
          <g className="scene-beam" stroke="none">
            <path d="M180 52 420-10v90z" fill="#fff3b8" opacity={0.4} />
          </g>
        )}
        <path d="m148 200 12-122h40l12 122z" fill="#f3efe4" />
        <path d="m157 110-3 30h52l-3-30zM151 168l-3 32h64l-3-32z" fill="#d43d2a" />
        <path d="M146 78h68v-8h-68zM158 70V40h44v30z" fill="#14233b" />
        <circle cx={180} cy={54} r={10} fill={lit > 0 ? "#ffd35c" : DARK} />
        <path d="m152 40 28-24 28 24z" fill="#d43d2a" />
        <path d="M212 200v-46h84v46zM206 154l48-24 48 24z" fill="#33548a" />
        <path d="M66 200v-30h82v30z" fill="#33548a" />
        {panes([[173, 88], [173, 146], [226, 166], [250, 166], [274, 166], [80, 178], [102, 178], [124, 178]], 14, 14)}
      </g>
    ),
    home: () => (
      <g {...line}>
        <path d="M112 200v-82h136v82z" fill="#d98a4a" />
        <path d="M94 122l86-70 86 70z" fill="#7a3b2a" />
        <path d="M222 86V52h18v48" fill="#7a3b2a" />
        {panes([[126, 134], [208, 134], [167, 86]], 28, 26)}
        <path d="M166 200v-46h30v46z" fill="#2f5fb3" />
        <path d="M188 178v2" />
        <path d="M296 200v-34" strokeWidth={7} stroke="#5a3a22" />
        <circle cx={296} cy={146} r={26} fill="#2e7d4f" />
        <path d="M52 200v-20h42v20M66 200v-26M80 200v-26" fill="none" stroke="#f3efe4" strokeWidth={4} />
      </g>
    ),
    school: () => (
      <g {...line}>
        <path d="M64 200v-74h232v74z" fill="#c9693f" />
        <path d="M136 200V94h88v106z" fill="#b1552f" />
        <path d="M124 98l56-40 56 40z" fill="#33548a" />
        <path className="scene-flag" d="M180 58V26l24 8-24 8" fill="#ffd35c" />
        <circle cx={180} cy={84} r={9} fill={lit === 1 ? "#ffd35c" : "#f3efe4"} />
        <path d="M180 79v5h4" strokeWidth={2} fill="none" />
        {panes([[76, 140], [106, 140], [232, 140], [262, 140], [146, 112], [190, 112], [76, 170], [106, 170], [232, 170], [262, 170]], 22, 20)}
        <path d="M160 200v-44h40v44zM180 156v44" fill="#14233b" />
      </g>
    ),
    bakery: () => (
      <g {...line}>
        <path d="M96 200V74h168v126z" fill="#e2b77a" />
        <path d="M86 74h188v-16H86z" fill="#8a5a3a" />
        <path d="M136 58q-10-32 22-32 22-16 44 0 32 0 22 32z" fill="#f0c27a" />
        <path d="m160 38 8 12M180 32l6 14M200 36l4 12" fill="none" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${90 + i * 30} 96h30v14a15 15 0 0 1-30 0z`} fill={i % 2 ? "#ffffff" : "#d43d2a"} />
        ))}
        {panes([[110, 138], [140, 138]], 30, 36)}
        <path d="M196 200v-66h46v66z" fill="#5a3a22" />
        <path d="M104 178h72" strokeWidth={5} />
      </g>
    ),
    library: () => (
      <g {...line}>
        <path d="M78 200V96h204v104z" fill="#8a7fb0" />
        <path d="M64 98l116-52 116 52z" fill="#5f5590" />
        <path d="M150 78q15-10 30 0 15-10 30 0v14q-15-10-30 0-15-10-30 0zM180 78v14" fill="#f3efe4" />
        {panes([[88, 126], [246, 126], [88, 160], [246, 160]], 24, 24)}
        <path d="M120 188V104h18v84zM222 188V104h18v84z" fill="#f3efe4" />
        <path d="M160 200v-60a20 20 0 0 1 40 0v60z" fill="#14233b" />
        <path d="M66 200v-12h228v12z" fill="#c9c3dd" />
      </g>
    ),
    station: () => (
      <g {...line}>
        <path d="M70 160V92h112v68z" fill="#b8703f" />
        <path d="M56 94l70-34 70 34z" fill="#2c5f4a" />
        <circle cx={126} cy={80} r={9} fill={lit === 1 ? "#ffd35c" : "#f3efe4"} />
        {panes([[82, 108], [146, 108]], 24, 24)}
        <path d="M112 160v-36h28v36z" fill="#14233b" />
        <path d="M48 160h264v14H48z" fill="#7d8797" />
        <path d="M204 188v-68h72q26 6 32 40v28z" fill="#d43d2a" />
        {panes([[214, 130], [244, 130]], 22, 20)}
        <path d="M276 132q14 4 18 20h-18z" fill={lamp} />
        <path d="M204 166h104" stroke="#f3efe4" strokeWidth={5} />
        {[224, 256, 288].map((x) => (
          <circle key={x} cx={x} cy={190} r={9} fill="#14233b" />
        ))}
        <path d="M48 200h264" strokeWidth={4} />
      </g>
    ),
    hospital: () => (
      <g {...line}>
        <path d="M62 200v-70h236v70z" fill="#b9c6d6" />
        <path d="M126 200V52h108v148z" fill="#dde6ef" />
        <path d="M172 64h16v14h14v16h-14v14h-16V94h-14V78h14z" fill="#d43d2a" />
        {panes([[74, 144], [100, 144], [242, 144], [268, 144], [138, 118], [170, 118], [202, 118], [74, 172], [100, 172], [242, 172], [268, 172]], 18, 18)}
        <path d="M154 200v-44h52v44zM180 156v44" fill="#33548a" />
      </g>
    ),
    farm: () => (
      <g {...line}>
        <path d="M96 200v-82l24-40h80l24 40v82z" fill="#b8352a" />
        <path d="M86 122l28-50h92l28 50" fill="none" stroke="#f3efe4" strokeWidth={6} />
        <path d="M134 200v-54h52v54z" fill="#8f2a20" />
        <path d="m134 146 52 54M186 146l-52 54" stroke="#f3efe4" />
        {panes([[146, 94], [104, 150], [196, 150]], 24, 22)}
        <path d="M248 200V90a20 20 0 0 1 40 0v110z" fill="#99a3b2" />
        <path d="M248 118h40M248 146h40M248 174h40" />
        <path d="M40 200v-22h46v22M54 200v-28M72 200v-28" fill="none" stroke="#e8a13a" strokeWidth={4} />
        <ellipse cx={318} cy={190} rx={13} ry={9} fill="#f3efe4" />
        <path d="M328 186l4-10 5 4-3 8" fill="#f3efe4" />
      </g>
    ),
    rocket: () => (
      <g {...line}>
        <path d="M118 200V44h12v156M118 70h12M118 96h12M118 122h12M118 148h12M118 174h12M130 90h36M130 140h30" fill="none" stroke="#e8a13a" strokeWidth={5} />
        <path d="M160 150l-20 38h24zM212 150l20 38h-24z" fill="#d43d2a" />
        <path d="M158 188V92q0-46 28-70 28 24 28 70v96z" fill="#f3efe4" />
        <path d="M166 56q6-20 20-34 14 14 20 34z" fill="#d43d2a" />
        <circle cx={186} cy={90} r={13} fill={lamp} />
        <path d="M158 160h56" stroke="#2f5fb3" strokeWidth={7} />
        <path d="M172 188h28l6 12h-40z" fill="#14233b" />
        <path d="M250 200v-40h64v40zM246 162q36-34 72 0z" fill="#7d8797" />
        {panes([[260, 172], [286, 172]], 18, 16)}
      </g>
    ),
    zoo: () => (
      <g {...line}>
        <path d="M60 200v-62h84v62z" fill="#3f8a6c" />
        <path d="M50 142l52-34 52 34z" fill="#2c5f4a" />
        {panes([[72, 152], [106, 152]], 24, 24)}
        <path d="M164 200V74h14v126zM290 200V74h14v126z" fill="#8a5a3a" />
        <path d="M156 78q78-52 156 0v16q-78-46-156 0z" fill="#e8a13a" />
        <path d="M190 200v-60M206 200v-64M262 200v-64M278 200v-60" stroke="#7d8797" strokeWidth={4} />
        <circle cx={234} cy={158} r={29} fill="#a8571f" />
        <path d="M222 200v-20h24v20z" fill="#e8a13a" />
        <circle cx={234} cy={158} r={18} fill="#f0b95a" />
        <path d="M227 155v1M241 155v1M230 165q4 4 8 0" fill="none" />
      </g>
    ),
    site: () => (
      <g {...line}>
        <path d="M118 200V20h16v180M118 44h16M118 68h16M118 92h16M118 116h16M118 140h16M118 164h16" fill="none" stroke="#e8a13a" strokeWidth={5} />
        <path d="M70 34h226M126 10 90 34M126 10l130 24" fill="none" stroke="#e8a13a" strokeWidth={5} />
        <rect x={64} y={34} width={26} height={20} fill="#7d8797" />
        <g className="scene-hook">
          <path d="M256 34v44" fill="none" />
          <rect x={236} y={78} width={40} height={14} fill="#e8731a" />
        </g>
        <path d="M172 200v-90h116v90z" fill="#8a5a3a" />
        <path d="M172 140h116M172 170h116M210 110v90M250 110v90" fill="none" />
        {panes([[180, 176], [219, 176], [259, 176], [180, 146], [219, 146], [259, 146], [180, 116], [219, 116]], 22, 18)}
        <path d="m60 200 14-34 14 34z" fill="#e8731a" />
        <path d="M66 186h16" stroke="#fff" />
      </g>
    ),
    harbour: () => (
      <g {...line}>
        <path d="M74 200V84h12v116M80 84V44M60 62q20-22 40 0M50 52q30-34 60 0" fill="none" />
        <circle className="twinkle" cx={80} cy={42} r={5} fill="#ff6b4a" />
        <g className="today-bob">
          <path d="M112 160h180l-24 42H140z" fill="#b8452f" />
          <path d="M150 160v-34h92v34zM170 126v-26h50v26z" fill="#f3efe4" />
          <path d="M230 126V92h20v34z" fill="#e8a13a" />
          {panes([[160, 136], [182, 136], [204, 136], [226, 136], [178, 106], [200, 106]], 12, 12, 6)}
        </g>
        <path d="M40 190q14-10 28 0t28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0v12H40z" fill="#2f6fc0" />
      </g>
    ),
    cinema: () => (
      <g {...line}>
        <path d="M66 200V96h228v104z" fill="#6b3a78" />
        <path d="M100 96V46h160v50z" fill="#8a4c9a" />
        <rect x={116} y={56} width={128} height={30} rx={4} fill={lit > 0 ? "#fff3b8" : DARK} />
        <text x={180} y={78} textAnchor="middle" fontSize={20} fontWeight={700} fill={lit > 0 ? "#14233b" : "#c3cfdb"} stroke="none">
          {lit === 1 ? "THE END" : "TONIGHT"}
        </text>
        <path d="M54 118h252v16H54z" fill="#d43d2a" />
        {panes([[66, 122], [88, 122], [110, 122], [132, 122], [154, 122], [176, 122], [198, 122], [220, 122], [242, 122], [264, 122], [286, 122]], 8, 8, 4)}
        {panes([[82, 148], [248, 148]], 30, 38)}
        <path d="M140 200v-52h80v52zM180 148v52" fill="#14233b" />
      </g>
    ),
    clock: () => (
      <g {...line}>
        <path d="M140 200V50h80v150z" fill="#a98452" />
        <path d="M132 50h96L180 6z" fill="#2c4d42" />
        <path d="M76 200v-58h64v58zM220 200v-58h64v58z" fill="#8a6a40" />
        <circle cx={180} cy={88} r={30} fill={lit > 0 ? "#fff3b8" : "#c3cfdb"} />
        <path d="M180 62v5M180 109v5M154 88h5M201 88h5" />
        <path d="M180 88V72" strokeWidth={5} />
        <g className="scene-hand">
          <path d="M180 88h18" />
        </g>
        {panes([[88, 156], [112, 156], [156, 132], [190, 132], [232, 156], [256, 156]], 16, 20)}
        <path d="M168 200v-30a12 12 0 0 1 24 0v30z" fill="#14233b" />
        <circle cx={180} cy={34} r={5} fill={lamp} />
      </g>
    ),
    racks: () => (
      <g {...line}>
        <path d="M52 200V70h256v130z" fill="#2b4468" />
        <path d="M44 70h272l-18-22H62z" fill="#1c2f4d" />
        {[74, 132, 190, 248].map((x, i) => (
          <g key={x}>
            <rect x={x} y={86} width={38} height={114} fill="#0b1526" />
            {[0, 1, 2, 3, 4, 5].map((row) => (
              <g key={row} strokeWidth={1.5}>
                <rect x={x + 4} y={92 + row * 17} width={30} height={12} rx={1} fill="#33486b" />
                <circle className="led-blink" cx={x + 10} cy={98 + row * 17} r={2.5} stroke="none" fill={(i * 6 + row) / 24 < lit ? "#5fd08a" : "#e8a13a"} style={{ animationDelay: `${((i * 5 + row * 3) % 9) * -0.4}s` }} />
              </g>
            ))}
          </g>
        ))}
      </g>
    ),
    desk: () => (
      <g {...line}>
        <rect x={84} y={40} width={192} height={124} rx={10} fill="#c9c3b2" />
        <rect x={98} y={54} width={164} height={94} rx={6} fill="#07140c" />
        <g stroke="none" fill="#5fd08a">
          {[80, 118, 56, 134, 92].map((w, i) => (i === 0 || i / 5 < lit) && <rect key={i} x={110} y={64 + i * 14} width={w} height={6} rx={2} />)}
          <rect className="caret" x={110} y={136} width={9} height={8} />
        </g>
        <path d="M152 164h56v18h-56zM110 182h140l16 18H94z" fill="#a9a291" />
        <path d="M120 191h120" strokeDasharray="6 7" />
      </g>
    ),
    watch: () => (
      <g {...line}>
        <path d="M64 200v-96h232v96z" fill="#23456b" />
        <path d="M180 14c22 14 42 18 62 18 0 48-16 76-62 98-46-22-62-50-62-98 20 0 40-4 62-18z" fill={lit > 0 ? "#2e9b57" : "#33486b"} />
        <path d="m156 70 18 18 32-36" fill="none" stroke={lit === 1 ? "#ffd35c" : "#eef3f7"} strokeWidth={9} />
        {panes([[78, 120], [78, 152], [108, 152], [236, 152], [266, 120], [266, 152]], 18, 20)}
        <path d="M160 200v-42h40v42z" fill="#0b1526" />
      </g>
    ),
  };
  return (
    <svg viewBox="0 0 360 200" className={at ? undefined : "scene-place"} {...at} height={at && (at.width * 200) / 360} aria-hidden>
      {art[place]()}
    </svg>
  );
}

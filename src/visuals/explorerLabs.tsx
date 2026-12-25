"use client";
import { useId, useState } from "react";
import { Burst } from "@/components/Burst";
import { sha256 } from "@/lib/sha256";
import { Device, press } from "./Device";
import {
  attacks,
  CAN_SERVE,
  COINS,
  cost,
  END,
  FILM,
  flood,
  GUESSES,
  holds,
  howLong,
  lag,
  notes,
  openRoad,
  places,
  roads,
  seconds,
  shields,
  shift,
  shortest,
  START,
  stops,
  trips,
  WORDS,
  type ShieldId,
} from "./explorer";

// The Explorers games that are made just for one lesson. The rules live in explorer.ts.

const pick = "cursor-pointer rounded-md border-2 border-ink px-3 py-2 font-bold transition-transform hover:-translate-y-0.5";

function Well({ children }: { children: React.ReactNode }) {
  return (
    <p className="pop relative mt-3 w-fit font-bold">
      <span className="led led-on mr-2" aria-hidden />
      {children}
      <Burst />
    </p>
  );
}

// ---- Packets: put the bits in order and ask for the lost one ----

const bits = ["THE GOLD", " IS HID", "DEN UNDER", " THE OLD", " OAK", " TREE"];
const arrived = [2, 0, 5, 1, 4]; // piece 4 (index 3) went missing

export function PacketPuzzle() {
  const [placed, setPlaced] = useState(0);
  const [resent, setResent] = useState(false);
  const [note, setNote] = useState("Tap the packets in order. Start with number 1.");
  const waiting = (resent ? [...arrived, 3] : arrived).filter((i) => i >= placed);
  const finished = placed === bits.length;
  const stuck = placed === 3 && !resent;

  return (
    <div>
      <p className="font-bold">A secret message came in six packets. They are all mixed up!</p>
      <ol className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {bits.map((bit, i) => (
          <li key={i} className={`min-h-16 rounded-lg border-2 px-3 py-2 ${i < placed ? "pop border-ink bg-pair-green/20" : "border-dashed border-line text-muted"}`}>
            <span className="block text-sm">Piece {i + 1}</span>
            <span className="font-mono font-bold">{i < placed ? bit.trim() : "?"}</span>
          </li>
        ))}
      </ol>
      {!finished && (
        <div className="mt-4 flex flex-wrap gap-2">
          {waiting.map((i) => (
            <button
              key={i}
              className={`${pick} bg-pair-orange text-on-orange`}
              onClick={() => {
                if (i === placed) {
                  setPlaced(placed + 1);
                  setNote(i === 2 && !resent ? "Good! Now look for number 4. Hmm. Where is it?" : "Good! What comes next?");
                } else setNote(stuck ? "Number 4 is lost. You can not skip it. Ask for it again!" : `That is number ${i + 1}. You need number ${placed + 1} first.`);
              }}
            >
              Packet {i + 1}
            </button>
          ))}
          <button
            className={`${pick} bg-surface`}
            onClick={() => {
              if (!stuck) return setNote(resent ? "All the packets are here now." : "Try the packets you have first. Then you will see which one is missing.");
              setResent(true);
              setNote("You asked, and the sender sent number 4 once more. Here it is!");
            }}
          >
            Ask for a lost packet
          </button>
        </div>
      )}
      <div role="status" className="mt-3 min-h-[4em]">
        {finished ? (
          <>
            <p className="font-display text-2xl font-bold">{bits.join("")}</p>
            <Well>You built it! Only one small piece had to be sent again.</Well>
          </>
        ) : (
          <p>{note}</p>
        )}
      </div>
      {finished && (
        <button
          className="btn btn-quiet mt-2 text-base"
          onClick={() => {
            setPlaced(0);
            setResent(false);
            setNote("Tap the packets in order. Start with number 1.");
          }}
        >
          Do it again
        </button>
      )}
    </div>
  );
}

// ---- Routers: get the packet to the server, one hop at a time ----

export function RouteFinder() {
  const [trip, setTrip] = useState(0);
  const [path, setPath] = useState([START]);
  const [note, setNote] = useState("");
  const { broken, say } = trips[trip];
  const here = path[path.length - 1];
  const won = here === END;
  const hops = path.length - 1;
  const best = shortest(broken);
  const start = (n: number) => {
    setTrip(n);
    setPath([START]);
    setNote("");
  };

  const go = (i: number) => {
    if (won || i === here) return;
    if (openRoad(here, i, broken)) {
      setPath([...path, i]);
      setNote("");
    } else setNote(roads.some(([a, b]) => (a === here && b === i) || (b === here && a === i)) ? "That road is broken! Try a different stop." : "There is no road from here to there. Pick a stop next to the packet.");
  };

  return (
    <div>
      <p className="font-bold">
        Trip {trip + 1} of {trips.length}. {say}
      </p>
      <svg viewBox="0 0 520 260" className="mt-3 w-full" role="group" aria-label="A map with you on the left, five routers in the middle and the server on the right">
        {roads.map(([a, b], i) => {
          const cut = broken.includes(i);
          const [p, q] = [stops[a], stops[b]];
          return (
            <g key={i}>
              <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={cut ? "var(--line)" : "var(--ink)"} strokeWidth={cut ? 3 : 4} strokeDasharray={cut ? "6 8" : undefined} />
              {cut && <path d={`M${(p.x + q.x) / 2 - 8} ${(p.y + q.y) / 2 - 8}l16 16m0 -16l-16 16`} stroke="var(--warn)" strokeWidth={5} strokeLinecap="round" />}
            </g>
          );
        })}
        {stops.map((s, i) => (
          <g key={s.name} {...press(() => go(i), `${s.name}${i === here ? ", the packet is here" : ""}`)}>
            <circle cx={s.x} cy={s.y} r={34} fill="transparent" />
            <Device kind={i === START ? "pc" : i === END ? "server" : "router"} x={s.x} y={s.y} label={s.name} fill={i === here ? "#e8731a" : path.includes(i) ? "#2e9b57" : "var(--surface)"} />
          </g>
        ))}
        <g style={{ transform: `translate(${stops[here].x}px, ${stops[here].y - 36}px)`, transition: "transform 500ms ease-in-out" }} pointerEvents="none">
          <rect x={-15} y={-10} width={30} height={20} rx={3} fill="#e8731a" stroke="var(--ink)" strokeWidth={2} />
          <path d="M-15 -8l15 10 15-10" fill="none" stroke="var(--ink)" strokeWidth={2} />
        </g>
      </svg>
      <div role="status" className="mt-2 min-h-[4em]">
        {won ? (
          <>
            <p>
              You got there in <strong>{hops} hops</strong>. {hops === best ? "No path is shorter than that!" : `It can be done in ${best}. But any path that works is a good path.`}
            </p>
            {trip === trips.length - 1 && <Well>You kept the internet going, even in a storm!</Well>}
          </>
        ) : (
          <p>{note || `The packet is at ${stops[here].name}. You have made ${hops} ${hops === 1 ? "hop" : "hops"}. Tap the next stop.`}</p>
        )}
      </div>
      <div className="mt-2 flex flex-wrap gap-3">
        {won && trip < trips.length - 1 && (
          <button className="btn" onClick={() => start(trip + 1)}>
            Next trip
          </button>
        )}
        <button className="btn btn-quiet" onClick={() => start(won && trip === trips.length - 1 ? 0 : trip)}>
          {won && trip === trips.length - 1 ? "Play again" : "Start this trip again"}
        </button>
      </div>
    </div>
  );
}

// ---- Names: ask DNS, and see the cache help ----

const book: Record<string, string> = { "sharks.example": "203.0.113.10", "volcano.example": "203.0.113.24", "pizza.example": "198.51.100.7" };

export function NameFinder() {
  const [known, setKnown] = useState<string[]>([]);
  const [last, setLast] = useState<{ name: string; cached: boolean } | null>(null);
  const names = [...Object.keys(book), "shraks.example"];
  const found = last && book[last.name];

  return (
    <div>
      <p className="font-bold">Which page do you want? Tap one. Then tap it once more.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {names.map((name) => (
          <button
            key={name}
            className={`${pick} font-mono ${last?.name === name ? "bg-ink text-on-ink" : "bg-surface"}`}
            onClick={() => {
              setLast({ name, cached: known.includes(name) });
              if (book[name] && !known.includes(name)) setKnown([...known, name]);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div role="status" className="mt-4 min-h-[12em]">
        {last ? (
          <ol key={`${last.name}-${last.cached}`} className="space-y-2">
            <li className="pop rounded-lg border-2 border-ink bg-surface px-4 py-2">
              <strong>You:</strong> I want {last.name}.
            </li>
            {last.cached ? (
              <li className="pop rounded-lg border-2 border-ink bg-pair-green/20 px-4 py-2">
                <strong>Your computer:</strong> I know this one! I wrote it down last time. It is <span className="font-mono font-bold">{found}</span>. No need to ask. <strong>Took: almost no time.</strong>
              </li>
            ) : (
              <>
                <li className="pop rounded-lg border-2 border-ink bg-surface px-4 py-2">
                  <strong>Your computer:</strong> I do not know that one. Hey DNS, what is the number?
                </li>
                <li className={`pop rounded-lg border-2 border-ink px-4 py-2 ${found ? "bg-pair-orange/20" : "bg-pair-brown/20"}`}>
                  <strong>DNS:</strong>{" "}
                  {found ? (
                    <>
                      It is <span className="font-mono font-bold">{found}</span>. <strong>Took: about 30 thousandths of a second.</strong>
                    </>
                  ) : (
                    <>There is no such name. Did you spell it right? Look at the letters once more!</>
                  )}
                </li>
              </>
            )}
          </ol>
        ) : (
          <p className="text-muted">These are pretend sites, so nothing will really open.</p>
        )}
      </div>
      <p className="mt-2 text-base">
        <strong>Notes on your computer (the cache):</strong> {known.length ? known.map((n) => `${n} is ${book[n]}`).join(", ") : "none yet"}
      </p>
    </div>
  );
}

// ---- Binary: spell a word with five lamps ----

const lampValues = [16, 8, 4, 2, 1];
const words = ["HI", "CAT", "ROBOT"];
const letterOf = (n: number) => (n >= 1 && n <= 26 ? String.fromCharCode(64 + n) : "?");

export function BitLamps() {
  const [round, setRound] = useState(0);
  const [at, setAt] = useState(0);
  const [on, setOn] = useState(lampValues.map(() => false));
  const [help, setHelp] = useState(false);
  const word = words[round];
  const finished = at === word.length;
  const want = finished ? 0 : word.charCodeAt(at) - 64;
  const value = lampValues.reduce((sum, v, i) => sum + (on[i] ? v : 0), 0);
  const right = !finished && value === want;

  return (
    <div>
      <p className="font-bold">
        Word {round + 1} of {words.length}. Spell it in lamps:{" "}
        <span className="font-mono text-2xl">
          {[...word].map((c, i) => (
            <span key={i} className={i < at ? "text-pair-green" : i === at ? "underline decoration-pair-orange decoration-4 underline-offset-4" : "text-muted"}>
              {c}
            </span>
          ))}
        </span>
      </p>
      {!finished && (
        <>
          <p className="mt-2">
            The letter <strong>{word[at]}</strong> is number <strong>{want}</strong>. Turn on lamps that add up to {want}.
          </p>
          <div className="mt-4 flex max-w-md gap-2">
            {lampValues.map((v, i) => (
              <button
                key={v}
                aria-pressed={on[i]}
                aria-label={`Lamp worth ${v}, ${on[i] ? "on" : "off"}`}
                onClick={() => setOn(on.map((b, j) => (j === i ? !b : b)))}
                className={`flex-1 cursor-pointer rounded-xl border-2 border-ink py-3 text-center transition-colors ${on[i] ? "bg-pair-orange text-on-orange" : "bg-panel"}`}
              >
                <svg viewBox="0 0 24 24" className="mx-auto h-8 w-8" fill={on[i] ? "#ffe08a" : "none"} stroke="currentColor" strokeWidth={2} aria-hidden>
                  <path d="M12 3a6 6 0 0 0-3.5 10.9V17h7v-3.1A6 6 0 0 0 12 3ZM9.5 20h5" />
                </svg>
                <span className="block font-display text-2xl font-bold">{v}</span>
                <span className="block font-mono">{on[i] ? 1 : 0}</span>
              </button>
            ))}
          </div>
        </>
      )}
      <div role="status" className="mt-4 min-h-[5em]">
        {!finished && (
          <p className="text-xl">
            Your lamps say <strong className="font-mono">{on.map((b) => (b ? 1 : 0)).join("")}</strong>. That is <strong>{value}</strong>, or the letter <strong>{letterOf(value)}</strong>.
          </p>
        )}
        {right && (
          <button
            className="btn pop mt-3"
            onClick={() => {
              setAt(at + 1);
              setOn(lampValues.map(() => false));
              setHelp(false);
            }}
          >
            Yes! Lock it in
          </button>
        )}
        {!finished && !right && (
          <button className="btn btn-quiet mt-3 text-base" onClick={() => setHelp(true)}>
            Give me a hint
          </button>
        )}
        {help && !finished && !right && <p className="mt-2">Start with the biggest lamp that is not more than {want}. Take it away from {want}. Then do the same with what is left.</p>}
        {finished && (
          <>
            <Well>You spelled {word} the way a computer does!</Well>
            <button
              className="btn mt-4"
              onClick={() => {
                setRound((round + 1) % words.length);
                setAt(0);
              }}
            >
              {round === words.length - 1 ? "Play again" : "Next word"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ---- Lag: distance, busy homes and cables ----

export function LagLab() {
  const [place, setPlace] = useState(1);
  const [films, setFilms] = useState(1);
  const [wifi, setWifi] = useState(true);
  const pipe = 50;
  const id = useId();
  const { ping, full } = lag(place, films, pipe, wifi);
  const verdict = ping < 50 ? "Great! The game feels instant." : ping < 100 ? "Good. You will hardly notice." : ping < 200 ? "Hmm. You can feel a delay." : "Oh no, lag! You jump, and it happens later.";

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-place`} className="font-bold">
            Where is the game server?
          </label>
          <input id={`${id}-place`} type="range" min={0} max={places.length - 1} value={place} onChange={(e) => setPlace(+e.target.value)} aria-valuetext={places[place].name} className="mt-2 w-full accent-[#e8731a]" />
          <p>
            {places[place].name}: {places[place].km.toLocaleString("en")} km away
          </p>
        </div>
        <div>
          <label htmlFor={`${id}-films`} className="font-bold">
            How many films are on at home?
          </label>
          <input id={`${id}-films`} type="range" min={0} max={8} value={films} onChange={(e) => setFilms(+e.target.value)} className="mt-2 w-full accent-[#e8731a]" />
          <p>
            {films} {films === 1 ? "film" : "films"}. The pipe has room for {pipe / FILM}.
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="How you are joined">
        {[true, false].map((v) => (
          <button key={String(v)} aria-pressed={wifi === v} className={`${pick} ${wifi === v ? "bg-ink text-on-ink" : "bg-surface"}`} onClick={() => setWifi(v)}>
            {v ? "Wi-Fi" : "Cable"}
          </button>
        ))}
      </div>
      <div role="status" className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border-2 border-ink bg-panel px-4 py-3">
          <p className="text-base text-muted">Your ping</p>
          <p className="font-display text-4xl font-bold">{ping.toLocaleString("en")} ms</p>
          <p>{verdict}</p>
        </div>
        <div className="rounded-lg border-2 border-ink bg-panel px-4 py-3">
          <p className="text-base text-muted">The films</p>
          <p className="font-display text-4xl font-bold">{films === 0 ? "None on" : full ? "They keep stopping" : "Play fine"}</p>
          <p>{full ? "The pipe is full. Packets have to wait in a line, so your game slows down too." : place > 2 ? "The server is far, but films do not mind. They load a bit ahead." : "There is room in the pipe for all."}</p>
        </div>
      </div>
      <p className="mt-3 text-base text-muted">These numbers are a good guess, not a real test. 1,000 ms is one second.</p>
    </div>
  );
}

// ---- Fix it: four cases, four tests ----

const tests = ["Does anyone else at home have internet?", "Can you ping the router at home?", "Can you ping a far computer by its number?", "Can you open a page by its name?"];
const culprits = ["Your own tablet", "The Wi-Fi box", "The line to the street", "The name book (DNS)"];
const cases: { story: string; yes: boolean[]; answer: number; why: string }[] = [
  { story: "Your tablet will not load a thing. Your sister is on a video call.", yes: [true, false, false, false], answer: 0, why: "Your sister is fine, so the home is fine. It must be your tablet. The Wi-Fi was turned off!" },
  { story: "It is raining hard. All at once, no one can watch their film.", yes: [false, true, false, false], answer: 2, why: "You can reach the box, but not a thing past it. The storm broke the line in the street. Call the internet provider." },
  { story: "A chat app still works, but not one page will open.", yes: [false, true, true, false], answer: 3, why: "Numbers work and names do not. So the path is fine, and the name book is broken." },
  { story: "The lights on the box are all off. The cat looks guilty.", yes: [false, false, false, false], answer: 1, why: "No one can even reach the box. The cat pulled out the plug!" },
];

export function FixIt() {
  const [at, setAt] = useState(0);
  const [run, setRun] = useState<number[]>([]);
  const [said, setSaid] = useState<number | null>(null);
  const item = cases[at];
  const right = said === item.answer;

  return (
    <div>
      <p className="text-base text-muted">
        Case {at + 1} of {cases.length}
      </p>
      <p className="font-display text-2xl font-bold">{item.story}</p>
      <p className="mt-3 font-bold">Tap a test to run it.</p>
      <ul className="mt-2 grid gap-2">
        {tests.map((name, i) => (
          <li key={name}>
            <button disabled={run.includes(i)} onClick={() => setRun([...run, i])} className={`flex w-full items-center justify-between gap-3 rounded-lg border-2 border-ink bg-surface px-4 py-2 text-left ${run.includes(i) ? "" : "cursor-pointer hover:bg-panel"}`}>
              <span>{name}</span>
              <strong className={`flex-none rounded px-2 ${run.includes(i) ? (item.yes[i] ? "bg-pair-green text-on-green" : "bg-pair-brown text-on-brown") : "text-muted"}`}>{run.includes(i) ? (item.yes[i] ? "Yes" : "No") : "?"}</strong>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-4 font-bold">So where is the trouble?</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {culprits.map((name, i) => (
          <button key={name} disabled={right || run.length === 0} onClick={() => setSaid(i)} className={`${pick} disabled:cursor-default disabled:opacity-60 ${said === i ? (right ? "bg-pair-green text-on-green" : "shake bg-pair-brown text-on-brown") : "bg-surface"}`}>
            {name}
          </button>
        ))}
      </div>
      <div role="status" className="mt-3 min-h-[6em]">
        {run.length === 0 && <p className="text-muted">Run a test first. Detectives do not guess!</p>}
        {said !== null && !right && <p>Not that one. {run.length < tests.length ? "Run one more test and think again." : "Look for the first No. What does it rule out?"}</p>}
        {right && (
          <>
            <p>
              <strong>Case closed!</strong> {item.why} You used {run.length} {run.length === 1 ? "test" : "tests"}.
            </p>
            {at === cases.length - 1 && <Well>All four cases solved. You think like an expert!</Well>}
            <button
              className="btn mt-3"
              onClick={() => {
                setAt((at + 1) % cases.length);
                setRun([]);
                setSaid(null);
              }}
            >
              {at === cases.length - 1 ? "Play again" : "Next case"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ---- Passwords: letters or words? ----

const fun = ["cactus", "rocket", "puddle", "violin", "pickle", "dragon", "teapot", "wizard", "banana", "tunnel", "marble", "thunder", "button", "pirate", "waffle", "island", "magnet", "turtle", "ladder", "comet", "socket", "jungle", "mitten", "trumpet"];
const jumble = "qzxkvbwjpgfy";

export function PasswordMaker() {
  const [letters, setLetters] = useState(6);
  const [count, setCount] = useState(3);
  const [offset, setOffset] = useState(0);
  const id = useId();
  const phrase = Array.from({ length: count }, (_, i) => fun[(offset + i * 7) % fun.length]).join("-");
  const rows = [
    { label: "Random letters", n: letters, set: setLetters, min: 3, max: 16, text: Array.from({ length: letters }, (_, i) => jumble[(i * 5 + 2) % jumble.length]).join(""), time: howLong(seconds(26, letters)), unit: "letters" },
    { label: "Random words", n: count, set: setCount, min: 1, max: 6, text: phrase, time: howLong(seconds(WORDS, count)), unit: count === 1 ? "word" : "words" },
  ];

  return (
    <div>
      <p className="font-bold">A robot can make {(GUESSES / 1e9).toLocaleString("en")} billion guesses a second. How long can you hold it off?</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {rows.map((row, i) => (
          <div key={row.label} className="rounded-xl border-2 border-ink bg-panel p-4">
            <label htmlFor={`${id}-${i}`} className="font-bold">
              {row.label}: {row.n}
            </label>
            <input id={`${id}-${i}`} type="range" min={row.min} max={row.max} value={row.n} onChange={(e) => row.set(+e.target.value)} aria-valuetext={`${row.n} ${row.unit}`} className="mt-2 w-full accent-[#e8731a]" />
            <p className="mt-2 min-h-[3.2em] font-mono font-bold break-all">{row.text}</p>
            <p className="mt-2 text-base text-muted">Time to guess it</p>
            <p role="status" className="font-display text-2xl font-bold">
              {row.time}
            </p>
          </div>
        ))}
      </div>
      <button className="btn btn-quiet mt-4 text-base" onClick={() => setOffset((offset + 5) % fun.length)}>
        Show me new words
      </button>
      <p className="mt-3 text-base text-muted">
        This is for words picked by dice from a list of {WORDS.toLocaleString("en")}. The words above are only to show you how it looks. Do not use them! And never type a real password into a page like this.
      </p>
    </div>
  );
}

// ---- Secret codes: find the key ----

export function CodeBreaker() {
  const [at, setAt] = useState(0);
  const [key, setKey] = useState(0);
  const id = useId();
  const note = notes[at];
  const secret = shift(note.text, note.key);
  const tried = shift(secret, -key);
  const solved = tried === note.text;

  return (
    <div>
      <p className="text-base text-muted">
        Secret note {at + 1} of {notes.length}
      </p>
      <p className="rounded-lg border-2 border-ink bg-[#0b1220] px-4 py-3 font-mono text-xl font-bold text-[#f0a35e]">{secret}</p>
      <label htmlFor={id} className="mt-4 block font-bold">
        Try a key: move each letter back by {key}
      </label>
      <div className="mt-2 flex items-center gap-3">
        <button className={`${pick} bg-surface`} aria-label="One less" onClick={() => setKey(Math.max(0, key - 1))}>
          -
        </button>
        <input id={id} type="range" min={0} max={25} value={key} onChange={(e) => setKey(+e.target.value)} className="w-full max-w-md accent-[#e8731a]" />
        <button className={`${pick} bg-surface`} aria-label="One more" onClick={() => setKey(Math.min(25, key + 1))}>
          +
        </button>
      </div>
      <p role="status" className={`mt-4 rounded-lg border-2 border-ink px-4 py-3 font-mono text-xl font-bold ${solved ? "bg-pair-green text-on-green" : "bg-panel"}`}>
        {tried}
      </p>
      {solved ? (
        <>
          <Well>You cracked it! The key was {note.key}.</Well>
          <button
            className="btn mt-4"
            onClick={() => {
              setAt((at + 1) % notes.length);
              setKey(0);
            }}
          >
            {at === notes.length - 1 ? "Play again" : "Next note"}
          </button>
        </>
      ) : (
        <p className="mt-2 text-base text-muted">Hint: move the key until you see real words. {at === 0 ? "Caesar liked the number 3." : "Look for a short word, like THE or A."}</p>
      )}
    </div>
  );
}

// ---- Fingerprints: a hash you can see ----

const paint = ["#e8731a", "#2e9b57", "#2563c9", "#7a4b2a", "#ffd166", "#ffffff", "#0b1220", "#d8457b"];

function Print({ hash, label }: { hash: string; label: string }) {
  // The first 32 hash digits, one coloured tile each.
  return (
    <div>
      <p className="font-bold">{label}</p>
      <div className="mt-1 grid w-48 grid-cols-8 overflow-hidden rounded-lg border-2 border-ink" aria-hidden>
        {[...hash.slice(0, 32)].map((d, i) => (
          <span key={i} className="aspect-square" style={{ background: paint[parseInt(d, 16) % paint.length] }} />
        ))}
      </div>
      <p className="mt-1 font-mono text-base">{hash.slice(0, 12)}...</p>
    </div>
  );
}

export function Fingerprint() {
  const [text, setText] = useState("The cat sat on the mat");
  const [saved, setSaved] = useState("The cat sat on the mat");
  const id = useId();
  const [now, before] = [sha256(text), sha256(saved)];
  const same = now === before;

  return (
    <div>
      <label htmlFor={id} className="font-bold">
        Change the words. Watch the fingerprint.
      </label>
      <input id={id} value={text} maxLength={60} onChange={(e) => setText(e.target.value)} autoComplete="off" spellCheck={false} className="mt-1 w-full rounded-lg border-2 border-ink bg-surface px-3 py-2 font-mono" />
      <div className="mt-4 flex flex-wrap gap-8">
        <Print hash={before} label="The one you saved" />
        <Print hash={now} label="The one you have now" />
      </div>
      <p role="status" className={`mt-4 border-l-8 bg-panel px-4 py-3 ${same ? "border-pair-green" : "border-pair-orange"}`}>
        {same ? "They match! So the words are just the same as the ones you saved." : "They do not match! Someone changed the words. Even one small dot is enough."}
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        <button className="btn btn-quiet text-base" onClick={() => setText(saved.replace(/a/i, "u") === saved ? saved + "." : saved.replace(/a/i, "u"))}>
          Change one letter for me
        </button>
        <button className="btn btn-quiet text-base" onClick={() => setText(saved)}>
          Put it back
        </button>
        <button className="btn btn-quiet text-base" onClick={() => setSaved(text)}>
          Save this one
        </button>
      </div>
    </div>
  );
}

// ---- Bots: how many can the site take? ----

export function BotFlood() {
  const [bots, setBots] = useState(0);
  const [shield, setShield] = useState(false);
  const id = useId();
  const { asked, served } = flood(bots, shield);
  const happy = Math.round(served * 10);
  const word = served === 1 ? "All the real visitors get in." : served > 0.5 ? "It is getting slow. Some people give up." : "The site is down! Hardly anyone can get in.";

  return (
    <div>
      <label htmlFor={id} className="font-bold">
        Bots in the attack: {bots.toLocaleString("en")}
      </label>
      <input id={id} type="range" min={0} max={2000} step={20} value={bots} onChange={(e) => setBots(+e.target.value)} className="mt-2 w-full accent-[#e8731a]" />
      <p className="mt-2">
        The site can answer <strong>{CAN_SERVE.toLocaleString("en")}</strong> questions a second. It is being asked <strong>{asked.toLocaleString("en")}</strong>.
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5" aria-hidden>
        {Array.from({ length: 10 }, (_, i) => (
          <svg key={i} viewBox="0 0 24 24" className="h-10 w-10" fill={i < happy ? "#2e9b57" : "var(--line)"} stroke="var(--ink)" strokeWidth={1.5}>
            <circle cx={12} cy={7} r={4.5} />
            <path d="M4 22c0-6 3.5-9 8-9s8 3 8 9z" />
          </svg>
        ))}
      </div>
      <p role="status" className="mt-2 min-h-[3em] font-bold">
        {happy} in 10 real people get in. {word}
      </p>
      <button aria-pressed={shield} className={`btn ${shield ? "" : "btn-quiet"} text-base`} onClick={() => setShield(!shield)}>
        {shield ? "The filter is on" : "Turn on a filter"}
      </button>
      <p className="mt-2 text-base text-muted">A filter is a big company that stands in front of the site. It spots most of the bots and throws them out. Lots of big sites use one.</p>
    </div>
  );
}

// ---- The final mission ----

export function DefendSchool() {
  const [picked, setPicked] = useState<ShieldId[]>([]);
  const [wave, setWave] = useState(0); // how many attacks have been shown
  const [started, setStarted] = useState(false);
  const spent = cost(picked);
  const result = holds(picked);
  const over = started && wave === attacks.length;
  const score = result.filter(Boolean).length;

  const reset = () => {
    setStarted(false);
    setWave(0);
  };

  return (
    <div>
      <p className="font-display text-2xl font-bold" role="status">
        Coins left: {COINS - spent} of {COINS}
      </p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {shields.map((s) => {
          const mine = picked.includes(s.id);
          const canBuy = mine || spent + s.cost <= COINS;
          return (
            <li key={s.id}>
              <button
                aria-pressed={mine}
                disabled={started || !canBuy}
                onClick={() => setPicked(mine ? picked.filter((p) => p !== s.id) : [...picked, s.id])}
                className={`h-full w-full rounded-lg border-2 border-ink px-4 py-2 text-left ${mine ? "bg-pair-blue text-on-blue" : "bg-surface"} ${started ? "" : canBuy ? "cursor-pointer" : "opacity-50"}`}
              >
                <strong className="block">
                  {s.name} ({s.cost} {s.cost === 1 ? "coin" : "coins"})
                </strong>
                <span className="block text-base">{s.does}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {!started ? (
        <button
          className="btn mt-4"
          disabled={picked.length === 0}
          onClick={() => {
            setStarted(true);
            setWave(1);
          }}
        >
          Start the attacks
        </button>
      ) : (
        <>
          <ol className="mt-5 space-y-2" aria-live="polite">
            {attacks.slice(0, wave).map((a, i) => (
              <li key={a.name} className={`pop border-l-8 bg-panel px-4 py-2 ${result[i] ? "border-pair-green" : "border-pair-brown"}`}>
                <strong>
                  {i + 1}. {a.name}.
                </strong>{" "}
                <span className={result[i] ? "" : "text-warn"}>{result[i] ? "Held!" : "It got through."}</span> {result[i] ? a.held : a.lost}
                {!result[i] && over && <span className="block text-base">What helps: {shields.filter((s) => a.stops.includes(s.id)).map((s) => s.name).join(" or ")}.</span>}
              </li>
            ))}
          </ol>
          {over ? (
            <div role="status">
              <p className="mt-4 font-display text-3xl font-bold">
                You stopped {score} of {attacks.length}.
              </p>
              {score === attacks.length ? <Well>Perfect! The school is safe, and you are a true defender.</Well> : <p className="mt-1">{score >= 4 ? "Great work! Real teams would be proud. Can you stop even more?" : "The school needs a new plan. Look at what got through, then try again."}</p>}
              <button className="btn mt-4" onClick={reset}>
                Try a new plan
              </button>
            </div>
          ) : (
            <button className="btn mt-4" onClick={() => setWave(wave + 1)}>
              Next attack
            </button>
          )}
        </>
      )}
    </div>
  );
}

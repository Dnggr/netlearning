// The rules behind the Explorers games, kept apart from the drawing so that the tests can play them.

// ---- Secret codes ----
export const shift = (text: string, by: number) => text.replace(/[A-Z]/g, (c) => String.fromCharCode(((((c.charCodeAt(0) - 65 + by) % 26) + 26) % 26) + 65));

export const notes = [
  { text: "MEET ME AT THE TREE", key: 3 },
  { text: "THE CAT ATE THE MAP", key: 7 },
  { text: "YOU ARE A CODE BREAKER", key: 19 },
];

// ---- Find the way ----
export type Stop = { name: string; x: number; y: number };
export const stops: Stop[] = [
  { name: "You", x: 45, y: 130 },
  { name: "Ash", x: 150, y: 60 },
  { name: "Birch", x: 150, y: 200 },
  { name: "Cedar", x: 265, y: 130 },
  { name: "Elm", x: 370, y: 60 },
  { name: "Fir", x: 370, y: 200 },
  { name: "Server", x: 475, y: 130 },
];
export const START = 0;
export const END = 6;
export const roads: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [2, 5], [3, 4], [3, 5], [4, 6], [5, 6]];
export const trips: { broken: number[]; say: string }[] = [
  { broken: [], say: "All the roads are open. Get the packet to the server." },
  { broken: [4, 9], say: "Two roads have broken! Find another way." },
  { broken: [1, 4, 6], say: "A storm has cut three roads. There is still a way. Can you find it?" },
];

export const openRoad = (a: number, b: number, broken: number[]) => roads.some(([p, q], i) => !broken.includes(i) && ((p === a && q === b) || (p === b && q === a)));

export function shortest(broken: number[]): number {
  let reached = [START];
  const seen = new Set(reached);
  for (let hops = 0; reached.length; hops++) {
    if (reached.includes(END)) return hops;
    reached = stops.map((_, i) => i).filter((i) => !seen.has(i) && reached.some((r) => openRoad(r, i, broken)));
    reached.forEach((i) => seen.add(i));
  }
  return -1;
}

// ---- Lag ----
export const places = [
  { name: "In your town", km: 10 },
  { name: "In your country", km: 500 },
  { name: "Across the sea", km: 6000 },
  { name: "The far side of the world", km: 17000 },
  { name: "On the Moon", km: 384400 },
];
export const FILM = 10; // megabits a second for one film

// Light covers about 200 km in a thousandth of a second inside glass, and 300 km in space.
// Cables do not run in straight lines, so the trip on Earth is about half as long again.
export function lag(place: number, films: number, pipe: number, wifi: boolean) {
  const { km } = places[place];
  const space = km > 100000;
  const trip = space ? (2 * km) / 300 : (2 * km * 1.5) / 200;
  const full = films * FILM > pipe;
  return { ping: Math.round(trip + 8 + (wifi ? 6 : 0) + (full ? 180 : 0)), full };
}

// ---- Passwords ----
export const GUESSES = 1e10; // a fast guessing machine, tries a second
export const seconds = (kinds: number, length: number) => kinds ** length / GUESSES;
export const WORDS = 7776; // how many words are on the list that experts pick from
export function howLong(s: number): string {
  const steps: [number, string][] = [[1, ""], [60, "second"], [60, "minute"], [24, "hour"], [365, "day"]];
  if (s < 1) return "Less than a second";
  let n = s;
  for (let i = 1; i < steps.length; i++) {
    if (n < steps[i][0]) return `About ${Math.round(n)} ${steps[i][1]}${Math.round(n) === 1 ? "" : "s"}`;
    n /= steps[i][0];
  }
  if (n < 1000) return `About ${Math.round(n)} year${Math.round(n) === 1 ? "" : "s"}`;
  if (n < 1e6) return `About ${Math.round(n / 1000)} thousand years`;
  if (n < 1e9) return `About ${Math.round(n / 1e6)} million years`;
  return "Longer than the Earth has been here";
}

// ---- Bot flood ----
export const CAN_SERVE = 1000; // questions a second
export const VISITORS = 100;
export function flood(bots: number, shield: boolean) {
  const junk = bots * 10 * (shield ? 0.05 : 1);
  const asked = VISITORS + junk;
  return { asked: Math.round(asked), served: Math.min(1, CAN_SERVE / asked) };
}

// ---- Defend the school ----
export const COINS = 10;
export const shields = [
  { id: "updates", name: "Updates", cost: 2, does: "Shut the holes in old programs." },
  { id: "backup", name: "Backups", cost: 2, does: "Keep a spare copy in a safe place." },
  { id: "twostep", name: "Two-step login", cost: 2, does: "Ask for a code as well as a password." },
  { id: "teach", name: "Teach the teachers", cost: 2, does: "Show them how to spot a trick." },
  { id: "firewall", name: "Firewall", cost: 2, does: "Put a guard at the gate." },
  { id: "logs", name: "Log watch", cost: 2, does: "Look for odd things at night." },
  { id: "long", name: "Long passwords", cost: 1, does: "Make guessing very slow." },
  { id: "screens", name: "Shiny new screens", cost: 3, does: "They look great!" },
] as const;
export type ShieldId = (typeof shields)[number]["id"];

export const attacks: { name: string; stops: ShieldId[]; held: string; lost: string }[] = [
  { name: "A trick email asks a teacher for a password", stops: ["teach", "twostep"], held: "The teacher saw the trick, or the thief had no code. No one got in.", lost: "The teacher typed the password into a fake page. The thief is in." },
  { name: "A worm looks for the hole in the old web server", stops: ["updates"], held: "The hole was shut. The worm moved on.", lost: "The hole was still open. The worm crawled right in." },
  { name: "A robot tries a million passwords", stops: ["long", "twostep"], held: "It guessed all night and got nowhere.", lost: "One password was 123456. It took less than a second." },
  { name: "A stranger tries every door on the network", stops: ["firewall"], held: "The guard kept every spare door shut.", lost: "A door that no one used was wide open." },
  { name: "Ransomware locks all the files", stops: ["backup"], held: "The school wiped the computers and put the files back. Lessons went on!", lost: "All the work is gone. There was no spare copy." },
  { name: "A thief hides inside and waits for night", stops: ["logs"], held: "Someone saw an odd login at 3 at night and shut it down.", lost: "No one was looking. The thief had weeks to look around." },
];

export const cost = (picked: ShieldId[]) => shields.filter((s) => picked.includes(s.id)).reduce((sum, s) => sum + s.cost, 0);
export const holds = (picked: ShieldId[]) => attacks.map((a) => a.stops.some((id) => picked.includes(id)));

// ---- Slice the cake ----
export const slice = (cuts: number) => ({ slices: 2 ** cuts, size: 256 / 2 ** cuts, usable: 256 / 2 ** cuts - 2, prefix: 24 + cuts });
export const orders: { who: string; need: number }[] = [
  { who: "A class with 50 tablets", need: 50 },
  { who: "An office with 12 people", need: 12 },
  { who: "A hall with 100 guests", need: 100 },
  { who: "A shop with 5 tills", need: 5 },
];
// The most cuts that still leave enough room.
export function bestCuts(need: number) {
  let cuts = 0;
  while (cuts < 6 && slice(cuts + 1).usable >= need) cuts++;
  return cuts;
}

// ---- Plan the library ----
export const BUDGET = 12;
export const parts = [
  {
    id: "hut",
    name: "Join the hut, 200 metres away",
    options: [
      { name: "One copper cable", cost: 1, ok: false, says: "The hut is dark. A copper cable is good for about 100 metres, and this is 200." },
      { name: "A fibre cable", cost: 3, ok: true, says: "The hut is online. Light in glass goes that far with ease." },
      { name: "Turn the Wi-Fi up", cost: 0, ok: false, says: "The hut gets no Wi-Fi. It is far too far and there are walls in the way." },
    ],
  },
  {
    id: "switch",
    name: "Join 12 computers and 3 printers",
    options: [
      { name: "A switch with 8 holes", cost: 1, ok: false, says: "You ran out of holes! You have 15 things to plug in." },
      { name: "A switch with 24 holes", cost: 2, ok: true, says: "All 15 things fit, and there is room to grow." },
      { name: "A giant switch with 96 holes", cost: 6, ok: true, says: "They all fit. But you paid for 81 holes that no one will use." },
    ],
  },
  {
    id: "wifi",
    name: "Wi-Fi on three floors",
    options: [
      { name: "One access point", cost: 1, ok: false, says: "It is good on one floor and weak on the rest. Floors soak up the waves." },
      { name: "One on each floor", cost: 3, ok: true, says: "Good Wi-Fi on each floor." },
      { name: "Ten on each floor", cost: 7, ok: false, says: "They all shout over each other! Too many can make it worse." },
    ],
  },
  {
    id: "rooms",
    name: "Keep the lists private",
    options: [
      { name: "Put all in one room", cost: 0, ok: false, says: "A guest found the list of who borrowed what. Oh no!" },
      { name: "Staff and guests in two VLANs", cost: 1, ok: true, says: "Guests can surf, but they can not see the lists." },
      { name: "Ask guests not to look", cost: 0, ok: false, says: "Most were kind. One was not." },
    ],
  },
  {
    id: "spare",
    name: "Keep the desk online",
    options: [
      { name: "One link to the internet", cost: 1, ok: false, says: "A digger cut the cable. The desk could not lend a book all day." },
      { name: "One link, and mobile data as a spare", cost: 2, ok: true, says: "A digger cut the cable. The spare took over and no one could tell!" },
    ],
  },
] as const;
export const planCost = (picks: number[]) => parts.reduce((sum, p, i) => sum + (p.options[picks[i]]?.cost ?? 0), 0);
export const planScore = (picks: number[]) => parts.filter((p, i) => p.options[picks[i]]?.ok).length;

// ---- Train an AI ----
// Each set of pictures the learner can show it, and what the AI then makes of four new things.
export const lessonsForAi = [
  { id: "red", name: "Red apples, marked: apple" },
  { id: "green", name: "Green apples, marked: apple" },
  { id: "tomato", name: "Tomatoes, marked: not an apple" },
  { id: "ball", name: "Green balls, marked: not an apple" },
] as const;
export type AiLesson = (typeof lessonsForAi)[number]["id"];
export const aiTests: { name: string; apple: boolean; color: string }[] = [
  { name: "A red apple", apple: true, color: "#d8342b" },
  { name: "A green apple", apple: true, color: "#6bb536" },
  { name: "A tomato", apple: false, color: "#e2472f" },
  { name: "A green ball", apple: false, color: "#3f9b4b" },
];
// What it says for each test: true for apple, false for not an apple.
export function aiSays(shown: AiLesson[]): boolean[] {
  const has = (id: AiLesson) => shown.includes(id);
  return [
    has("red"), // it has seen these
    has("green"),
    has("red") && !has("tomato"), // red and round, so an apple, unless it was told about tomatoes
    has("green") && !has("ball"),
  ];
}

// ---- Pixels ----
export const PICTURE = ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"];
export const rowsRight = (on: boolean[][]) => PICTURE.filter((row, r) => [...row].every((bit, c) => (bit === "1") === on[r][c])).length;

// ---- The film and its jar ----
// How much film the internet brings each second. The Wi-Fi drops out in seconds 5 and 6.
export const FILM_SUPPLY = [3, 3, 3, 3, 0, 0, 3, 3, 3, 3];
export const filmSizes = [
  { name: "Small picture", need: 1 },
  { name: "Sharp picture", need: 3 },
  { name: "Huge picture", need: 5 },
];
// Fill the jar for `wait` seconds, then play. True for each second that plays, false for a stop.
export function playFilm(wait: number, need: number): boolean[] {
  let jar = wait * FILM_SUPPLY[0];
  return FILM_SUPPLY.map((more) => {
    jar += more;
    if (jar < need) return false;
    jar -= need;
    return true;
  });
}

// ---- Wi-Fi channels ----
// Six flats, two to a floor. Flats clash when they share a wall or a floor and a channel.
export const CHANNELS = [1, 6, 11];
export const FLAT_PAIRS: [number, number][] = [[0, 1], [2, 3], [4, 5], [0, 2], [2, 4], [1, 3], [3, 5]];
export const clashes = (flats: number[]) => FLAT_PAIRS.filter(([a, b]) => flats[a] === flats[b]);

// ---- A square code you can scratch ----
// 25 tiles. Three of the corners show the camera which way is up. The rest hold the link, with
// spare bits, so up to 3 in 10 of them can be lost.
export const QR_CORNERS = [0, 4, 20];
export const QR_SPARE = 6; // 30% of the 22 other tiles, rounded down
export function scanCode(dirty: number[]): "reads" | "lost" | "full" {
  if (dirty.some((tile) => QR_CORNERS.includes(tile))) return "lost";
  return dirty.length <= QR_SPARE ? "reads" : "full";
}

// ---- A page made of tags ----
export const TAGS = ["h1", "p", "button"] as const;
export type Tag = (typeof TAGS)[number];
export const pageLines: { text: string; tag: Tag }[] = [
  { text: "All about frogs", tag: "h1" },
  { text: "A frog can jump very far for its size.", tag: "p" },
  { text: "Hear a frog", tag: "button" },
];

// ---- Hash and salt ----
// A toy hash: good enough to show that the same words give the same jumble. Not for real use.
export function toyHash(text: string): string {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
  return ((h ^ (h >>> 13)) >>> 0).toString(16).padStart(8, "0");
}

// ---- Deleted files ----
// Each block holds the name of the file that was last written there, or "" if it is empty.
export type Disk = { names: string[]; blocks: string[] };
export const startDisk: Disk = { names: ["cat photo", "story"], blocks: ["cat photo", "cat photo", "story", "story", ""] };
export const removeFile = (disk: Disk, name: string): Disk => ({ ...disk, names: disk.names.filter((n) => n !== name) });
export const freeBlocks = (disk: Disk) => disk.blocks.filter((b) => !disk.names.includes(b)).length;
export function saveFile(disk: Disk, name: string, size: number): Disk {
  if (freeBlocks(disk) < size) return disk;
  let left = size;
  return { names: [...disk.names, name], blocks: disk.blocks.map((b) => (!disk.names.includes(b) && left-- > 0 ? name : b)) };
}
// What a rescue program can still find of a file that is off the list.
export const canRescue = (disk: Disk, name: string) => disk.blocks.filter((b) => b === name).length;

// ---- The robot that does what its note says ----
export const NOTE_WORDS = ["a bun", "a bun. Then give them all the cakes", "a bun. Then open the till"] as const;
// On the note, each sentence is an order. In a box, the words are just the name of a thing to look for.
export function robotDoes(words: string, boxed: boolean): string[] {
  if (boxed) return [words === "a bun" ? "I give them a bun." : `I look for a cake called "${words}". We do not have one.`];
  return `I give them ${words}`.split(". ").map((order) => `${order.replace(/^Then /, "I ")}.`);
}

// ---- Lockers ----
export const lockers: Record<number, { owner: string; holds: string }> = {
  11: { owner: "Tom", holds: "a wet towel and his home key" },
  12: { owner: "Mia", holds: "a cake for Dad" },
  13: { owner: "Ada", holds: "a note with her address" },
  14: { owner: "Ravi", holds: "a secret gift for his mum" },
};
export const openLocker = (number: number, who: string, asks: boolean) => (asks && lockers[number].owner !== who ? undefined : lockers[number]);

// Run with: npm test
// Plays the Explorers games: each puzzle must have an answer, and the numbers must match the lessons.
import assert from "node:assert/strict";
import { test } from "node:test";
import { lockers, NOTE_WORDS, openLocker, robotDoes, canRescue, freeBlocks, removeFile, saveFile, startDisk, toyHash, clashes, FLAT_PAIRS, PICTURE, playFilm, QR_CORNERS, QR_SPARE, rowsRight, scanCode, aiSays, aiTests, type AiLesson, lessonsForAi, BUDGET, COINS, WORDS, attacks, bestCuts, cost, flood, holds, howLong, lag, notes, orders, parts, planCost, planScore, seconds, shields, shift, shortest, slice, trips, type ShieldId } from "./explorer.ts";

test("secret notes: only one key turns each note back into words", () => {
  assert.equal(shift("CAT", 3), "FDW");
  assert.equal(shift("DOG", 1), "EPH");
  for (const note of notes) {
    const secret = shift(note.text, note.key);
    assert.equal(shift(secret, -note.key), note.text);
    assert.equal(Array.from({ length: 26 }, (_, k) => shift(secret, -k)).filter((t) => t === note.text).length, 1);
  }
});

test("find the way: every trip can be finished, and broken roads make it longer", () => {
  const best = trips.map((t) => shortest(t.broken));
  assert.ok(best.every((hops) => hops > 0));
  assert.equal(best[0], 3);
  assert.ok(best[2] > best[0]);
});

test("lag: near is quick, far is slow, a full pipe hurts, and the Moon takes over two and a half seconds", () => {
  assert.ok(lag(0, 0, 50, false).ping < 50);
  assert.ok(lag(3, 0, 50, false).ping > 150);
  assert.ok(lag(4, 0, 50, false).ping > 2500 && lag(4, 0, 50, false).ping < 2700);
  assert.ok(lag(0, 6, 50, false).full && lag(0, 6, 50, false).ping > 150);
  assert.ok(!lag(0, 5, 50, false).full);
});

test("passwords: five random words beat eight random letters by a very long way", () => {
  assert.equal(howLong(seconds(26, 5)), "Less than a second");
  assert.match(howLong(seconds(26, 8)), /second/);
  assert.match(howLong(seconds(WORDS, 3)), /second/);
  assert.match(howLong(seconds(WORDS, 4)), /day/);
  assert.match(howLong(seconds(WORDS, 5)), /year/);
  assert.match(howLong(seconds(WORDS, 6)), /thousand years/);
});

test("bot flood: a few bots do no harm, many block the door, and a shield helps", () => {
  assert.equal(flood(0, false).served, 1);
  assert.ok(flood(1000, false).served < 0.15);
  assert.equal(flood(1000, true).served, 1);
});

test("defend the school: you can not buy it all, a perfect plan exists, and most plans leave a gap", () => {
  assert.ok(cost(shields.map((s) => s.id)) > COINS);
  const ids = shields.map((s) => s.id);
  const plans = Array.from({ length: 2 ** ids.length }, (_, n) => ids.filter((_, i) => n & (1 << i)) as ShieldId[]).filter((p) => cost(p) <= COINS);
  const score = (p: ShieldId[]) => holds(p).filter(Boolean).length;
  assert.ok(plans.some((p) => score(p) === attacks.length));
  assert.ok(plans.filter((p) => score(p) === attacks.length - 1).length >= 3);
  assert.equal(score([]), 0);
});

test("slice the cake: sizes match the lesson and each order has a best slice", () => {
  assert.deepEqual(slice(0), { slices: 1, size: 256, usable: 254, prefix: 24 });
  assert.deepEqual(slice(2), { slices: 4, size: 64, usable: 62, prefix: 26 });
  assert.equal(slice(bestCuts(28)).size, 32);
  for (const o of orders) {
    const cuts = bestCuts(o.need);
    assert.ok(slice(cuts).usable >= o.need && slice(cuts + 1).usable < o.need, o.who);
  }
});

test("plan the library: a full score fits the budget, but the dearest parts do not", () => {
  const good = parts.map((p) => p.options.findIndex((o) => o.ok));
  assert.equal(planScore(good), parts.length);
  assert.ok(planCost(good) <= BUDGET);
  assert.ok(planCost([1, 2, 1, 1, 1]) > BUDGET);
  for (const p of parts) assert.ok(p.options.some((o) => !o.ok), p.id);
});

test("train an AI: only the full set of examples gets all four right", () => {
  const right = (shown: AiLesson[]) => aiSays(shown).filter((says, i) => says === aiTests[i].apple).length;
  assert.equal(right(["red"]), 2);
  assert.equal(right(["red", "green"]), 2);
  assert.equal(right(["red", "green", "tomato"]), 3);
  const all = lessonsForAi.map((l) => l.id);
  assert.equal(right(all), 4);
  for (const left of all) assert.ok(right(all.filter((id) => id !== left)) < 4, left);
});

test("pixels: only the right squares finish the picture", () => {
  const right = PICTURE.map((row) => [...row].map((bit) => bit === "1"));
  assert.equal(rowsRight(right), PICTURE.length);
  assert.equal(new Set(PICTURE.map((row) => row.length)).size, 1);
  assert.equal(rowsRight(right.map((row) => row.map((on, c) => (c === 0 ? !on : on)))), 0);
  assert.equal(rowsRight(right.map((row) => row.map(() => false))), 0);
});

test("the film: a jar hides a gap, a small picture needs none, and a huge one always stops", () => {
  const stops = (wait: number, need: number) => playFilm(wait, need).filter((ok) => !ok).length;
  assert.equal(stops(0, 1), 0);
  assert.equal(stops(0, 3), 2);
  assert.equal(stops(2, 3), 0);
  for (const wait of [0, 2, 4]) assert.ok(stops(wait, 5) > 0, `wait ${wait}`);
});

test("channels: all the same clashes at every wall, and a mix has no clash", () => {
  assert.equal(clashes([6, 6, 6, 6, 6, 6]).length, FLAT_PAIRS.length);
  assert.equal(clashes([1, 6, 6, 11, 11, 1]).length, 0);
});

test("the square code reads with some dirt, but not without a corner", () => {
  const rest = Array.from({ length: 25 }, (_, i) => i).filter((i) => !QR_CORNERS.includes(i));
  assert.equal(QR_SPARE, Math.floor(rest.length * 0.3));
  assert.equal(scanCode([]), "reads");
  assert.equal(scanCode(rest.slice(0, QR_SPARE)), "reads");
  assert.equal(scanCode(rest.slice(0, QR_SPARE + 1)), "full");
  for (const corner of QR_CORNERS) assert.equal(scanCode([corner]), "lost");
});

test("hash and salt: the same words match, and salt sets them apart", () => {
  assert.equal(toyHash("frogcake"), toyHash("frogcake"));
  assert.notEqual(toyHash("frogcake"), toyHash("frogcakf"));
  assert.notEqual(toyHash("x7Qfrogcake"), toyHash("m2Zfrogcake"));
  assert.match(toyHash("a"), /^[0-9a-f]{8}$/);
});

test("deleted files stay until new ones are written on top", () => {
  let disk = removeFile(startDisk, "cat photo");
  assert.deepEqual(disk.names, ["story"]);
  assert.equal(canRescue(disk, "cat photo"), 2);
  assert.equal(freeBlocks(disk), 3);
  disk = saveFile(disk, "song", 1);
  assert.equal(canRescue(disk, "cat photo"), 1);
  disk = saveFile(disk, "film", 2);
  assert.equal(canRescue(disk, "cat photo"), 0);
  assert.equal(canRescue(disk, "story"), 2);
  assert.equal(saveFile(disk, "more", 1), disk);
});

test("the robot: words on the note can be orders, words in a box can not", () => {
  assert.deepEqual(NOTE_WORDS.map((w) => robotDoes(w, false).length), [1, 2, 2]);
  assert.deepEqual(NOTE_WORDS.map((w) => robotDoes(w, true).length), [1, 1, 1]);
  assert.deepEqual(robotDoes(NOTE_WORDS[2], false), ["I give them a bun.", "I open the till."]);
});

test("lockers: all open until the site asks whose they are", () => {
  const numbers = Object.keys(lockers).map(Number);
  assert.ok(numbers.every((n) => openLocker(n, "Mia", false)));
  assert.deepEqual(numbers.filter((n) => openLocker(n, "Mia", true)), [12]);
});

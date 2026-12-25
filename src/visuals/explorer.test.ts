// Run with: npm test
// Plays the Explorers games: each puzzle must have an answer, and the numbers must match the lessons.
import assert from "node:assert/strict";
import { test } from "node:test";
import { COINS, WORDS, attacks, cost, flood, holds, howLong, lag, notes, seconds, shields, shift, shortest, trips, type ShieldId } from "./explorer.ts";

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

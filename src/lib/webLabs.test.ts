import assert from "node:assert/strict";
import { test } from "node:test";
import { askGlued, askSafely, escaped, MEMBERS, openOrder, readAsPage } from "./webLabs.ts";

const names = (typed: string) => askGlued(typed).rows.map((row) => row.name);

test("the glued question can be bent, and the safe one cannot", () => {
  assert.deepEqual(names("Mia"), ["Mia"]);
  assert.deepEqual(names("Nobody"), []);
  assert.deepEqual(names(""), []);
  // An honest name with a quote in it breaks the question.
  assert.equal(askGlued("O'Neil").error, true);
  for (const trick of ["x' OR 'a'='a", "' or 1=1 --", "x' OR '1'='1' -- "]) {
    assert.equal(names(trick).length, MEMBERS.length, trick);
    assert.deepEqual(askSafely(trick), { rows: [] }, trick);
  }
  assert.deepEqual(names("x' OR name='Zoe"), ["Zoe"]);
  assert.deepEqual(names("Mia'--"), ["Mia"]);
  assert.deepEqual(names("Mia -- hello"), []);
  for (const broken of ["'", "Mia' OR", "Mia' ; x", "a' = 'b' = 'c", "Mia' '"]) assert.equal(askGlued(broken).error, true, broken);
  assert.deepEqual(
    askSafely("O'Neil").rows.map((row) => row.name),
    ["O'Neil"],
  );
});

test("a comment is text, bold text or a program", () => {
  assert.deepEqual(readAsPage("Nice photo!"), [{ kind: "text", text: "Nice photo!" }]);
  assert.deepEqual(readAsPage("So <b>nice</b>!"), [
    { kind: "text", text: "So " },
    { kind: "bold", text: "nice" },
    { kind: "text", text: "!" },
  ]);
  assert.deepEqual(readAsPage("<script>steal()</script>"), [{ kind: "run", text: "steal()" }]);
  assert.equal(escaped("<b>&"), "&lt;b&gt;&amp;");
});

test("an order opens for its owner only when the server checks", () => {
  assert.equal(openOrder(1041, "Mia", true).code, 200);
  assert.equal(openOrder(1042, "Mia", true).code, 403);
  assert.equal(openOrder(1042, "Mia", true).order, undefined);
  assert.equal(openOrder(1042, "Mia", false).order?.owner, "Ada");
  assert.equal(openOrder(7, "Mia", false).code, 404);
});

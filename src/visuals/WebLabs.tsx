"use client";
import { useId, useState } from "react";
import { askGlued, askSafely, escaped, glued, MEMBERS, openOrder, readAsPage } from "@/lib/webLabs";

const FIELD = "mt-1 w-full rounded-lg border-2 border-ink bg-surface px-3 py-2 font-mono";
const SCREEN = "rounded-lg border-2 border-ink bg-[#0b1220] px-4 py-3 font-mono text-base text-white";

// Two ways to build the same site, side by side with the lab: the careless one and the careful one.
function Switch({ label, safe, set, names }: { label: string; safe: boolean; set: (safe: boolean) => void; names: [string, string] }) {
  return (
    <div role="group" aria-label={label} className="mt-4 flex flex-wrap items-center gap-2">
      <span className="font-bold">{label}</span>
      {names.map((name, i) => (
        <button key={name} aria-pressed={safe === !!i} className={`btn whitespace-normal text-base ${safe === !!i ? "" : "btn-quiet"}`} onClick={() => set(!!i)}>
          {name}
        </button>
      ))}
    </div>
  );
}

const Tries = ({ tries, use }: { tries: [string, string][]; use: (text: string) => void }) => (
  <div className="mt-2 flex flex-wrap gap-2">
    {tries.map(([name, text]) => (
      <button key={name} className="btn btn-quiet whitespace-normal text-base" onClick={() => use(text)}>
        {name}
      </button>
    ))}
  </div>
);

const Verdict = ({ good, title, children }: { good: boolean; title: string; children: React.ReactNode }) => (
  <p role="status" className={`mt-3 border-l-8 bg-panel px-4 py-3 ${good ? "border-pair-green" : "border-pair-brown"}`}>
    <strong>{title}</strong> {children}
  </p>
);

// SQL injection: what you type becomes part of the question that the site asks its database.
export function QueryLab() {
  const [typed, setTyped] = useState("Mia");
  const [safe, setSafe] = useState(false);
  const id = useId();
  const answer = safe ? askSafely(typed) : askGlued(typed);
  const everyone = answer.rows.length === MEMBERS.length;
  const [before, after] = glued("\n").split("\n");

  return (
    <div>
      <label htmlFor={`${id}-name`} className="font-bold">
        A library website. Type a member&apos;s name.
      </label>
      <input id={`${id}-name`} value={typed} maxLength={40} onChange={(e) => setTyped(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} className={FIELD} />
      <Tries
        use={setTyped}
        tries={[
          ["Mia", "Mia"],
          ["O'Neil", "O'Neil"],
          ["The attacker's trick", "x' OR 'a'='a"],
        ]}
      />
      <Switch label="How the site is built:" safe={safe} set={setSafe} names={["Glue the text in", "Keep the text apart"]} />

      <p className="mt-4 text-base text-muted">What the site asks its database:</p>
      <p className={SCREEN}>
        {safe ? (
          <>
            SELECT * FROM members WHERE name = <span className="text-[#7ee0a1]">?</span>
            <br />
            <span className="text-[#a9b6c9]">and, sent apart, the ? is: </span>
            <span className="text-[#7ee0a1]">{typed || "(nothing)"}</span>
          </>
        ) : (
          <>
            {before}
            <span className="text-[#f0a35e]">{typed}</span>
            {after}
          </>
        )}
      </p>

      <p className="mt-3 text-base text-muted">What the visitor gets to see:</p>
      <ul className="grid gap-1.5">
        {answer.rows.map((row) => (
          <li key={row.name} className={`rounded-lg border-2 border-ink px-3 py-2 ${everyone ? "bg-pair-brown/15" : "bg-surface"}`}>
            <strong>{row.name}</strong>, {row.town}. {row.card}
          </li>
        ))}
        {!answer.rows.length && <li className="rounded-lg border-2 border-dashed border-line px-3 py-2">{answer.error ? "Error 500. Something went wrong." : "No member has that name."}</li>}
      </ul>

      {everyone ? (
        <Verdict good={false} title="Every member, all at once.">
          The quote mark ended the name early. The rest was read as part of the question: <em>or is a the same as a?</em> That is always true, so every row matches.
        </Verdict>
      ) : answer.error ? (
        <Verdict good={false} title="The question broke.">
          A quote mark in the text ended the name too soon, and the rest makes no sense to the database. An honest person called O&apos;Neil can find this hole by accident. To an attacker, this error says: the text is
          glued in.
        </Verdict>
      ) : safe ? (
        <Verdict good title="Only ever a name.">
          The question was fixed before your text arrived. Whatever you type is compared with the names, letter by letter. It can never become part of the question.
        </Verdict>
      ) : (
        <Verdict good title="It works, so nobody worries.">
          With an ordinary name, this site looks perfect. Now try the other two buttons.
        </Verdict>
      )}
    </div>
  );
}

// Cross-site scripting: a comment that other visitors' browsers would run.
export function EscapeLab() {
  const [typed, setTyped] = useState("Nice photo!");
  const [safe, setSafe] = useState(false);
  const id = useId();
  const parts = safe ? [{ kind: "text" as const, text: typed }] : readAsPage(typed);
  const runs = parts.some((part) => part.kind === "run");
  const tags = /<\/?(b|script)>/i.test(typed);

  return (
    <div>
      <label htmlFor={`${id}-comment`} className="font-bold">
        Leave a comment under Ravi&apos;s photo.
      </label>
      <input id={`${id}-comment`} value={typed} maxLength={80} onChange={(e) => setTyped(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} className={FIELD} />
      <Tries
        use={setTyped}
        tries={[
          ["A kind comment", "Nice photo!"],
          ["A bold comment", "<b>Nice photo!</b>"],
          ["A comment with a program in it", "Nice! <script>sendCookieToMe()</script>"],
        ]}
      />
      <Switch label="How the site shows it:" safe={safe} set={setSafe} names={["As it came in", "Escaped first"]} />

      <p className="mt-4 text-base text-muted">What the site puts in the page:</p>
      <p className={SCREEN}>{(safe ? escaped(typed) : typed) || " "}</p>

      <p className="mt-3 text-base text-muted">What the next visitor&apos;s browser does with it:</p>
      <div className="rounded-lg border-2 border-ink bg-surface px-4 py-3">
        <p className="break-words">
          <strong>You:</strong> {parts.map((part, i) => (part.kind === "bold" ? <strong key={i}>{part.text}</strong> : part.kind === "text" ? <span key={i}>{part.text}</span> : null))}
        </p>
        {runs && (
          <p className="pop mt-2 rounded border-2 border-pair-brown bg-pair-brown/15 px-3 py-2">
            <strong>Runs a program:</strong> <code>{parts.find((part) => part.kind === "run")!.text || "(empty)"}</code>
          </p>
        )}
      </div>

      {runs ? (
        <Verdict good={false} title="Your words became a program.">
          Each visitor who opens this page now runs it, signed in as themselves. It could read their page or act in their name. (This lab only pretends. Nothing here is really run.)
        </Verdict>
      ) : safe ? (
        <Verdict good title="Just words.">
          {tags ? "The signs < and > were swapped for safe codes. The browser shows them on the screen and does not obey them." : "There is nothing to swap in this one. Try the other two comments."}
        </Verdict>
      ) : tags ? (
        <Verdict good={false} title="The browser obeyed you.">
          Bold text does no harm. But look at what it proves: this site lets a stranger write part of the page. Try the third comment.
        </Verdict>
      ) : (
        <Verdict good title="An ordinary comment.">
          It looks fine. Now see what happens when a comment holds the signs that web pages are made of.
        </Verdict>
      )}
    </div>
  );
}

// Broken access control: the number in the address is the visitor's to change.
export function AccessLab() {
  const [number, setNumber] = useState(1041);
  const [safe, setSafe] = useState(false);
  const reply = openOrder(number, "Mia", safe);
  const leak = reply.order && reply.order.owner !== "Mia";

  return (
    <div>
      <p className="font-bold">You are signed in to a small shop as Mia. Change the number in the address.</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <p className="min-w-0 flex-1 rounded-full border-2 border-ink bg-surface px-4 py-2 font-mono break-all">
          shop.example/orders/<strong>{number}</strong>
        </p>
        <button className="btn btn-quiet" aria-label="One number lower" disabled={number <= 1040} onClick={() => setNumber(number - 1)}>
          − 1
        </button>
        <button className="btn btn-quiet" aria-label="One number higher" disabled={number >= 1044} onClick={() => setNumber(number + 1)}>
          + 1
        </button>
      </div>
      <Switch label="Before it answers, the server asks:" safe={safe} set={setSafe} names={["Is this person signed in?", "Is this order theirs?"]} />

      <div className={`mt-4 rounded-lg border-2 border-ink px-4 py-3 ${leak ? "bg-pair-brown/15" : "bg-surface"}`}>
        {reply.order ? (
          <>
            <p className="font-display text-xl font-bold">Order {number}</p>
            <p>
              {reply.order.what}, for <strong>{reply.order.owner}</strong>
            </p>
            <p>Send to: {reply.order.to}</p>
          </>
        ) : (
          <p className="font-bold">{reply.code === 403 ? "403 Forbidden. This page is not yours to see." : "404 Not Found. There is no such order."}</p>
        )}
      </div>

      {leak ? (
        <Verdict good={false} title={`That is ${reply.order!.owner}'s home address.`}>
          You broke nothing. You changed one number. The server knew who you were, but it never asked if this order was yours. A program could try every number in a minute.
        </Verdict>
      ) : reply.code === 403 ? (
        <Verdict good title="Stopped.">
          The server looked up the owner of the order, saw that it was not Mia, and said no. That check must be on the server, for every page and every request.
        </Verdict>
      ) : (
        <Verdict good title={reply.order ? "Your own order." : "Nothing here."}>
          {reply.order ? "All is well. Now try the numbers on each side of it." : "No order has this number yet. Try a lower one."}
        </Verdict>
      )}
    </div>
  );
}

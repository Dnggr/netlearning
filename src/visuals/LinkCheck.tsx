"use client";
import { useState } from "react";

// A link is cut into three: what comes before the part that matters, the part that decides
// where you really go, and the rest.
type Link = { before: string; site: string; after: string; real: boolean; why: string };

const links: Link[] = [
  { before: "https://", site: "northbank.example", after: "/login", real: true, why: "The name right before the first single slash is northbank.example. That is the bank." },
  { before: "https://northbank.example.", site: "account-verify.example", after: "/login", real: false, why: "Read from the first single slash backwards. The site is account-verify.example. The bank's name in front is only a label the attacker made up to fool a quick glance." },
  { before: "https://login.", site: "northbank.example", after: "/", real: true, why: "login is a section of northbank.example. Anything in front of the real name, separated by a dot, still belongs to that owner." },
  { before: "https://", site: "northbamk.example", after: "/login", real: false, why: "Look closely: northbamk, with an m. One swapped letter is a different site owned by a different person." },
  { before: "http://northbank.example@", site: "203.0.113.9", after: "/login", real: false, why: "Everything before an @ in a link is a user name and is ignored. This link goes to the bare address 203.0.113.9. A real bank never sends you to a raw number." },
  { before: "https://www.", site: "northbank.example", after: "/help/report-a-scam", real: true, why: "www is just a section of northbank.example, and whatever comes after the slash is a page on that site." },
  { before: "https://", site: "northbank-example.support-desk.example", after: "/", real: false, why: "A hyphen is not a dot. The site here is support-desk.example, and northbank-example is a label in front of it." },
  { before: "https://", site: "n0rthbank.example", after: "/secure", real: false, why: "That is a zero, not a letter o. Lookalike characters are an old trick, and they are far easier to miss on a phone." },
];

// The part of each `site` that is the owner's registered name: the last two labels.
const owner = (site: string) => (/^\d/.test(site) ? site : site.split(".").slice(-2).join("."));

// Read a link and decide whether it really belongs to the bank.
export function LinkCheck() {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);

  if (index === links.length) {
    return (
      <div role="status">
        <p className="font-display text-4xl font-bold">
          {score} of {links.length} correct
        </p>
        <p className="mt-2">The rule that solved every one: find the first single slash, then read backwards to the name just before it. That name is who you are really talking to.</p>
        <button
          className="btn mt-4"
          onClick={() => {
            setIndex(0);
            setScore(0);
          }}
        >
          Play again
        </button>
      </div>
    );
  }

  const link = links[index];
  const name = owner(link.site);
  const lead = link.site.slice(0, link.site.length - name.length);
  return (
    <div>
      <p className="text-base text-muted">
        Link {index + 1} of {links.length}. Your bank is Northbank, and its real site is <strong className="font-mono text-ink">northbank.example</strong>. Does this link go there?
      </p>
      <p className="mt-3 rounded-lg border-2 border-ink bg-panel px-4 py-4 font-mono text-lg leading-loose break-all sm:text-xl">
        {link.before}
        {lead}
        <span className={picked === null ? "" : `rounded px-1 font-bold ${link.real ? "bg-pair-green text-on-green" : "bg-pair-brown text-on-brown"}`}>{name}</span>
        {link.after}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        {[true, false].map((answer) => {
          let style = "bg-surface";
          if (picked !== null && answer === link.real) style = "bg-pair-green text-on-green";
          else if (picked === answer) style = "bg-pair-brown text-on-brown";
          return (
            <button
              key={String(answer)}
              disabled={picked !== null}
              onClick={() => {
                setPicked(answer);
                if (answer === link.real) setScore(score + 1);
              }}
              className={`rounded-md border-2 border-ink px-4 py-2 font-bold ${style} ${picked === null ? "cursor-pointer transition-transform hover:-translate-y-0.5" : ""}`}
            >
              {answer ? "Yes, that is the bank" : "No, it goes somewhere else"}
            </button>
          );
        })}
      </div>
      <div role="status" className="mt-3 min-h-[8em]">
        {picked !== null && (
          <>
            <p className="pop">
              <strong>{picked === link.real ? "Correct." : "Not quite."}</strong> {link.why}
            </p>
            <button
              className="btn mt-3"
              onClick={() => {
                setIndex(index + 1);
                setPicked(null);
              }}
            >
              {index === links.length - 1 ? "See my score" : "Next link"}
            </button>
          </>
        )}
      </div>
      <p className="text-sm text-muted">Names ending in .example are reserved for teaching, so none of these are real sites.</p>
    </div>
  );
}

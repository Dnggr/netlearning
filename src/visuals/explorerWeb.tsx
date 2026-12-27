"use client";
import { useState } from "react";
import { lockers, NOTE_WORDS, openLocker, robotDoes } from "./explorer";
import { SortGame } from "./SortGame";
import { Spotter } from "./Spotter";

// The games of Mission 9. The rules of the two toys are in explorer.ts.

const pick = (on: boolean) => `cursor-pointer rounded-lg border-2 border-ink px-3 py-2 text-left ${on ? "bg-pair-blue font-bold text-on-blue" : "bg-surface"}`;

function Choice({ label, names, on, set }: { label: string; names: [string, string]; on: boolean; set: (on: boolean) => void }) {
  return (
    <fieldset className="mt-5">
      <legend className="font-bold">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {names.map((name, i) => (
          <button key={name} aria-pressed={on === !!i} className={pick(on === !!i)} onClick={() => set(!!i)}>
            {name}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

// Injection, told with a robot that does whatever its note says.
export function RobotNote() {
  const [word, setWord] = useState(0);
  const [boxed, setBoxed] = useState(false);
  const words = NOTE_WORDS[word];
  const steps = robotDoes(words, boxed);
  const tricked = steps.length > 1;
  return (
    <div>
      <fieldset>
        <legend className="font-bold">What do you say to the robot?</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {NOTE_WORDS.map((text, i) => (
            <button key={text} aria-pressed={word === i} className={pick(word === i)} onClick={() => setWord(i)}>
              {text}
            </button>
          ))}
        </div>
      </fieldset>
      <Choice label="Where do your words go?" names={["On the note", "In a box"]} on={boxed} set={setBoxed} />

      <p className="mt-6 font-bold">The robot gets:</p>
      <p className="mt-2 rounded-lg border-2 border-ink bg-panel px-4 py-3 text-xl">
        {boxed ? (
          <>
            Give this child what is in the box.
            <span className="mt-3 block w-fit rounded-lg border-4 border-pair-brown bg-surface px-3 py-2">{words}</span>
          </>
        ) : (
          <>
            Give this child <span className="font-bold underline decoration-pair-orange decoration-4 underline-offset-4">{words}</span>.
          </>
        )}
      </p>

      <p className="mt-5 font-bold">The robot does:</p>
      <ol className="mt-2 grid gap-2">
        {steps.map((step, i) => (
          <li key={step} className={`rounded-lg border-2 border-ink px-4 py-2 ${i ? "bg-pair-brown/15 font-bold" : "bg-surface"}`}>
            {i + 1}. {step}
          </li>
        ))}
      </ol>
      <p role="status" className="mt-4 min-h-[5em]">
        {tricked
          ? "Oh no! Your words had an order in them, and the robot did it. Now put the same words in a box."
          : boxed && word
            ? "Ha! The robot looked for a cake with that long name. There is none. The trick is dead."
            : boxed
              ? "A bun in the box, a bun for you. Now try to trick it."
              : "That was fair. Now try one of the other two."}
      </p>
    </div>
  );
}

// Broken access control, told with lockers.
export function Lockers() {
  const [number, setNumber] = useState(12);
  const [asks, setAsks] = useState(false);
  const seen = openLocker(number, "Mia", asks);
  const other = seen && seen.owner !== "Mia";
  return (
    <div>
      <p className="font-bold">You are Mia. Pick a locker.</p>
      <div className="mt-3 grid grid-cols-4 gap-2">
        {Object.keys(lockers).map((key) => (
          <button
            key={key}
            aria-pressed={number === +key}
            aria-label={`Locker ${key}`}
            className={`cursor-pointer rounded-lg border-2 border-ink py-6 font-display text-2xl font-bold ${number === +key ? "bg-pair-blue text-on-blue" : "bg-surface"}`}
            onClick={() => setNumber(+key)}
          >
            {key}
          </button>
        ))}
      </div>
      <Choice label="What does the site ask?" names={["Who are you?", "Who are you, and is this yours?"]} on={asks} set={setAsks} />
      <p className={`mt-5 rounded-lg border-2 border-ink px-4 py-3 text-xl ${other ? "bg-pair-brown/15" : "bg-surface"}`}>
        {seen ? (
          <>
            Locker {number} is open. It says: <strong>{seen.owner}</strong>, {seen.holds}.
          </>
        ) : (
          <>Locker {number} stays shut.</>
        )}
      </p>
      <p role="status" className="mt-4 min-h-[5em]">
        {other
          ? `That is not yours! Now you know what ${seen.owner} has in there. Make the site ask one more thing.`
          : seen
            ? asks
              ? "It is yours, so it opens. Now try the one next to it."
              : "That one is yours. Now try the one next to it."
            : "The site looked in its book. This one is not yours, so it said no. Well done, site!"}
      </p>
    </div>
  );
}

export const KidFormSort = () => (
  <SortGame
    prompt="Can a cheat change it?"
    choices={["Yes, so check it", "No, it is safe"]}
    items={[
      { name: "The price on the form that your tablet sends", answer: 0, why: "It is on your tablet. So you could change it." },
      { name: "The price in the Bakery's own book, on the server", answer: 1, why: "You can not get at it. So this is the one to use." },
      { name: "The name that you type in a box", answer: 0, why: "You can type what you like. Even a very odd name!" },
      { name: "A part of the form that you can not see", answer: 0, why: "Hidden is not locked. A cheat knows how to look." },
      { name: "The list of who has paid, on the server", answer: 1, why: "The server wrote it, and the server keeps it." },
      { name: "A list on the page where you can pick 1 to 5 cakes", answer: 0, why: "A cheat can send 500, or even minus 1. The server must check." },
    ]}
  />
);

export const KidWallSort = () => (
  <SortGame
    prompt="It is on the wall of a site that does not make words safe. What is it?"
    choices={["Just words", "It could be a trap"]}
    items={[
      { name: "Yum! Best bun in town!", answer: 0, why: "There are no signs in it that a browser would obey." },
      { name: "Hi! <script>steal()</script>", answer: 1, why: "The tag says: run this. On a bad site, the browser would do it." },
      { name: "I ate 3 cakes. My mum said no more.", answer: 0, why: "It is just a fine day at the Bakery." },
      { name: "<script>trick()</script>", answer: 1, why: "It would send each reader to a page made by the sneak." },
      { name: "2 cakes are less than 5, so 2 < 5", answer: 0, why: "A lone < in a sum is no trap. A good site still makes it safe, just in case." },
      { name: "A good site shows: &lt;script&gt;", answer: 0, why: "These codes stand for < and >. They draw the signs. The browser does not obey them." },
    ]}
  />
);

export const KidTicketSort = () => (
  <SortGame
    prompt="Is your ticket safe?"
    choices={["Safe", "Not safe"]}
    items={[
      { name: "The number on the ticket is very long, and no one can guess it", answer: 0, why: "A thief could guess all year and not get it." },
      { name: "Your ticket is number 7. The next person gets number 8", answer: 1, why: "Then I can guess yours with ease. Tickets must not go in a row." },
      { name: "You log out at the library", answer: 0, why: "The ticket is torn up. The next person can not use it." },
      { name: "You shut the lid and walk off", answer: 1, why: "The ticket still works. The next person can be you!" },
      { name: "The page has a padlock, so the ticket is sent in code", answer: 0, why: "People on the same Wi-Fi can not read it on its way." },
      { name: "A free game asks to read all that is in your browser", answer: 1, why: "All your tickets are in there! Say no, and ask a grown-up." },
    ]}
  />
);

export const KidFindSlip = () => (
  <Spotter
    mono
    intro="Two lines have a slip in them. Tap them."
    title="The Bakery's settings"
    found="The server wakes up. The Bakery is open!"
    lines={[
      [{ text: "1  # The Bakery's web site", fine: "This is a note for people. The # tells the program to skip it." }],
      [{ text: "2  listen 80;", fine: "It waits at door 80. The line ends with a ; as it should." }],
      [{ text: "3  folder /shop/cakes", bad: "There is no ; at the end! So the program read on into line 4 and got lost." }],
      [{ text: "4  first_page cakes.html;", fine: "This line is fine. The log said line 4, but the slip was just above it." }],
      [{ text: "5  max_cakes 20;", fine: "No more than 20 at a time. And it ends with a ; too." }],
      [{ text: "6  colour orange;", fine: "A bit bright, but it works." }],
      [{ text: "7  opne_at 8;", bad: "It should say open_at. A program can not guess what you mean." }],
      [{ text: "8  close_at 6;", fine: "Six is a good time to go home." }],
    ]}
  />
);

export const KidSpareSort = () => (
  <SortGame
    prompt="Is it normal, or could it be a spare key?"
    choices={["Normal", "Could be a spare key"]}
    items={[
      { name: "A user called baker, made two years ago", answer: 0, why: "It is the baker. We know who made it, and when." },
      { name: "A user called helper2, made last night at 3", answer: 1, why: "No one at the Bakery made it. And look at the time!" },
      { name: "A program that makes a backup each night. It is on the baker's list", answer: 0, why: "It is on the list, so all is well. It is good to have a list!" },
      { name: "A program in a hidden folder that calls a far-off computer every five minutes", answer: 1, why: "It hides, and it calls home. That is what a thief's program does." },
      { name: "The cake page was changed, and the baker did not do it", answer: 1, why: "Then who did? Look at what is new in it." },
      { name: "The log is full of people who look at buns", answer: 0, why: "That is just what a bakery wants." },
    ]}
  />
);

export const KidBellSort = () => (
  <SortGame
    prompt="A bell rings! What do you do?"
    choices={["Note it down, all is well", "Take a closer look", "Run!"]}
    items={[
      { name: "The baker typed the wrong password once, then the right one, at 5 in the morning", answer: 0, why: "It is early, but bakers are up. One slip is fine." },
      { name: "Files on the till are being locked, one by one, right now", answer: 2, why: "Odd, big and still going on. Pull it off the network!" },
      { name: "The baker logged in from here. And ten minutes later from a land far away", answer: 1, why: "No one can fly that fast. Call the baker and ask." },
      { name: "The school's own test robot knocked on all the doors, as it does each Monday", answer: 0, why: "We know it, and it asked first. Write it down." },
      { name: "All the names and homes of the buyers are being sent out, right now", answer: 2, why: "Each minute, more of them go. Stop it first, ask later." },
      { name: "The shop's tablet has not sent its log for two days", answer: 1, why: "It may just be flat. Or someone turned the log off. Go and see." },
    ]}
  />
);

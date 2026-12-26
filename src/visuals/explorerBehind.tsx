"use client";
import { useState } from "react";
import { Burst } from "@/components/Burst";
import { canRescue, freeBlocks, pageLines, removeFile, saveFile, startDisk, type Tag, TAGS, toyHash } from "./explorer";

// The three toys of Mission 8. The rules are in explorer.ts.

const look: Record<Tag, string> = {
  h1: "font-display text-3xl font-bold",
  p: "text-lg",
  button: "w-fit rounded-lg border-2 border-ink bg-pair-blue px-4 py-2 font-bold text-on-blue",
};

// Pick a tag for each line and see the page change.
export function PageMaker() {
  const [tags, setTags] = useState<Tag[]>(["p", "p", "p"]);
  const right = tags.filter((tag, i) => tag === pageLines[i].tag).length;
  const done = right === pageLines.length;
  return (
    <div>
      <p className="font-bold">Pick a tag for each line.</p>
      <div className="mt-3 space-y-4">
        {pageLines.map((line, i) => (
          <fieldset key={line.text}>
            <legend>{line.text}</legend>
            <div className="mt-1 flex flex-wrap gap-2">
              {TAGS.map((tag) => (
                <button
                  key={tag}
                  aria-pressed={tags[i] === tag}
                  className={`cursor-pointer rounded-lg border-2 border-ink px-3 py-1.5 font-mono ${tags[i] === tag ? "bg-pair-blue font-bold text-on-blue" : "bg-surface"}`}
                  onClick={() => setTags(tags.map((t, j) => (j === i ? tag : t)))}
                >
                  {tag}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <p className="mt-6 font-bold">The file says:</p>
      <pre className="mt-2 rounded-lg border-2 border-line bg-panel px-4 py-3 font-mono text-base break-words whitespace-pre-wrap">{pageLines.map((line, i) => `<${tags[i]}>${line.text}</${tags[i]}>`).join("\n")}</pre>
      <p className="mt-5 font-bold">The browser draws:</p>
      <div className="mt-2 space-y-3 rounded-lg border-2 border-ink bg-surface px-4 py-4">
        {pageLines.map((line, i) => (
          <div key={line.text} className={look[tags[i]]}>
            {line.text}
          </div>
        ))}
      </div>
      <p role="status" className={`relative mt-4 w-fit ${done ? "pop font-bold" : ""}`}>
        {done ? "That is a real web page! A title, some text and a button." : `${right} of ${pageLines.length} tags fit. Which line is the title? Which one do you tap?`}
        {done && <Burst />}
      </p>
    </div>
  );
}

const WORDS = ["frogcake", "moonsock", "123456"];
const PEOPLE = [
  { name: "Ana", salt: "x7Q" },
  { name: "Ben", salt: "m2Z" },
];

// Two people pick a password. See what the site keeps, with and without salt.
export function SaltShaker() {
  const [picks, setPicks] = useState([0, 1]);
  const [salted, setSalted] = useState(false);
  const kept = PEOPLE.map((p, i) => toyHash((salted ? p.salt : "") + WORDS[picks[i]]));
  const same = picks[0] === picks[1];
  return (
    <div>
      {PEOPLE.map((p, i) => (
        <fieldset key={p.name} className="mt-4 first:mt-0">
          <legend className="font-bold">{p.name} picks</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {WORDS.map((word, w) => (
              <button
                key={word}
                aria-pressed={picks[i] === w}
                className={`cursor-pointer rounded-lg border-2 border-ink px-3 py-1.5 ${picks[i] === w ? "bg-pair-blue font-bold text-on-blue" : "bg-surface"}`}
                onClick={() => setPicks(picks.map((v, j) => (j === i ? w : v)))}
              >
                {word}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      <label className="mt-5 flex w-fit cursor-pointer items-center gap-3 rounded-lg border-2 border-ink bg-surface px-4 py-2 font-bold">
        <input type="checkbox" className="h-5 w-5" checked={salted} onChange={() => setSalted(!salted)} />
        Add salt
      </label>
      <p className="mt-6 font-bold">What the site keeps:</p>
      <ul className="mt-2 space-y-2">
        {PEOPLE.map((p, i) => (
          <li key={p.name} className="rounded-lg border-2 border-line bg-panel px-4 py-2">
            {p.name}: {salted && <>salt <code>{p.salt}</code>, hash </>}
            <code className="font-bold">{kept[i]}</code>
          </li>
        ))}
      </ul>
      <p role="status" className="mt-4 min-h-[5em]">
        {!same
          ? "Two passwords, two hashes. Now give them both the same password."
          : salted
            ? "Same password, but the hashes do not match! A thief can not tell."
            : "Same password, same hash. A thief sees that at once. Now add salt."}
      </p>
    </div>
  );
}

// Delete a photo, then find out if it is really gone.
export function DeletedDisk() {
  const [disk, setDisk] = useState(startDisk);
  const [note, setNote] = useState("Delete the cat photo. Then call the rescue robot.");
  const here = disk.names.includes("cat photo");
  const left = canRescue(disk, "cat photo");
  const save = () => {
    const name = disk.names.includes("song") ? "film" : "song";
    setDisk(saveFile(disk, name, name === "song" ? 1 : 2));
    setNote(name === "song" ? "The song is a small file. It took the first free block." : "The film took the rest of the free blocks.");
  };
  const rescue = () => setNote(left === 2 ? "Found it! The whole cat photo is still there." : left === 1 ? "The robot finds half a cat. The rest has a song on top." : "The robot finds no cat at all. It has been overwritten.");
  return (
    <div>
      <p className="font-bold">The list of files</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {disk.names.map((name) => (
          <li key={name} className="rounded-lg border-2 border-ink bg-surface px-3 py-1.5">
            {name}
          </li>
        ))}
      </ul>
      <p className="mt-5 font-bold">What is on the disk</p>
      <ol className="mt-2 grid grid-cols-5 gap-1.5">
        {disk.blocks.map((block, i) => {
          const listed = disk.names.includes(block);
          return (
            <li key={i} className={`grid min-h-20 place-items-center rounded-lg border-2 px-0.5 text-center text-base leading-tight ${listed ? "border-ink bg-surface" : "border-dashed border-pair-brown bg-panel"}`}>
              <span>
                {block || "empty"}
                {block && !listed && <span className="block text-muted">(free)</span>}
              </span>
            </li>
          );
        })}
      </ol>
      <div className="mt-5 flex flex-wrap gap-3">
        {here ? (
          <button
            className="btn"
            onClick={() => {
              setDisk(removeFile(disk, "cat photo"));
              setNote("It is off the list. But look at the disk!");
            }}
          >
            Delete the cat
          </button>
        ) : (
          <>
            <button className="btn" onClick={rescue}>
              Call the robot
            </button>
            {freeBlocks(disk) > 0 && (
              <button className="btn btn-quiet" onClick={save}>
                Save a new file
              </button>
            )}
          </>
        )}
        <button
          className="btn btn-quiet"
          onClick={() => {
            setDisk(startDisk);
            setNote("Delete the cat photo. Then call the rescue robot.");
          }}
        >
          Start again
        </button>
      </div>
      <p role="status" className="mt-4 min-h-[4em] font-bold">
        {note}
      </p>
    </div>
  );
}

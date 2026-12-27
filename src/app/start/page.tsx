import Link from "next/link";
import { ContinueButton } from "@/components/HomePanels";
import { PageTransition } from "@/components/PageTransition";
import { Term } from "@/components/Term";
import { TrackArt } from "@/components/TrackArt";
import { outline, totals } from "@/content";
import { anchor, define } from "@/content/glossary";
import type { TrackId } from "@/content/types";
import { duration } from "@/lib/time";

export const metadata = {
  title: "Start here",
  description: "New to networking, Linux or cybersecurity? Choose where to begin, see how a lesson works, and pick up the study habits that make it stick.",
};

// The ways in, by what the learner wants, each leading to a module that needs no background.
const doors: { track: TrackId; color: string; who: string; module: string; text: string }[] = [
  { track: "junior", color: "brown", who: "I am about 10, or I want it easy", module: "explorer-internet", text: "Short words and a game in every lesson. Follow a message under the sea, crack codes and learn to spot tricks." },
  { track: "network", color: "orange", who: "I want to learn how networks work", module: "how-networks-work", text: "Begin with how a message gets from one device to another. Everything else in the course builds on it." },
  { track: "linux", color: "green", who: "I want to use the command line", module: "linux-basics", text: "Type your first commands in a practice terminal inside the page. Nothing you type there can break anything." },
  { track: "security", color: "blue", who: "I want to be safer online", module: "security-basics", text: "Passwords, scam messages, malware and encryption, explained for everyday life before anything technical." },
];

const habits = [
  { title: "Little and often", text: "Twenty minutes a day beats three hours once a week. Each lesson is short on purpose, so stop after one or two." },
  { title: "Do every exercise", text: "You remember what you do far better than what you read. Press the diagrams, sort the cards and type the commands." },
  { title: "Get it wrong on purpose", text: "The practice terminal and the lab cannot be broken. Try the wrong command, read the error and work out why." },
  { title: "Say it out loud", text: "If you can explain a lesson to a friend in two sentences, you have understood it. If you cannot, read the plain-words box again." },
  { title: "Look words up", text: "Nobody knows all the jargon. Press any dotted word in a lesson, or open the glossary, as often as you need." },
  { title: "Come back to the quiz", text: "Take a module quiz again a week later. Whatever you have forgotten is exactly what to reread." },
];

export default function StartPage() {
  const packet = define("packet", "network");
  const hours = Math.round(totals.minutes / 60);
  const questions = [
    { q: "Do I need to install anything?", a: "No. The lessons, the network lab and the practice terminal all run inside this page, on a computer, a tablet or a phone." },
    { q: "Do I need to be good at maths or know how to code?", a: "No. The only arithmetic is adding and doubling small numbers, and the lessons walk you through it. You write a few short commands, and each one is explained first." },
    { q: "Which subject should I take first?", a: "If you are not sure, take the networking foundations: modules 1 to 6. Linux and cybersecurity both make more sense once you know how machines talk to each other. That said, each subject starts from zero, so begin with the one you came for." },
    { q: "How long does it take?", a: `Most lessons take five to ten minutes, and the ones with a practice terminal take a little longer. All ${totals.lessons} lessons together come to roughly ${hours} hours of study. There is no deadline, and you can stop after any lesson.` },
    { q: "Is my progress saved?", a: "Yes, in this browser, on this device. There are no accounts. To carry your progress to another device, save a copy from the progress page and load it there." },
    { q: "Can the practice terminal harm my computer?", a: "No. It is a pretend Linux machine drawn inside the page. It cannot see or change any file on your real computer." },
    { q: "Is it legal to practise the security lessons?", a: "Everything here runs against pretend systems inside the page, so yes. On real systems the rule never changes: only test what you own, or what you have written permission to test." },
    { q: "Can a child use this?", a: "Yes. The Explorers path is written for children of about ten, with short words, a game in every lesson and a button that reads the text aloud. There is a page for parents and teachers too." },
    { q: "Do I get a certificate?", a: "Yes, but they are for fun, not real exams. There is one for passing the first five Explorers quizzes, one for solving 40 Case files, and one for finishing every lesson. The course prepares you for real work and for exams such as the CCNA, and module 10 lays out a study plan for that exam. The certificate itself comes from the exam body." },
    { q: "Is it really free?", a: "Yes. There are no accounts, no adverts and no tracking." },
  ];

  return (
    <PageTransition>
      <h1 className="rise text-4xl sm:text-6xl">Start here</h1>
      <p className="rise mt-4 max-w-[62ch] text-xl" style={{ animationDelay: "100ms" }}>
        Never studied any of this before? Good. That is who this course was written for. This page takes two minutes: choose where to begin, see how a lesson works, and pick up a few habits that make it stick.
      </p>

      <section className="mt-12">
        <h2 className="text-3xl sm:text-4xl">1. Choose where to begin</h2>
        <p className="mt-2 mb-6 max-w-[62ch]">Pick the sentence that sounds most like you. All of these starting points need no experience at all.</p>
        <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {doors.map((door) => {
            const mod = outline.find((m) => m.slug === door.module);
            if (!mod) return null;
            return (
              <li key={door.track} className="card card-lift relative flex flex-col overflow-hidden p-5 pt-7">
                <span className="absolute inset-x-0 top-0 h-2.5 border-b-2 border-ink" style={{ background: `var(--color-pair-${door.color})` }} aria-hidden />
                <TrackArt track={door.track} />
                <h3 className="mt-4 text-2xl">&ldquo;{door.who}&rdquo;</h3>
                <p className="mt-2 flex-1">{door.text}</p>
                <p className="mt-3 text-base text-muted">
                  {mod.title}: {mod.lessons.length} lessons, about {duration(mod.minutes)}
                </p>
                <Link className="btn mt-4 self-start" href={`/learn/${mod.slug}/${mod.lessons[0].slug}`} transitionTypes={["nav-forward"]} aria-label={`Start here: ${mod.title}`}>
                  Start here
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 max-w-[62ch]">
          Studying for a job or for the CCNA exam? The{" "}
          <Link href="/courses#network" transitionTypes={["nav-forward"]} className="font-bold underline underline-offset-4">
            networking path
          </Link>{" "}
          carries on into design, configuration, certification and the skills employers test for. Helping a child?{" "}
          <Link href="/grown-ups" transitionTypes={["nav-forward"]} className="font-bold underline underline-offset-4">
            Read the page for parents and teachers
          </Link>
          .
        </p>
      </section>

      <section className="mt-16">
        <h2 className="text-3xl sm:text-4xl">2. How a lesson works</h2>
        <p className="mt-2 mb-6 max-w-[62ch]">Every lesson has the same five parts, so you always know where you are.</p>
        <ol className="max-w-3xl space-y-4">
          <li className="rounded-xl border-2 border-ink bg-surface p-5">
            <h3 className="text-2xl">In plain words</h3>
            <p className="mt-1">A short box at the top says what the lesson is about in everyday language. If that box is all you remember, the lesson was still worth it.</p>
          </li>
          <li className="rounded-xl border-2 border-ink bg-surface p-5">
            <h3 className="text-2xl">Words that explain themselves</h3>
            <p className="mt-1">
              A bold word with a dotted line under it is a key term. Press it to see what it means.{" "}
              {packet && (
                <>
                  Try this one: <Term word="packet" title={packet.term} means={packet.means} href={`/glossary#${anchor(packet)}`} />.{" "}
                </>
              )}
              Every term is also in the{" "}
              <Link href="/glossary" transitionTypes={["nav-forward"]} className="font-bold underline underline-offset-4">
                glossary
              </Link>
              .
            </p>
          </li>
          <li className="rounded-xl border-2 border-ink bg-surface p-5">
            <h3 className="text-2xl">Something to try</h3>
            <p className="mt-1">
              Most lessons have a diagram to press, cards to sort or a practice terminal to type in. Anything you would type is shown like this: <code className="code">ping 8.8.8.8</code>
            </p>
          </li>
          <li className="rounded-xl border-2 border-ink bg-surface p-5">
            <h3 className="text-2xl">Quick check</h3>
            <p className="mt-1">
              One question ends each lesson. Answer it correctly and the lesson is marked as done, with a green light like this one: <span className="led led-on inline-block align-middle" aria-hidden />. Get it wrong and you simply try again.
            </p>
          </li>
          <li className="rounded-xl border-2 border-ink bg-surface p-5">
            <h3 className="text-2xl">Module quiz</h3>
            <p className="mt-1">Each module ends with a longer quiz that explains every answer. You pass with 70%, you can take it as often as you like, and only your best score is kept.</p>
          </li>
        </ol>
      </section>

      <section className="mt-16">
        <h2 className="text-3xl sm:text-4xl">3. Six habits that make it stick</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {habits.map((habit, i) => (
            <li key={habit.title} className="rounded-xl border-2 border-ink bg-surface p-5">
              <p className="font-mono text-sm font-bold text-muted">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="text-2xl">{habit.title}</h3>
              <p className="mt-1">{habit.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl sm:text-4xl">Common questions</h2>
        <div className="mt-6 space-y-3">
          {questions.map((item) => (
            <details key={item.q} className="rounded-lg border-2 border-ink bg-surface">
              <summary className="cursor-pointer px-4 py-3 font-bold">{item.q}</summary>
              <p className="px-4 pb-4">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-16 rounded-xl border-2 border-ink bg-surface p-6 shadow-[6px_6px_0_var(--color-ink)]">
        <h2 className="text-3xl">Ready?</h2>
        <p className="mt-2 mb-5 max-w-[58ch]">The first lesson takes only a few minutes, and you will send a message across a network before it ends.</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <ContinueButton />
          <Link href="/courses" transitionTypes={["nav-forward"]} className="font-bold underline underline-offset-4">
            See every module
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}

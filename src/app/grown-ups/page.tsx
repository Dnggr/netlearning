import Link from "next/link";
import { PageTransition } from "@/components/PageTransition";
import { outline } from "@/content";
import { cases } from "@/content/cases";
import { tracks } from "@/content/tracks";
import { duration } from "@/lib/time";

export const metadata = {
  title: "For parents and teachers",
  description: "How to use the Explorers path with a child of about ten: a plan, what each mission teaches, activities away from the screen, and questions to ask at dinner.",
};

const missions: Record<string, { learns: string; ask: string[] }> = {
  "explorer-internet": {
    learns: "What the internet physically is, how data is split into packets and routed, what IP addresses and DNS do, and what happens when a page opens.",
    ask: ["If one cable under the sea broke, would the internet stop? Why not?", "Where is a photo when it is in the cloud?", "Why does a page open faster the second time?"],
  },
  "explorer-machines": {
    learns: "Binary, the parts of a home router, DHCP, switches and MAC addresses, ports, bandwidth and latency, layers, a method for finding faults, and first Linux commands.",
    ask: ["Can you write my age in binary?", "The Wi-Fi is down. What do we test first?", "Why would a cable help your game?"],
  },
  "explorer-safety": {
    learns: "Strong passwords, two-step login, phishing, reading links, malware, updates and backups, AI fakes, privacy, online strangers and cyberbullying.",
    ask: ["If something online upset you, which three people could you tell?", "What should our family safe word be?", "Who owns this link? How can you tell?"],
  },
  "explorer-defenders": {
    learns: "Encryption and public keys, hashing, firewalls, how attacks unfold, DDoS, public Wi-Fi, reading logs, ethics and the law, and choosing defences on a budget.",
    ask: ["What makes a good hacker different from a bad one?", "Which one thing should we fix at home this week?", "If you could only buy two shields for our home, which would they be?"],
  },
  "explorer-builders": {
    learns: "Network shapes, LAN and WAN, ARP, VLANs, subnets, NAT, smart home devices, file permissions, scripts and loops, and planning a network from what people need.",
    ask: ["What is the one thing at home that would cut us all off if it broke?", "Should our smart things be on the guest Wi-Fi?", "Which chore would you write a script for?"],
  },
  "explorer-world": {
    learns: "A bonus: how email and search work, cookies and tracking, mobile masts, satellites and GPS, data centres, how AI learns and why it can be wrong, manipulative app design, passkeys, tap to pay and Bluetooth, and jobs in the field.",
    ask: ["Which app plays the most tricks on you?", "How would you check something an AI told you?", "Which of our apps can see where we are?"],
  },
  "explorer-media": {
    learns: "A second bonus: how pictures become numbers, compression, streaming and buffering, error checking, what a speed test means, Wi-Fi channels, QR codes, what to do after an attack, and how the internet began.",
    ask: ["Can you explain our speed test to me?", "What is our plan if a tablet gets a virus?", "Why does a film stop to load?"],
  },
  "explorer-behind": {
    learns: "A third bonus: how online games stay fair, HTML, how sites store passwords with hashes and salt, what deleting really does, photo metadata, bots and CAPTCHAs, honeypots, and who looks after the internet.",
    ask: ["Did we reset our old phone before we gave it away?", "Does your camera save where you are?", "If a site can email you your old password, what does that tell you?"],
  },
  "explorer-websites": {
    learns: "A fourth bonus: why a site must check what it is sent, injection, cross-site scripting, access control, sessions and cookies, reading a log to repair a server, what intruders leave behind, and sorting alarms.",
    ask: ["If you could change the number at the end of a web address, what should the site do?", "Did we log out of the computer at the library?", "What would you do if you saw someone else's page by mistake?"],
  },
};

const activities = [
  { title: "Packet post", time: "15 minutes, 3 or more people", need: "Paper, scissors, a pen", how: "Write a sentence and cut it into eight numbered strips. Each player stands in a different part of the room and is a router. Pass the strips along by different routes, and let one get lost. The receiver may only say: please send number so-and-so again.", point: "Packets take different paths, arrive out of order, and can be sent again one at a time." },
  { title: "Human DNS", time: "10 minutes, a group", need: "Sticky notes", how: "Give everyone a secret number. One player is DNS and holds the list of names and numbers. Nobody may deliver a note by name, only by number, so they must ask DNS first. Then send DNS out of the room and try again.", point: "Computers need numbers. When DNS is down, everything looks broken even though nothing else is." },
  { title: "The locked box", time: "10 minutes, 3 people", need: "A box and a padlock with a key", how: "Play the open padlock lesson for real. The friend sends the open padlock across the table. The spy in the middle may look at everything that passes. Can the spy ever read the note?", point: "You can share a lock in public and still keep the key a secret." },
  { title: "Spot the phish", time: "10 minutes, family", need: "Your own inbox or spam folder", how: "Pick two real messages and two scams. Hide anything private first. Take turns to say what gives each one away. Do not open any links.", point: "Rush, fear and prizes are the signs. Adults get these too." },
  { title: "Home safety check", time: "30 minutes, a grown-up and a child", need: "Your devices", how: "Go from room to room. List everything that is online. For each one, check that updates are on and that it no longer uses the password it came with. Finish by turning on two-step login for the family's main email.", point: "This is a real security audit, and it makes your home safer today." },
];

export default function GrownUpsPage() {
  const junior = tracks[0];
  const modules = junior.groups.flatMap((group) => group.modules.flatMap((slug) => outline.find((m) => m.slug === slug) ?? []));
  const lessons = modules.reduce((sum, m) => sum + m.lessons.length, 0);

  return (
    <PageTransition>
      <h1 className="text-4xl sm:text-5xl">For parents and teachers</h1>
      <p className="mt-4 max-w-[62ch] text-xl">
        The Explorers path teaches networking and cybersecurity to children of about ten, and to adults who want the gentlest start. You do not need to know any of it yourself. This page shows you how to help.
      </p>

      <section className="mt-12 max-w-3xl">
        <h2 className="text-3xl sm:text-4xl">What to know first</h2>
        <ul className="mt-4 list-disc space-y-2 pl-6">
          <li>
            Not sure what to do next? The{" "}
            <Link href="/today" className="font-bold underline underline-offset-4">
              What should I do today?
            </Link>{" "}
            page gives your child one small job a day and says when it is time to stop. There is no streak to keep up.
          </li>
          <li>
            There are {lessons} lessons in {modules.length} missions, about {duration(modules.reduce((sum, m) => sum + m.minutes, 0))} in all. Two or three short lessons a week takes roughly seven months.
          </li>
          <li>The text is kept at a primary school reading level, and an automatic check stops harder text from creeping in. New words are explained when tapped, and Read it to me reads a lesson aloud in browsers that have a voice.</li>
          <li>
            The{" "}
            <Link href="/cases" className="font-bold underline underline-offset-4">
              Case files
            </Link>{" "}
            are {cases.length} short mysteries that mix the missions together. They are the best way to see whether the ideas have sunk in. There are hints, and a case that went wrong comes back a few days later. Ask your child to explain each clue to you. For a class, the{" "}
            <Link href="/teacher-pack" className="font-bold underline underline-offset-4">
              teacher pack
            </Link>{" "}
            prints them as worksheets with an answer key.
          </li>
          <li>
            The{" "}
            <Link href="/daily" className="font-bold underline underline-offset-4">
              Daily five
            </Link>{" "}
            asks five quick questions from lessons already finished. A few minutes on most days does more for memory than one long session.
          </li>
          <li>
            The{" "}
            <Link href="/tips" className="font-bold underline underline-offset-4">
              top tips
            </Link>{" "}
            print as a poster to put by the screen.
          </li>
          <li>There are no accounts, adverts, chat or tracking. Progress stays in the browser. The names of sites and people in the exercises are made up.</li>
          <li>Mission 3 talks about strangers, blackmail with photos and bullying, calmly and without detail. You may want to do its last two lessons together.</li>
          <li>Nothing here teaches a child to break into real systems. The rule repeated throughout is to get permission first.</li>
        </ul>
      </section>

      <section className="mt-14">
        <h2 className="text-3xl sm:text-4xl">The nine missions</h2>
        <ul className="mt-6 grid gap-6 md:grid-cols-2">
          {modules.map((m) => (
            <li key={m.slug} className="card p-5">
              <p className="text-base text-muted">
                {m.label}, {m.lessons.length} lessons, {duration(m.minutes)}
              </p>
              <h3 className="text-2xl">
                <Link href={`/learn/${m.slug}`} transitionTypes={["nav-forward"]} className="underline-offset-4 hover:underline">
                  {m.title}
                </Link>
              </h3>
              <p className="mt-2">{missions[m.slug].learns}</p>
              <p className="mt-4 font-bold">Ask at dinner</p>
              <ul className="mt-1 list-disc space-y-1 pl-6">
                {missions[m.slug].ask.map((question) => (
                  <li key={question}>{question}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14 max-w-3xl">
        <h2 className="text-3xl sm:text-4xl">Five activities away from the screen</h2>
        <p className="mt-3">
          These are for you to lead. There are more on the{" "}
          <Link href="/activities" className="font-bold underline underline-offset-4">
            activities page
          </Link>
          , written for children to follow on their own and ready to print.
        </p>
        <div className="mt-6 space-y-3">
          {activities.map((a) => (
            <details key={a.title} className="rounded-lg border-2 border-ink bg-surface">
              <summary className="cursor-pointer px-4 py-3 font-bold">
                {a.title} <span className="font-normal text-muted">({a.time})</span>
              </summary>
              <div className="space-y-2 px-4 pb-4">
                <p>
                  <strong>You need:</strong> {a.need}.
                </p>
                <p>
                  <strong>How to play:</strong> {a.how}
                </p>
                <p>
                  <strong>What it shows:</strong> {a.point}
                </p>
              </div>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-14 max-w-3xl">
        <h2 className="text-3xl sm:text-4xl">If a child tells you something is wrong</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-6">
          <li>Stay calm and thank them for telling you. A child who expects to lose their tablet will not tell you next time.</li>
          <li>Say that it is not their fault, even if they broke a rule.</li>
          <li>Do not delete anything. Take screenshots of messages and user names. The one exception is a sexual image of a child: do not copy, screenshot or forward it. Leave it where it is and ask the police or a child helpline what to do.</li>
          <li>Block and report the person in the app. If someone asked for photos, asked to meet or made threats, contact the police. Never pay and never bargain.</li>
          <li>Ask for help. Many countries have a free child helpline, and your child&apos;s school will have someone in charge of safeguarding.</li>
        </ol>
      </section>

      <section className="mt-14 rounded-xl border-2 border-ink bg-surface p-6 shadow-[6px_6px_0_var(--color-pair-brown)]">
        <h2 className="text-3xl">Begin together</h2>
        <p className="mt-2 mb-5 max-w-[58ch]">Sit side by side for the first lesson. After that, let them teach you. When the first five quizzes are passed there is a certificate to print.</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link className="btn" href={`/learn/${modules[0].slug}/${modules[0].lessons[0].slug}`} transitionTypes={["nav-forward"]}>
            Open lesson 1
          </Link>
          <Link href="/certificate" className="font-bold underline underline-offset-4">
            See the certificate
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}

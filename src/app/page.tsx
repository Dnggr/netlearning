import Link from "next/link";
import { Hardware } from "@/components/Hardware";
import { ContinueButton, HomePanels, TrackCards } from "@/components/HomePanels";
import { NetworkArt } from "@/components/NetworkArt";
import { PageTransition } from "@/components/PageTransition";
import { ready, totals } from "@/content";
import { SITE } from "@/lib/site";
import { Visual } from "@/visuals";

// Tells search engines this is a free course and what it contains, so the
// listing shows more than a title and a line of text.
const courseData = {
  "@context": "https://schema.org",
  "@type": "Course",
  name: `${SITE.name}: ${SITE.tagline}`,
  description: SITE.description,
  url: SITE.url,
  inLanguage: "en",
  isAccessibleForFree: true,
  teaches: ["Computer networking", "Subnetting", "VLANs", "Routing", "Network troubleshooting", "CCNA preparation", "Linux command line", "Cybersecurity basics", "Server hardening", "Online safety for children"],
  provider: { "@type": "Organization", name: SITE.name, url: SITE.url },
  hasCourseInstance: {
    "@type": "CourseInstance",
    courseMode: "online",
    courseWorkload: `PT${Math.round(totals.minutes / 60)}H`,
  },
  syllabusSections: ready.map((m, i) => ({
    "@type": "Syllabus",
    name: m.title,
    description: m.summary,
    position: i + 1,
    url: `${SITE.url}/learn/${m.slug}`,
  })),
};

const facts = [
  { value: totals.modules, label: "modules" },
  { value: totals.lessons, label: "lessons" },
  { value: totals.exercises, label: "things to try" },
  { value: "0", label: "things to install" },
];

// What every lesson looks like, so a newcomer knows what to expect before starting.
const steps = [
  { title: "Read it in plain words", text: "Every lesson opens with one or two everyday sentences that say what it is about. Bold words explain themselves when you press them.", color: "orange" },
  { title: "Try it yourself", text: "Click a diagram, type in a practice terminal or sort the cards. Nothing here can break, so experiment as much as you like.", color: "green" },
  { title: "Check and move on", text: "One question at the end tells you whether it stuck. A light comes on for each lesson you finish.", color: "blue" },
];

export default function Home() {
  return (
    <PageTransition>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(courseData).replace(/</g, "\\u003c") }} />
      <section className="grid items-center gap-8 md:grid-cols-[1.2fr_1fr]">
        <div>
          <h1 className="rise text-5xl sm:text-7xl">Send your first packet.</h1>
          <p className="rise mt-5 max-w-[52ch] text-xl" style={{ animationDelay: "120ms" }}>
            Learn networking, Linux and cybersecurity by doing. Every lesson has something to click, type or break, it starts from zero, and there is nothing to install.
          </p>
          <div className="rise mt-7 flex flex-wrap items-center gap-x-5 gap-y-3" style={{ animationDelay: "240ms" }}>
            <ContinueButton />
            <Link href="/today" transitionTypes={["nav-forward"]} className="btn btn-quiet text-xl">
              What should I do today?
            </Link>
            <Link href="/start" transitionTypes={["nav-forward"]} className="font-bold underline underline-offset-4">
              New here? Start here
            </Link>
          </div>
          <dl className="rise mt-8 flex flex-wrap gap-x-8 gap-y-3" style={{ animationDelay: "360ms" }}>
            {facts.map((fact) => (
              <div key={fact.label}>
                <dd className="font-display text-4xl leading-none font-bold">{fact.value}</dd>
                <dt className="text-base text-muted">{fact.label}</dt>
              </div>
            ))}
          </dl>
        </div>
        <div className="rise" style={{ animationDelay: "200ms" }}>
          <NetworkArt />
        </div>
      </section>

      <div className="cable my-14 rounded-full" aria-hidden />

      <section className="reveal">
        <h2 className="text-4xl">Pick your path</h2>
        <p className="mt-3 mb-6 max-w-[62ch]">Aged about 10, or want the easiest start? Go with Explorers. The other three go all the way to job skills, and they support each other: networks run on Linux, and security is about protecting both.</p>
        <TrackCards />
      </section>

      <section className="reveal mt-20">
        <h2 className="text-4xl">How a lesson works</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title} className="relative rounded-xl border-2 border-ink bg-surface p-5 pt-8">
              <span className="absolute -top-5 left-5 grid h-10 w-10 place-items-center rounded-full border-2 border-ink font-display text-xl font-bold" style={{ background: `var(--color-pair-${step.color})`, color: `var(--color-on-${step.color})` }} aria-hidden>
                {i + 1}
              </span>
              <h3 className="text-2xl">{step.title}</h3>
              <p className="mt-2">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="reveal mt-20">
        <h2 className="text-4xl">Try it now</h2>
        <p className="mt-3 max-w-[58ch]">Type a message, send it, and follow it from your computer to a server.</p>
        <Visual name="packet-journey" />
      </section>

      <section className="reveal mt-20">
        <h2 className="mb-6 text-4xl">Practise and keep track</h2>
        <HomePanels />
      </section>

      <section className="reveal mt-20">
        <h2 className="text-4xl">Meet the hardware</h2>
        <p className="mt-3 mb-6 max-w-[58ch]">Five things make up almost every network. Select one to see what it does.</p>
        <Hardware />
      </section>
    </PageTransition>
  );
}

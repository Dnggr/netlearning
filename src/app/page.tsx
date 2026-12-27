import Link from "next/link";
import { Hardware } from "@/components/Hardware";
import { HomeHero } from "@/components/HomeHero";
import { ContinueButton, Doors, HomePanels, TrackCards } from "@/components/HomePanels";
import { PageTransition } from "@/components/PageTransition";
import { ready, totals } from "@/content";
import { activities } from "@/content/activities";
import { cases } from "@/content/cases";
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
      <HomeHero>
        <h1 className="text-5xl sm:text-6xl">Send your first packet.</h1>
        <p className="mt-4 text-xl">Learn how the internet works, how Linux works, and how to keep both safe. You learn it by doing, and you start from zero.</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
          <ContinueButton />
          <Link href="/today" transitionTypes={["nav-forward"]} className="btn btn-quiet text-xl whitespace-normal">
            What should I do today?
          </Link>
        </div>
        <p className="mt-5">
          {totals.lessons} lessons, all free, with nothing to install.{" "}
          <Link href="/start" transitionTypes={["nav-forward"]} className="font-bold underline underline-offset-4">
            New here? Start here
          </Link>
        </p>
      </HomeHero>

      <section className="mt-12">
        <h2 className="text-4xl">Pick your path</h2>
        <p className="mt-3 mb-6 max-w-[62ch]">
          Aged about 10, or want the easiest start? Go with Explorers. The other three go all the way to job skills, and they support each other: networks run on Linux, and security is about protecting both.
        </p>
        <TrackCards />
      </section>

      <section className="mt-20">
        <h2 className="mb-6 text-4xl">Go and do something</h2>
        <Doors cases={cases.length} activities={activities.length} />
      </section>

      <section className="mt-20">
        <h2 className="text-4xl">How a lesson works</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title} className="relative rounded-xl border-2 border-ink bg-surface p-5 pt-8">
              <span
                className="absolute -top-5 left-5 grid h-10 w-10 place-items-center rounded-full border-2 border-ink font-display text-xl font-bold"
                style={{ background: `var(--color-pair-${step.color})`, color: `var(--color-on-${step.color})` }}
                aria-hidden
              >
                {i + 1}
              </span>
              <h3 className="text-2xl">{step.title}</h3>
              <p className="mt-2">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-20">
        <h2 className="text-4xl">Try it now</h2>
        <p className="mt-3 max-w-[58ch]">Type a message, send it, and follow it from your computer to a server.</p>
        <Visual name="packet-journey" />
      </section>

      <section className="mt-20">
        <h2 className="mb-6 text-4xl">Practise and keep track</h2>
        <HomePanels />
      </section>

      <section className="mt-20">
        <h2 className="text-4xl">Meet the hardware</h2>
        <p className="mt-3 mb-6 max-w-[58ch]">Five things make up almost every network. Select one to see what it does.</p>
        <Hardware />
      </section>
    </PageTransition>
  );
}

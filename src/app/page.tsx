import { ready } from "@/content";
import { SITE } from "@/lib/site";
import { Hardware } from "@/components/Hardware";
import { ContinueButton, HomePanels } from "@/components/HomePanels";
import { NetworkArt } from "@/components/NetworkArt";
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
  teaches: ["Computer networking", "Subnetting", "VLANs", "Routing", "Network troubleshooting", "CCNA preparation"],
  provider: { "@type": "Organization", name: SITE.name, url: SITE.url },
  hasCourseInstance: {
    "@type": "CourseInstance",
    courseMode: "online",
    courseWorkload: `PT${ready.reduce((n, m) => n + m.lessons.length, 0)}H`,
  },
  syllabusSections: ready.map((m, i) => ({
    "@type": "Syllabus",
    name: m.title,
    description: m.summary,
    position: i + 1,
    url: `${SITE.url}/learn/${m.slug}`,
  })),
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(courseData) }} />
      <section className="grid items-center gap-8 md:grid-cols-[1.2fr_1fr]">
        <div>
          <h1 className="rise text-5xl sm:text-7xl">Send your first packet.</h1>
          <p className="rise mt-5 max-w-[52ch] text-xl" style={{ animationDelay: "120ms" }}>
            Learn how networks work by using one. Every lesson has something to click, break or build, and nothing
            to install.
          </p>
          <div className="rise mt-7" style={{ animationDelay: "240ms" }}>
            <ContinueButton />
          </div>
        </div>
        <div className="rise" style={{ animationDelay: "200ms" }}>
          <NetworkArt />
        </div>
      </section>

      <div className="cable my-14 rounded-full" aria-hidden />

      <section className="reveal">
        <h2 className="text-4xl">Try it now</h2>
        <p className="mt-3 max-w-[58ch]">Type a message, send it, and follow it from your computer to a server.</p>
        <Visual name="packet-journey" />
      </section>

      <section className="reveal mt-20">
        <h2 className="mb-6 text-4xl">Pick where to go</h2>
        <HomePanels />
      </section>

      <section className="reveal mt-20">
        <h2 className="text-4xl">Meet the hardware</h2>
        <p className="mt-3 mb-6 max-w-[58ch]">Five things make up almost every network. Select one to see what it does.</p>
        <Hardware />
      </section>
    </>
  );
}

import Link from "next/link";
import { ActivityTick } from "@/components/ActivityTick";
import { PageTransition } from "@/components/PageTransition";
import { PrintButton } from "@/components/PrintButton";
import { activities } from "@/content/activities";
import { outline } from "@/content/index";

export const metadata = {
  title: "Activities",
  description: "Hands-on things to make and play away from the screen: beads in binary, a cup phone, a code to crack, treasure by string and more. Each one prints on a page.",
};

export default function ActivitiesPage() {
  const lessons = new Map(outline.flatMap((m) => m.lessons.map((l) => [`${m.slug}/${l.slug}`, l.title])));
  return (
    <PageTransition>
      <div className="print:hidden">
        <h1 className="text-4xl sm:text-5xl">Activities</h1>
        <p className="mt-4 max-w-[62ch] text-xl">Turn off the screen and try it for real! There are {activities.length} things to make and play. Do the lesson first, or jump right in.</p>
        <ul className="my-6 flex flex-wrap gap-2">
          {activities.map((a) => (
            <li key={a.slug}>
              <a href={`#${a.slug}`} className="block rounded-lg border-2 border-ink bg-surface px-3 py-1.5 text-base font-bold">
                {a.title}
              </a>
            </li>
          ))}
        </ul>
        <PrintButton>Print them all</PrintButton>
      </div>
      <div className="print-pack mt-8 space-y-8 print:mt-0 print:space-y-0">
        {activities.map((a) => (
          <section key={a.slug} id={a.slug} className="card sheet max-w-3xl scroll-mt-24 p-5 sm:p-7">
            <h2 className="text-3xl">{a.title}</h2>
            <p className="mt-1 text-base text-muted">
              {a.time}. Players: {a.who}.
            </p>
            <h3 className="mt-5 text-xl">You need</h3>
            <ul className="mt-1 list-disc pl-6">
              {a.need.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {a.code && <pre className="mt-5 w-fit max-w-full rounded-lg border-2 border-ink bg-panel px-5 py-3 font-mono text-xl leading-snug font-bold">{a.code.join("\n")}</pre>}
            {a.grid && (
              <table className="mt-5 border-collapse text-center text-base">
                <caption className="sr-only">Words to pick with two dice</caption>
                <thead>
                  <tr>
                    {a.grid[0].map((cell, i) => (i ? <th key={i} scope="col" className="border-2 border-line bg-panel px-1.5 py-1 sm:px-4">{cell}</th> : <td key={i} />))}
                  </tr>
                </thead>
                <tbody>
                  {a.grid.slice(1).map(([row, ...words]) => (
                    <tr key={row}>
                      <th scope="row" className="border-2 border-line bg-panel px-1.5 py-1 sm:px-4">{row}</th>
                      {words.map((word) => (
                        <td key={word} className="border-2 border-line px-1 py-1 sm:px-4">{word}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <h3 className="mt-5 text-xl">What to do</h3>
            <ol className="mt-1 list-decimal space-y-2 pl-6">
              {a.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <h3 className="mt-5 text-xl">Think about it</h3>
            <p className="mt-1">{a.ask}</p>
            <details className="mt-3 rounded-lg border-2 border-line print:hidden">
              <summary className="cursor-pointer px-4 py-2 font-bold">
                Show the answer<span className="sr-only"> for {a.title}</span>
              </summary>
              <p className="px-4 pb-3">{a.answer}</p>
            </details>
            <p className="mt-4 text-base">
              Goes with the lesson{" "}
              <Link href={`/learn/${a.lesson}`} className="font-bold underline underline-offset-4">
                {lessons.get(a.lesson)}
              </Link>
              .
            </p>
            <ActivityTick slug={a.slug} title={a.title} />
          </section>
        ))}
        <section className="hidden print:block">
          <h2 className="text-2xl">Answers</h2>
          {activities.map((a) => (
            <p key={a.slug} className="answer mt-2">
              <strong>{a.title}:</strong> {a.answer}
            </p>
          ))}
        </section>
      </div>
    </PageTransition>
  );
}

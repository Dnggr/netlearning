import { PageTransition } from "@/components/PageTransition";
import { PrintButton } from "@/components/PrintButton";
import { tips } from "@/content/tips";

export const metadata = {
  title: "Top tips",
  description: "Short rules for fixing the internet, better Wi-Fi, strong passwords, spotting tricks and being kind online. Print them and put them by the screen.",
};

export default function TipsPage() {
  return (
    <PageTransition>
      <h1 className="text-4xl sm:text-5xl">Top tips</h1>
      <p className="mt-4 mb-6 max-w-[62ch] text-xl print:hidden">The best tips from all the missions, in one place. Print them and put them by the screen. Can you say why each one is true?</p>
      <PrintButton>Print the tips</PrintButton>
      <div className="print-pack tips mt-8 grid gap-6 md:grid-cols-2">
        {tips.map((group) => (
          <section key={group.title} className="card p-5">
            <h2 className="text-2xl">{group.title}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              {group.list.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </PageTransition>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { CodeBlock } from "@/components/CodeBlock";
import { PageTransition } from "@/components/PageTransition";
import { rich } from "@/lib/rich";
import { SITE } from "@/lib/site";
import { packetJobs } from "@/packet/jobs";
import { PacketCheck } from "@/packet/PacketCheck";
import { brokenConfig, brokenHosts, devicesOf, hostOf, isHost, linksOf, stepsOf } from "@/packet/plan";
import { PacketMap } from "@/packet/PacketMap";
import { levels, topics } from "@/packet/types";

export const generateStaticParams = () => packetJobs.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/packet-tracer/[slug]">) {
  const { slug } = await params;
  const job = packetJobs.find((j) => j.slug === slug);
  if (!job) return {};
  return { title: `${job.title} (Packet Tracer)`, description: job.client.slice(0, 155), alternates: { canonical: `${SITE.url}/packet-tracer/${slug}` } };
}

// Each block can be pasted in the CLI tab as it is, wherever the prompt is.
const paste = (code: string) => `enable\nconfigure terminal\n${code}\nend`;

function Table({ caption, head, rows }: { caption: string; head: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto rounded-lg border-2 border-ink bg-surface">
      <table className="w-full border-collapse text-left text-base">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="bg-ink text-on-ink">
            {head.map((h) => (
              <th key={h} scope="col" className="px-3 py-2 font-bold whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join()} className="border-t border-line">
              {row.map((cell, i) =>
                i ? (
                  <td key={i} className="px-3 py-2 font-mono whitespace-nowrap">
                    {cell}
                  </td>
                ) : (
                  <th key={i} scope="row" className="px-3 py-2 whitespace-nowrap">
                    {cell}
                  </th>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const Addresses = ({ hosts }: { hosts: string[] }) => (
  <Table caption="Addresses of the PCs and servers" head={["Device", "Address", "Mask", "Gateway", "DNS server"]} rows={hosts.map(hostOf).map((h) => (h.dhcp ? [h.name, "DHCP", "-", "-", "-"] : [h.name, h.ip, h.mask, h.gateway || "-", h.dns || "-"]))} />
);

const say: Record<string, (x: string, y: string) => string> = {
  http: () => "Turn HTTP on.",
  dns: (name, ip) => `Turn DNS on. Add an A record: name ${name}, address ${ip}.`,
  dhcp: (gateway, start) => `Turn DHCP on. Save a pool with default gateway ${gateway} and start address ${start}, and the mask of that network. If this server also does DNS, put its own address as the DNS server.`,
};

export default async function PacketJobPage({ params }: PageProps<"/packet-tracer/[slug]">) {
  const { slug } = await params;
  const index = packetJobs.findIndex((j) => j.slug === slug);
  if (index < 0) notFound();
  const job = packetJobs[index];
  const next = packetJobs[index + 1];
  const previous = packetJobs[index - 1];
  const steps = stepsOf(job);
  const services = Object.entries(job.services ?? {});
  const model = new Map(devicesOf(job));
  const port = (dev: string, p: string) => (isHost(model.get(dev)!) ? "FastEthernet0" : p);

  const solution = (
    <div className="space-y-6">
      {steps.map((step, i) => (
        <section key={i} className="space-y-2">
          <h3 className="text-xl">
            {step.dev}: {step.title}
          </h3>
          <CodeBlock code={paste(step.code)} title={`${step.dev}, CLI tab`} />
        </section>
      ))}
      {job.hosts.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-xl">Set the addresses</h3>
          <p>Click the device, then Desktop, then IP Configuration.</p>
          <Addresses hosts={job.hosts} />
        </section>
      )}
      {services.map(([dev, wants]) => (
        <section key={dev} className="space-y-2">
          <h3 className="text-xl">{dev}: Services tab</h3>
          <ul className="list-disc space-y-1 pl-6">
            {wants.map((want) => {
              const [kind, x, y] = want.split(" ");
              return <li key={want}>{say[kind](x, y)}</li>;
            })}
          </ul>
        </section>
      ))}
    </div>
  );

  return (
    <PageTransition>
      <article className="mx-auto max-w-4xl min-w-0 space-y-10">
        <header>
          <p className="text-base">
            <Link href="/packet-tracer" transitionTypes={["nav-back"]} className="underline underline-offset-4">
              Packet Tracer
            </Link>{" "}
            / Activity {index + 1} of {packetJobs.length}
          </p>
          <h1 className="mt-2 text-4xl sm:text-5xl">{job.title}</h1>
          <ul className="mt-4 flex flex-wrap gap-2">
            <li className="chip">{topics.find((t) => t.id === job.topic)!.name}</li>
            <li className="chip">{levels[job.level]}</li>
            <li className="chip">About {job.minutes} minutes</li>
          </ul>
        </header>

        <section className="space-y-3">
          <h2 className="text-3xl">The situation</h2>
          <p className="text-xl">{job.client}</p>
          <h3 className="pt-2 text-xl">What has to be true at the end</h3>
          <ul className="list-disc space-y-1 pl-6">
            {job.needs.map((n) => (
              <li key={n}>{rich(n)}</li>
            ))}
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-3xl">1. Place the devices and cables</h2>
          <PacketMap devices={devicesOf(job)} links={linksOf(job)} />
          <p>
            <strong>Use these exact names.</strong> The check finds your devices by name. Click the name under a device to change it. Routers are the 2911, switches the 2960{devicesOf(job).some(([, m]) => m === "3560") && ", and layer 3 switches the 3560-24PS"}.
          </p>
          <Table caption="Cables" head={["From", "Port", "To", "Port "]} rows={linksOf(job).map((l) => [l.a, port(l.a, l.ap), l.b, port(l.b, l.bp)])} />
        </section>

        {devicesOf(job).some(([, m]) => m === "2911") && (
          <p className="border-l-8 border-pair-blue bg-surface px-5 py-4">
            <strong>A new router asks a question first:</strong> &quot;Would you like to enter the initial configuration dialog?&quot; Type <code className="code">no</code> and press Enter twice before you paste any commands.
          </p>
        )}

        {job.faults ? (
          <>
            <section className="space-y-6">
              <div className="space-y-2">
                <h2 className="text-3xl">2. Enter the broken settings</h2>
                <p>This is the network as the caller has it. Enter it as it is, faults and all.</p>
              </div>
              {Object.entries(brokenConfig(job)).map(([dev, code]) => (
                <CodeBlock key={dev} code={paste(code)} title={`${dev}, CLI tab`} />
              ))}
              <Addresses hosts={brokenHosts(job)} />
              {services.map(([dev, wants]) => (
                <p key={dev}>
                  <strong>{dev}, Services tab:</strong> {wants.map((w) => say[w.split(" ")[0]](w.split(" ")[1], w.split(" ")[2])).join(" ")}
                </p>
              ))}
            </section>
            <section className="space-y-3">
              <h2 className="text-3xl">3. Find the faults and repair them</h2>
              <p>{rich("Use `ping` and the `show` commands. Try for ten minutes before you look at the solution.")}</p>
              <details className="rounded-lg border-2 border-ink bg-surface">
                <summary className="cursor-pointer px-4 py-3 font-bold">Show the right settings</summary>
                <div className="px-4 pb-4">{solution}</div>
              </details>
            </section>
          </>
        ) : (
          <section className="space-y-4">
            <h2 className="text-3xl">2. Set it up</h2>
            {solution}
          </section>
        )}

        <section className="space-y-3">
          <h2 className="text-3xl">{job.faults ? "4" : "3"}. Test it yourself</h2>
          <ul className="list-disc space-y-1 pl-6">
            {job.test.map((t) => (
              <li key={t}>{rich(t)}</li>
            ))}
          </ul>
          <details className="rounded-lg border-2 border-ink bg-surface">
            <summary className="cursor-pointer px-4 py-3 font-bold">Hints</summary>
            <ul className="list-disc space-y-1 px-4 pb-4 pl-10">
              {job.hints.map((h) => (
                <li key={h}>{rich(h)}</li>
              ))}
            </ul>
          </details>
        </section>

        <section className="space-y-3">
          <h2 className="text-3xl">{job.faults ? "5" : "4"}. Questions</h2>
          {job.ask.map(([q, a]) => (
            <details key={q} className="rounded-lg border-2 border-ink bg-surface">
              <summary className="cursor-pointer px-4 py-3 font-bold">{rich(q)}</summary>
              <p className="px-4 pb-4">{rich(a)}</p>
            </details>
          ))}
        </section>

        <PacketCheck key={job.slug} job={job} step={job.faults ? 6 : 5} />

        <nav aria-label="Previous and next activity" className="grid gap-4 sm:grid-cols-2">
          <Link className="card p-4" href={previous ? `/packet-tracer/${previous.slug}` : "/packet-tracer"} transitionTypes={["nav-back"]}>
            <span className="block text-sm font-bold text-muted">{previous ? "Previous activity" : "Back to"}</span>
            <span className="block font-bold">{previous?.title ?? "All activities"}</span>
          </Link>
          <Link className="card p-4 sm:text-right" href={next ? `/packet-tracer/${next.slug}` : "/packet-tracer"} transitionTypes={["nav-forward"]}>
            <span className="block text-sm font-bold text-muted">{next ? "Next activity" : "Back to"}</span>
            <span className="block font-bold">{next?.title ?? "All activities"}</span>
          </Link>
        </nav>
      </article>
    </PageTransition>
  );
}

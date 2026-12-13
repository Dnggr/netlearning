import Link from "next/link";

export const metadata = { title: "Page not found" };

const ways = [
  { href: "/", label: "Home" },
  { href: "/start", label: "Start here" },
  { href: "/courses", label: "Courses" },
  { href: "/search", label: "Search" },
];

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl py-6">
      <p className="font-mono text-base font-bold text-muted">Error 404</p>
      <h1 className="mt-1 text-4xl sm:text-6xl">Destination unreachable</h1>
      <p className="mt-4 text-xl">That is what a router answers when it has no route to an address. There is no route to this page either: it may have moved, or the address may be mistyped.</p>

      <div className="mt-8 overflow-hidden rounded-xl border-2 border-ink bg-[#0b1220] font-mono text-base text-[#e6edf7] shadow-[6px_6px_0_var(--color-ink)]" aria-hidden>
        <div className="flex items-center gap-1.5 border-b border-[#2a3a55] bg-[#16203a] px-3 py-2">
          <span className="h-3 w-3 rounded-full bg-pair-orange" />
          <span className="h-3 w-3 rounded-full bg-pair-green" />
          <span className="h-3 w-3 rounded-full bg-pair-blue" />
        </div>
        <div className="space-y-1 p-4">
          <p>
            <span className="text-[#7ee0a1]">$</span> ping this-page
          </p>
          <p className="text-[#a9b6c9]">From netlearning: Destination Host Unreachable</p>
          <p className="text-[#a9b6c9]">1 packet transmitted, 0 received, 100% packet loss</p>
          <p>
            <span className="text-[#7ee0a1]">$</span> <span className="caret inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] bg-[#f0a35e]" />
          </p>
        </div>
      </div>

      <h2 className="mt-10 text-2xl">Try one of these routes</h2>
      <ul className="mt-4 flex flex-wrap gap-3">
        {ways.map((way) => (
          <li key={way.href}>
            <Link className="btn btn-quiet" href={way.href}>
              {way.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

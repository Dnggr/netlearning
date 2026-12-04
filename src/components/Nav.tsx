"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ready } from "@/content";
import { useProgress } from "@/lib/progress";

const links = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Courses" },
  { href: "/lab", label: "Lab" },
  { href: "/exam", label: "Exam" },
];
const lessonIds = ready.flatMap((m) => m.lessons.map((l) => `${m.slug}/${l.slug}`));

export function Nav() {
  const path = usePathname();
  const done = useProgress().done.filter((id) => lessonIds.includes(id)).length;
  const here = (href: string) => (href === "/" ? path === "/" : path.startsWith(href) || (href === "/courses" && path.startsWith("/learn")));

  return (
    <header className="sticky top-0 z-10 border-b-2 border-ink bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-2.5">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold">
          <span className="led led-on led-blink" aria-hidden />
          NetLearning
        </Link>
        <nav className="flex items-center gap-1 text-base font-bold">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={here(link.href) ? "page" : undefined}
              className={`rounded-md px-2.5 py-1 transition-colors sm:px-3 ${here(link.href) ? "bg-ink text-white" : "hover:bg-panel"}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="h-1.5 bg-panel" role="img" aria-label={`${done} of ${lessonIds.length} lessons done`}>
        <div className="h-full bg-pair-green transition-[width] duration-700" style={{ width: `${(done / lessonIds.length) * 100}%` }} />
      </div>
    </header>
  );
}

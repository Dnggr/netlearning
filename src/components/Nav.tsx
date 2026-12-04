"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ready } from "@/content";
import { useProgress } from "@/lib/progress";
import { Logo } from "./Logo";
import { setTheme, themes, useTheme } from "@/lib/theme";

const links = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Courses" },
  { href: "/lab", label: "Lab" },
  { href: "/exam", label: "Exam" },
];
const lessonIds = ready.flatMap((m) => m.lessons.map((l) => `${m.slug}/${l.slug}`));

export function Nav() {
  const path = usePathname();
  const theme = useTheme();
  const done = useProgress().done.filter((id) => lessonIds.includes(id)).length;
  const here = (href: string) => (href === "/" ? path === "/" : path.startsWith(href) || (href === "/courses" && path.startsWith("/learn")));

  return (
    <header className="top-0 sm:sticky z-10 border-b-2 border-ink bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 sm:px-5 sm:py-2.5">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold">
          <Logo />
          NetLearning
        </Link>
        <nav className="order-3 flex w-full items-center gap-1 text-base font-bold whitespace-nowrap sm:order-2 sm:ml-auto sm:w-auto">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={here(link.href) ? "page" : undefined}
              className={`rounded-md px-3 py-2 transition-colors sm:py-1 ${here(link.href) ? "bg-ink text-on-ink" : "hover:bg-panel"}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <span className="order-2 flex items-center gap-2 sm:order-3 sm:gap-1.5" role="group" aria-label="Theme">
          {themes.map((t) => (
            <button
              key={t.id}
              onClick={() => setTheme(t.id)}
              aria-pressed={theme === t.id}
              aria-label={`${t.name} theme`}
              title={`${t.name} theme`}
              className={`h-8 w-8 cursor-pointer rounded-full sm:h-6 sm:w-6 border-2 border-ink transition-transform hover:scale-125 ${theme === t.id ? "outline-2 outline-offset-2 outline-pair-orange" : ""}`}
              style={{ background: `linear-gradient(135deg, ${t.colors[0]} 50%, ${t.colors[1]} 50%)` }}
            />
          ))}
        </span>
      </div>
      <div className="h-1.5 bg-panel" role="img" aria-label={`${done} of ${lessonIds.length} lessons done`}>
        <div className="h-full bg-pair-green transition-[width] duration-700" style={{ width: `${(done / lessonIds.length) * 100}%` }} />
      </div>
    </header>
  );
}

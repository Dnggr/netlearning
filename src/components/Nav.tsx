"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useProgress } from "@/lib/progress";
import { setSound, useSound } from "@/lib/sound";
import { setTheme, themes, useTheme } from "@/lib/theme";
import { useLessons } from "./Course";
import { Logo } from "./Logo";

// `icon` is for the bar at the foot of a phone or a tablet, which has room for six. The exam is optional, so it is not there. `short` is its name down there.
const links: { href: string; label: string; short?: string; icon?: ReactNode }[] = [
  { href: "/today", label: "Today", icon: <path d="M4 21V9l8-6 8 6v12zM10 21v-6h4v6" /> },
  { href: "/courses", label: "Courses", icon: <path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14" /> },
  { href: "/cases", label: "Cases", icon: <path d="M3 20V5h7l2 3h9v12zM10.5 12.5a2 2 0 1 1 2.6 1.9v1M13 18v.1" /> },
  { href: "/activities", label: "Activities", icon: <path d="M8.5 8.5 20 20M15.5 8.5 4 20M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" /> },
  { href: "/lab", label: "Lab", icon: <path d="M9 3h6v5h-6zM2 16h6v5H2zM16 16h6v5h-6zM12 8v4M5 16v-4h14v4" /> },
  { href: "/packet-tracer", label: "Packet Tracer", short: "Tracer", icon: <path d="M3 5h18v11H3zM9 20h6M12 16v4M7 10.5h3l1.5-2.5 2 5 1.5-2.5h2" /> },
  { href: "/exam", label: "Exam" },
];

function useHere() {
  const path = usePathname();
  return (href: string) => path.startsWith(href) || (href === "/courses" && path.startsWith("/learn"));
}

export function Nav() {
  const path = usePathname();
  const here = useHere();
  const theme = useTheme();
  const sound = useSound();
  const lessons = useLessons();
  const progress = useProgress();
  const done = lessons.filter((lesson) => progress.done.includes(lesson.id)).length;

  return (
    <>
      {/* It moves the focus by hand: a new # in the address would shut a case or an activity that is open. */}
      <a
        href="#main"
        className="skip-link"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Skip to the content
      </a>
      <header className="site-header top-0 z-20 border-b-2 border-ink bg-surface sm:sticky">
        <div className="mx-auto flex max-w-6xl items-center gap-1 px-4 py-2 sm:px-5 sm:py-2.5">
          <Link href="/" aria-current={path === "/" ? "page" : undefined} aria-label="NetLearning, home" className="mr-auto flex items-center gap-2 font-display text-lg font-bold sm:text-xl">
            <Logo />
            <span className="max-[22rem]:hidden">NetLearning</span>
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-1 text-base font-bold whitespace-nowrap lg:flex">
            {links.map((link) => (
              <Link key={link.href} href={link.href} aria-current={here(link.href) ? "page" : undefined} className={`rounded-md px-3 py-1 transition-colors ${here(link.href) ? "bg-ink text-on-ink" : "hover:bg-panel"}`}>
                {link.label}
              </Link>
            ))}
          </nav>
          <Link
            href="/search"
            aria-label="Search the lessons"
            aria-current={here("/search") ? "page" : undefined}
            className={`rounded-md p-2 transition-colors ${here("/search") ? "bg-ink text-on-ink" : "hover:bg-panel"}`}
          >
            <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden>
              <circle cx="8.5" cy="8.5" r="5.5" />
              <path d="M12.5 12.5 18 18" strokeLinecap="round" />
            </svg>
          </Link>
          <button
            onClick={() => setSound(!sound)}
            aria-pressed={sound}
            aria-label="Sound effects"
            title={sound ? "Sound effects are on" : "Sound effects are off"}
            className="cursor-pointer rounded-md p-2 transition-colors hover:bg-panel"
          >
            <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M2 7.5h3.5L10 4v12l-4.5-3.5H2z" fill="currentColor" />
              {sound ? <path className="pop" d="M13 7q2 3 0 6M15.5 4.5q4 5.5 0 11" /> : <path d="m13.5 7.5 5 5M18.5 7.5l-5 5" />}
            </svg>
          </button>
          <span className="ml-1 flex items-center gap-1.5" role="group" aria-label="Theme">
            {themes.map((t) => (
              <button
                key={t.id}
                onClick={(event) => {
                  const box = event.currentTarget.getBoundingClientRect();
                  setTheme(t.id, { x: box.left + box.width / 2, y: box.top + box.height / 2 });
                }}
                aria-pressed={theme === t.id}
                aria-label={`${t.name} theme`}
                title={`${t.name} theme`}
                className={`h-7 w-7 cursor-pointer rounded-full border-2 border-ink transition-transform hover:scale-125 lg:h-6 lg:w-6 ${theme === t.id ? "outline-2 outline-offset-2 outline-pair-orange" : ""}`}
                style={{ background: `linear-gradient(135deg, ${t.colors[0]} 50%, ${t.colors[1]} 50%)` }}
              />
            ))}
          </span>
        </div>
        <div className="h-1.5 bg-panel" role="img" aria-label={`${done} of ${lessons.length} lessons done`}>
          <div className="h-full bg-pair-green transition-[width] duration-700" style={{ width: `${(done / lessons.length) * 100}%` }} />
        </div>
      </header>
    </>
  );
}

// The same places, under the thumb, on a phone or a tablet.
export function TabBar() {
  const here = useHere();
  return (
    <nav aria-label="Main, at the foot" className="site-tabs lg:hidden print:hidden">
      {links.map(
        (link) =>
          link.icon && (
            <Link key={link.href} href={link.href} aria-current={here(link.href) ? "page" : undefined} className="site-tab">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                {link.icon}
              </svg>
              {link.short ?? link.label}
            </Link>
          ),
      )}
    </nav>
  );
}

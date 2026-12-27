import type { Metadata } from "next";
import Link from "next/link";
import { Atkinson_Hyperlegible, Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";
import { CourseProvider } from "@/components/Course";
import { Logo } from "@/components/Logo";
import { AwardToast } from "@/components/AwardToast";
import { Nav, TabBar } from "@/components/Nav";
import { TodayBar } from "@/components/TodayBar";
import { outline } from "@/content";
import { tracks } from "@/content/tracks";
import { SITE } from "@/lib/site";
import { themeScript } from "@/lib/theme";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const atkinson = Atkinson_Hyperlegible({ variable: "--font-atkinson", subsets: ["latin"], weight: ["400", "700"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: { type: "website", siteName: SITE.name, title: `${SITE.name}: ${SITE.tagline}`, description: SITE.description, url: SITE.url },
  twitter: { card: "summary_large_image" },
};

const footer = [
  {
    title: "Learn",
    links: [{ href: "/start", label: "Start here" }, ...tracks.map((t) => ({ href: `/courses#${t.id}`, label: t.name })), { href: "/grown-ups", label: "Parents and teachers" }],
  },
  {
    title: "Practise",
    links: [
      { href: "/today", label: "What should I do today?" },
      { href: "/lab", label: "The network lab" },
      { href: "/cases", label: "Case files" },
      { href: "/daily", label: "Daily five" },
      { href: "/activities", label: "Activities" },
      { href: "/tips", label: "Top tips" },
      { href: "/teacher-pack", label: "Teacher pack" },
      { href: "/exam", label: "Test yourself" },
      { href: "/glossary", label: "Glossary" },
      { href: "/search", label: "Search" },
    ],
  },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${bricolage.variable} ${atkinson.variable} ${jetbrains.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <CourseProvider outline={outline}>
          <Nav />
          <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 outline-none sm:px-5 sm:py-10">
            {children}
          </main>
          <TodayBar />
          <AwardToast />
          <TabBar />
        </CourseProvider>
        <footer className="mt-10 border-t-2 border-ink bg-surface">
          <div className="flex h-1.5" aria-hidden>
            <span className="flex-1 bg-pair-orange" />
            <span className="flex-1 bg-pair-green" />
            <span className="flex-1 bg-pair-blue" />
            <span className="flex-1 bg-pair-brown" />
          </div>
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 text-base sm:grid-cols-2 md:grid-cols-[1.6fr_1fr_1fr_1.4fr]">
            <div>
              <p className="flex items-center gap-2 font-display text-xl font-bold">
                <Logo />
                {SITE.name}
              </p>
              <p className="mt-2 max-w-[36ch] text-muted">Free lessons in networking, Linux and cybersecurity that you learn by doing. No account and nothing to install.</p>
            </div>
            {footer.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <h2 className="font-sans text-base font-bold tracking-normal">{group.title}</h2>
                <ul className="mt-2 space-y-1">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link className="inline-block py-1 underline-offset-4 hover:underline" href={link.href}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
            <div>
              <h2 className="font-sans text-base font-bold tracking-normal">Your progress</h2>
              <p className="mt-2 text-muted">It is saved in this browser only. There are no accounts and no tracking.</p>
              <Link className="mt-1 inline-block py-1 font-bold underline underline-offset-4" href="/progress">
                See it, save it or move it
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}

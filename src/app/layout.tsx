import type { Metadata } from "next";
import { Atkinson_Hyperlegible, Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const atkinson = Atkinson_Hyperlegible({ variable: "--font-atkinson", subsets: ["latin"], weight: ["400", "700"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "NetLearning: learn networking by doing",
  description: "A free, visual networking course. Send packets, break topologies, wire cables and take quizzes in your browser.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} ${atkinson.variable} ${jetbrains.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <header className="border-b-2 border-ink bg-surface">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
            <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold">
              <span className="led led-on" aria-hidden />
              NetLearning
            </Link>
            <nav className="flex gap-5 font-bold underline underline-offset-4">
              <Link href="/#course">Course</Link>
              <Link href="/lab">Lab</Link>
              <Link href="/exam">Exam</Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10">{children}</main>
        <footer className="border-t border-line px-5 py-6 text-center text-base text-muted">
          Your progress is saved in this browser only.
        </footer>
      </body>
    </html>
  );
}

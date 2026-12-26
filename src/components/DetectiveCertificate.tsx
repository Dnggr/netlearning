"use client";
import Link from "next/link";
import { useProgress } from "@/lib/progress";
import { PrintCertificate } from "./PrintCertificate";

// Unlocks when every Case file has been solved.
export function DetectiveCertificate({ slugs }: { slugs: string[] }) {
  const { done } = useProgress();
  const solved = slugs.filter((slug) => done.includes(`case/${slug}`)).length;

  if (solved < slugs.length)
    return (
      <div className="card max-w-2xl p-6">
        <p className="font-display text-3xl font-bold">
          {solved} of {slugs.length} cases solved
        </p>
        <div className="mt-4 h-3 overflow-hidden rounded-full border-2 border-ink bg-panel" aria-hidden>
          <div className="h-full bg-pair-green" style={{ width: `${(solved / slugs.length) * 100}%` }} />
        </div>
        <p className="mt-4">Solve all the Case files. Then your certificate opens up here. There is no rush: one or two a day is great.</p>
        <Link className="btn mt-5" href="/cases">
          Go to the Case files
        </Link>
      </div>
    );

  return (
    <PrintCertificate did={`has solved all ${slugs.length} Case files and is now a`} title="Cyber Detective">
      They look for clues before they guess. They ask what is new, who else has the trouble, and what the log says. They fix the cause, and they never blame without proof.
    </PrintCertificate>
  );
}

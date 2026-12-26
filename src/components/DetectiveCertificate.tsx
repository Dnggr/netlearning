"use client";
import Link from "next/link";
import { casesSolved, DETECTIVE_CASES, isDetective } from "@/lib/awards";
import { useProgress } from "@/lib/progress";
import { PrintCertificate } from "./PrintCertificate";

// Unlocks when enough Case files have been solved.
export function DetectiveCertificate() {
  const progress = useProgress();
  const solved = casesSolved(progress);

  if (!isDetective(progress))
    return (
      <div className="card max-w-2xl p-6">
        <p className="font-display text-3xl font-bold">
          {solved} of {DETECTIVE_CASES} cases solved
        </p>
        <div className="mt-4 h-3 overflow-hidden rounded-full border-2 border-ink bg-panel" aria-hidden>
          <div className="h-full bg-pair-green" style={{ width: `${(solved / DETECTIVE_CASES) * 100}%` }} />
        </div>
        <p className="mt-4">Solve any {DETECTIVE_CASES} Case files. Then your certificate opens up here. There is no rush: one or two a day is great.</p>
        <Link className="btn mt-5" href="/cases">
          Go to the Case files
        </Link>
      </div>
    );

  return (
    <PrintCertificate did={`has solved ${solved} Case files and is now a`} title="Cyber Detective">
      They look for clues before they guess. They ask what is new, who else has the trouble, and what the log says. They fix the cause, and they never blame without proof.
    </PrintCertificate>
  );
}

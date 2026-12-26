import Link from "next/link";
import { DetectiveCertificate } from "@/components/DetectiveCertificate";
import { PageTransition } from "@/components/PageTransition";
import { cases } from "@/content/cases";

export const metadata = {
  title: "Detective certificate",
  description: "Solve every Case file and print your own Cyber Detective certificate.",
};

export default function DetectiveCertificatePage() {
  return (
    <PageTransition>
      <h1 className="text-4xl sm:text-5xl print:hidden">Your detective certificate</h1>
      <p className="mt-4 mb-8 max-w-[62ch] text-xl print:hidden">This one is for solving every Case file. It is just for fun, and it is not easy to get.</p>
      <DetectiveCertificate slugs={cases.map((c) => c.slug)} />
      <p className="mt-8 print:hidden">
        There is also an{" "}
        <Link href="/certificate" className="font-bold underline underline-offset-4">
          Explorer certificate
        </Link>{" "}
        for passing the five missions.
      </p>
    </PageTransition>
  );
}

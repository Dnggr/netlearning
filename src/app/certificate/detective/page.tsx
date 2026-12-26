import Link from "next/link";
import { DetectiveCertificate } from "@/components/DetectiveCertificate";
import { PageTransition } from "@/components/PageTransition";

export const metadata = {
  title: "Detective certificate",
  description: "Solve 40 Case files and print your own Cyber Detective certificate.",
};

export default function DetectiveCertificatePage() {
  return (
    <PageTransition>
      <h1 className="text-4xl sm:text-5xl print:hidden">Your detective certificate</h1>
      <p className="mt-4 mb-8 max-w-[62ch] text-xl print:hidden">This one is for solving 40 Case files. You can pick which ones. It is just for fun, and it is not easy to get.</p>
      <DetectiveCertificate />
      <p className="mt-8 print:hidden">
        There is also an{" "}
        <Link href="/certificate" className="font-bold underline underline-offset-4">
          Explorer certificate
        </Link>{" "}
        for passing five missions.
      </p>
    </PageTransition>
  );
}

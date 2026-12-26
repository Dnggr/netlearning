import Link from "next/link";
import { Certificate } from "@/components/Certificate";
import { PageTransition } from "@/components/PageTransition";

export const metadata = {
  title: "Explorer certificate",
  description: "Pass the first five Explorers missions and print your own Network and Cyber Explorer certificate.",
};

export default function CertificatePage() {
  return (
    <PageTransition>
      <h1 className="text-4xl sm:text-5xl print:hidden">Your Explorer certificate</h1>
      <p className="mt-4 mb-8 max-w-[62ch] text-xl print:hidden">Five missions, five quizzes, one certificate to put on your wall. It is just for fun, and you will have earned it.</p>
      <Certificate />
      <p className="mt-8 print:hidden">
        Solve 40 Case files and you can get a{" "}
        <Link href="/certificate/detective" className="font-bold underline underline-offset-4">
          detective certificate
        </Link>{" "}
        too.
      </p>
    </PageTransition>
  );
}

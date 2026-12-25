import { Certificate } from "@/components/Certificate";
import { PageTransition } from "@/components/PageTransition";

export const metadata = {
  title: "Explorer certificate",
  description: "Pass all four Explorers missions and print your own Network and Cyber Explorer certificate.",
};

export default function CertificatePage() {
  return (
    <PageTransition>
      <h1 className="text-4xl sm:text-5xl print:hidden">Your Explorer certificate</h1>
      <p className="mt-4 mb-8 max-w-[62ch] text-xl print:hidden">Four missions, four quizzes, one certificate to put on your wall. It is just for fun, and you will have earned it.</p>
      <Certificate />
    </PageTransition>
  );
}

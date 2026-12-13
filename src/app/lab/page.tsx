import { PageTransition } from "@/components/PageTransition";
import { Lab } from "@/lab/Lab";

export const metadata = {
  title: "The lab",
  description: "Build a network in your browser: place devices, run cables, set addresses, configure VLANs and routing, then send a ping and see where it stops.",
};

export default function LabPage() {
  return (
    <PageTransition>
      <h1 className="mb-6 text-4xl sm:text-5xl">The lab</h1>
      <Lab />
    </PageTransition>
  );
}

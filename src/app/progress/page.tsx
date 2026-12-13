import { PageTransition } from "@/components/PageTransition";
import { ProgressPanel } from "@/components/ProgressPanel";

export const metadata = {
  title: "Your progress",
  description: "See how far you have come, and save a copy of your progress so you can carry it to another browser or device.",
};

export default function ProgressPage() {
  return (
    <PageTransition>
      <h1 className="mb-6 text-4xl sm:text-5xl">Your progress</h1>
      <ProgressPanel />
    </PageTransition>
  );
}

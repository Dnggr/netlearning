import { Lab } from "@/lab/Lab";

export const metadata = { title: "The lab" };

export default function LabPage() {
  return (
    <>
      <h1 className="mb-6 text-4xl sm:text-5xl">The lab</h1>
      <Lab />
    </>
  );
}

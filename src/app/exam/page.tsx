import { Exam } from "@/components/Exam";

export const metadata = { title: "Final exam" };

export default function ExamPage() {
  return (
    <>
      <h1 className="mb-6 text-4xl sm:text-5xl">Final exam</h1>
      <Exam />
    </>
  );
}

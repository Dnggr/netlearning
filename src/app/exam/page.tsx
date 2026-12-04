import { Exam } from "@/components/Exam";

export const metadata = { title: "Test yourself" };

export default function ExamPage() {
  return (
    <>
      <h1 className="mb-6 text-4xl sm:text-5xl">Test yourself</h1>
      <Exam />
    </>
  );
}

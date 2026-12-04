import { CourseList } from "@/components/CourseList";

export const metadata = { title: "Courses" };

export default function CoursesPage() {
  return (
    <>
      <h1 className="text-4xl sm:text-5xl">Courses</h1>
      <p className="mt-4 mb-8 max-w-[60ch] text-xl">
        A network cable has eight wires, and this course has eight parts. Work through them in order, or open any
        part to jump to a lesson.
      </p>
      <CourseList />
    </>
  );
}

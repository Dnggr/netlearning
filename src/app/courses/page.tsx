import { CourseList } from "@/components/CourseList";

export const metadata = { title: "Courses" };

export default function CoursesPage() {
  return (
    <>
      <h1 className="text-4xl sm:text-5xl">Courses</h1>
      <p className="mt-4 mb-8 max-w-[60ch] text-xl">
        Work through the modules in order, or open any one to jump straight to a lesson. Each module ends with a
        quiz and a list of tips.
      </p>
      <CourseList />
    </>
  );
}

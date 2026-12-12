import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { CourseHome } from "@/components/courses/course-home";
import { ClientOnly } from "@/components/tools/client-only";

export const metadata: Metadata = { title: "Coding" };

export default function CodingPage() {
  return (
    <>
      <PageHeader
        title="Coding"
        description="Learn to code in Python, the language used everywhere from schools to space. Four units, one small step at a time."
      />
      <ClientOnly>
        <CourseHome
          courseKey="code"
          guide="leo"
          lines={[
            "Every app you love started with one line of code. Let's write yours.",
            "Nicely done. Your next lesson is ready.",
            "You finished Python basics. You can read and write real programs now!",
          ]}
          note="You don't need to install anything: every lesson shows the code and asks you to read it, predict what it does, fix it or build it. When you're ready to run your own programs, python.org has a free download."
        />
      </ClientOnly>
    </>
  );
}

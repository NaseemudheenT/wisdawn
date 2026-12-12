import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { CourseHome } from "@/components/courses/course-home";
import { ClientOnly } from "@/components/tools/client-only";

export const metadata: Metadata = { title: "French" };

export default function FrenchPage() {
  return (
    <>
      <PageHeader
        title="French"
        description="Speak French from your first lesson. Four units, all set in Paris."
      />
      <ClientOnly>
        <CourseHome
          courseKey="fr"
          guide="sunny"
          coversLang="fr"
          lines={[
            "Paris is waiting. Your first French lesson takes five minutes.",
            "Bravo! Ready for the next one?",
            "You finished the French starter course. Magnifique!",
          ]}
          note="Lessons speak French with your device's French voice and listen with its speech recognition. If you can't hear French, add a French voice in your device's language settings."
        />
      </ClientOnly>
    </>
  );
}

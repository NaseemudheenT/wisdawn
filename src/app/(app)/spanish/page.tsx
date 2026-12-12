import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { CourseHome } from "@/components/courses/course-home";
import { ClientOnly } from "@/components/tools/client-only";

export const metadata: Metadata = { title: "Spanish" };

export default function SpanishPage() {
  return (
    <>
      <PageHeader
        title="Spanish"
        description="Speak Spanish from your first lesson. Four units, all set in Madrid."
      />
      <ClientOnly>
        <CourseHome
          courseKey="es"
          guide="biscuit"
          coversLang="es"
          lines={[
            "Madrid is calling! Your first Spanish lesson takes five minutes.",
            "Great work! Shall we do the next one?",
            "You finished the Spanish starter course. ¡Fantástico!",
          ]}
          note="Lessons speak Spanish with your device's Spanish voice and listen with its speech recognition. If you can't hear Spanish, add a Spanish voice in your device's language settings."
        />
      </ClientOnly>
    </>
  );
}

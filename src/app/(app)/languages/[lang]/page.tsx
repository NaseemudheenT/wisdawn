import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/primitives";
import { CourseHome } from "@/components/courses/course-home";
import { ClientOnly } from "@/components/tools/client-only";
import { WORLD_LANGUAGES, worldLanguageById } from "@/data/world-languages";

export function generateStaticParams() {
  return WORLD_LANGUAGES.map((l) => ({ lang: l.id }));
}

export async function generateMetadata({ params }: PageProps<"/languages/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  return { title: worldLanguageById(lang)?.name ?? "Language" };
}

/** A world-language course: its A1 starter unit, in the same course home as French and Spanish. */
export default async function LanguagePage({ params }: PageProps<"/languages/[lang]">) {
  const { lang } = await params;
  const L = worldLanguageById(lang);
  if (!L) notFound();
  return (
    <>
      <PageHeader
        title={L.name}
        description={`${L.endonym}. Speak ${L.name} from your first lesson: greetings, names, numbers and a café in ${L.city}. A1 starter unit; more units are on the way.`}
      />
      <ClientOnly>
        <CourseHome
          courseKey={L.key}
          guide="sunny"
          coversLang={L.lang}
          lines={[
            `${L.city} is waiting. Your first ${L.name} lesson takes five minutes.`,
            "Well done! Ready for the next one?",
            `You finished the ${L.name} starter unit. More units are on the way.`,
          ]}
          note={`Lessons speak ${L.name} with your device's ${L.name} voice and listen with its speech recognition. If you can't hear ${L.name}, add a ${L.name} voice in your device's language settings.`}
        />
      </ClientOnly>
    </>
  );
}

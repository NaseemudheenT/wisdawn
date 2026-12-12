import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { labs } from "@/data/library";
import { PracticeSession } from "@/components/lesson/practice";

export function generateStaticParams() {
  return labs.map((l) => ({ skill: l.id }));
}

export async function generateMetadata({ params }: PageProps<"/practice-session/[skill]">): Promise<Metadata> {
  const { skill } = await params;
  return { title: labs.find((l) => l.id === skill)?.name ?? "Practice" };
}

export default async function SkillPractice({ params }: PageProps<"/practice-session/[skill]">) {
  const { skill } = await params;
  const lab = labs.find((l) => l.id === skill);
  if (!lab) notFound();
  return <PracticeSession skill={lab.skill} title={lab.name} />;
}

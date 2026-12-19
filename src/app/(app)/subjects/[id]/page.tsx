import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { subjectById, subjects } from "@/data/subjects";
import { SubjectView } from "@/components/subjects/subject-view";

export function generateStaticParams() {
  return subjects.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: PageProps<"/subjects/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: subjectById(id)?.name ?? "Subject" };
}

export default async function SubjectPage({ params }: PageProps<"/subjects/[id]">) {
  const { id } = await params;
  if (!subjectById(id)) notFound();
  return <SubjectView id={id} />;
}

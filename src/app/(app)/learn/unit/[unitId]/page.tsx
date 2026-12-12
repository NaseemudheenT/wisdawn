import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getUnit, units } from "@/data/curriculum";
import { PageHeader } from "@/components/ui/primitives";
import { UnitView } from "@/components/learn/unit-view";

export function generateStaticParams() {
  return units.map((u) => ({ unitId: u.id }));
}

export async function generateMetadata({ params }: PageProps<"/learn/unit/[unitId]">): Promise<Metadata> {
  const { unitId } = await params;
  const unit = getUnit(unitId);
  return { title: unit ? `Unit ${unit.number}: ${unit.title}` : "Unit" };
}

export default async function UnitPage({ params }: PageProps<"/learn/unit/[unitId]">) {
  const { unitId } = await params;
  const unit = getUnit(unitId);
  if (!unit) notFound();
  return (
    <>
      <PageHeader back={{ href: "/learn", label: "Back to course" }} title={`Unit ${unit.number}: ${unit.title}`} description={unit.summary} />
      <UnitView unitId={unit.id} />
    </>
  );
}

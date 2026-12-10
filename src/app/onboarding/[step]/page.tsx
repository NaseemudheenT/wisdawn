import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OnboardingStep } from "@/components/onboarding/flow";
import { STEPS, type Step } from "@/data/onboarding";

export function generateStaticParams() {
  return STEPS.map((step) => ({ step }));
}

export const metadata: Metadata = { title: "Set up your course" };

export default async function OnboardingPage({ params }: PageProps<"/onboarding/[step]">) {
  const { step } = await params;
  if (!STEPS.includes(step as Step)) notFound();
  return <OnboardingStep step={step as Step} />;
}

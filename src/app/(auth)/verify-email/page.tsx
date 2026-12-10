import type { Metadata } from "next";
import { VerifyForm } from "@/components/auth/forms";

export const metadata: Metadata = { title: "Verify your email" };

export default function Page() {
  return <VerifyForm />;
}

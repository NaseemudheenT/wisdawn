import type { Metadata } from "next";
import { IntroFilm } from "@/components/intro/intro-film";

export const metadata: Metadata = { title: "Welcome to Wisdawn" };

export default function WelcomePage() {
  return <IntroFilm />;
}

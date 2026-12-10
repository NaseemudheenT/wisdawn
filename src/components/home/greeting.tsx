"use client";

import { useEffect, useState } from "react";
import { readSetup } from "@/lib/setup";

/** "Hello, Amira!" when a first name was given on the setup page, otherwise a neutral hello. */
export function Greeting() {
  const [name, setName] = useState<string | null>(null);
  useEffect(() => {
    setName(readSetup()?.name?.trim() || "");
  }, []);
  return (
    <>
      {name ? `Hello, ${name}!` : "Hello there!"} <span aria-hidden>👋</span>
    </>
  );
}

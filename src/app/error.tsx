"use client";

import { useEffect } from "react";
import { RotateCw } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Phase 08 sends this to error monitoring.
    console.error(error);
  }, [error]);
  return (
    <main id="main" role="alert" className="mx-auto flex min-h-dvh max-w-xl flex-col items-start justify-center gap-5 px-6">
      <h1 className="font-display text-h1 font-[750]">Something went wrong on this screen</h1>
      <p className="text-lead text-fg-2">Your finished lessons are saved. Try again, or go back to Home.</p>
      {error.digest ? <p className="text-small text-fg-3">Reference: {error.digest}</p> : null}
      <div className="flex gap-3">
        <Button onClick={reset} icon={<RotateCw aria-hidden />}>
          Try again
        </Button>
        <ButtonLink href="/home" variant="secondary">
          Go to Home
        </ButtonLink>
      </div>
    </main>
  );
}

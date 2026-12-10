import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge must know our custom type scale; otherwise it mistakes
 * `text-body` (a size) for a colour and drops `text-on-ink`.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["caption", "small", "body", "lead", "h3", "h2", "h1", "display", "hero"],
      radius: ["xs", "sm", "md", "lg", "xl"],
    },
  },
});

/** Merge Tailwind classes, letting later utilities win. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

"use client";

import type { CSSProperties } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";

/**
 * Text with a band of light sweeping across it, again and again. Adapted from Motion Primitives' Text Shimmer
 * (https://21st.dev/@ibelick/components/text-shimmer), in Wisdawn's own colours. Set the colours with the CSS
 * variables --base-color (the text) and --base-gradient-color (the light), and the width of the band with `spread`.
 * The sweep stops for people who ask for reduced motion.
 */
export function TextShimmer({ children, className, duration = 2.4, spread = 2 }: { children: string; className?: string; duration?: number; spread?: number }) {
  return (
    <motion.span
      className={cn(
        "relative inline-block bg-clip-text text-transparent [background-repeat:no-repeat,padding-box] bg-[length:250%_100%,auto] motion-reduce:!bg-none motion-reduce:text-[var(--base-color)]",
        "[--base-color:rgb(255_255_255/0.62)] [--base-gradient-color:#ffffff]",
        className,
      )}
      initial={{ backgroundPosition: "100% center" }}
      animate={{ backgroundPosition: "0% center" }}
      transition={{ repeat: Infinity, duration, ease: "linear" }}
      style={
        {
          "--spread": `${children.length * spread}px`,
          backgroundImage: "linear-gradient(90deg, #0000 calc(50% - var(--spread)), var(--base-gradient-color), #0000 calc(50% + var(--spread))), linear-gradient(var(--base-color), var(--base-color))",
        } as CSSProperties
      }
    >
      {children}
    </motion.span>
  );
}

import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // 3D worlds: three.js scenes update GPU objects (positions, uniforms, lights) every frame inside
  // useFrame, outside React rendering. That is how React Three Fiber is meant to be used, so the
  // React Compiler's immutability rule does not apply to these files.
  {
    files: ["src/components/worlds/**/*.{ts,tsx}"],
    rules: { "react-hooks/immutability": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Vendored three.js Draco decoder (third-party, minified).
    "public/draco/**",
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // the on-device handwriting reader, copied from node_modules before builds
    "public/ocr/**",
    // Third-party build copied in for the PDF reader:
    "public/pdf.worker.min.mjs",
  ]),
]);

export default eslintConfig;

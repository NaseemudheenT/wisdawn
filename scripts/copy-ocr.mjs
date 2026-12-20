// Copies the on-device handwriting reader (Tesseract) and its English data into public/ocr, so photos of
// handwriting are read on the learner's own device and nothing is fetched from another site. Runs before builds.
import { cpSync, mkdirSync, existsSync } from "node:fs";

const out = "public/ocr";
mkdirSync(`${out}/eng`, { recursive: true });
const files = [
  ["node_modules/tesseract.js/dist/worker.min.js", `${out}/worker.min.js`],
  ["node_modules/tesseract.js-core/tesseract-core-simd-lstm.wasm.js", `${out}/tesseract-core-simd-lstm.wasm.js`],
  ["node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js", `${out}/tesseract-core-lstm.wasm.js`],
  ["node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz", `${out}/eng/eng.traineddata.gz`],
];
for (const [from, to] of files) {
  if (!existsSync(from)) throw new Error(`Missing ${from}: run npm install`);
  cpSync(from, to);
}
console.log(`Handwriting reader copied to ${out}`);

import { keys, models } from "../config";
import { openAICompatible, simpleCheck } from "./openai-compatible";

/** Groq's official Chat Completions API (OpenAI-compatible). Off until GROQ_API_KEY is set. */
const BASE = "https://api.groq.com/openai/v1";

export const groq = openAICompatible({
  id: "groq",
  label: "Groq",
  base: BASE,
  key: keys.groq,
  model: models.groq,
  usesDataForTraining: () => false,
  check: (signal) => simpleCheck("groq", `${BASE}/models/${encodeURIComponent(models.groq())}`, { authorization: `Bearer ${keys.groq()}` }, signal, "Key accepted; model available"),
});

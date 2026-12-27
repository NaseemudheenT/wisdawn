import { keys, models } from "../config";
import { openAICompatible, simpleCheck } from "./openai-compatible";

/**
 * OpenRouter's official Chat Completions API. The default model is the Free Models Router (openrouter/free), which
 * costs nothing per token; any other model must be chosen on purpose with OPENROUTER_MODEL. Free models may log
 * prompts or use them for training, so personal context is left out for them.
 */
const BASE = "https://openrouter.ai/api/v1";
const isFree = () => {
  const m = models.openrouter();
  return m === "openrouter/free" || m.endsWith(":free");
};

export const openrouter = openAICompatible({
  id: "openrouter",
  label: "OpenRouter",
  base: BASE,
  key: keys.openrouter,
  model: models.openrouter,
  headers: () => ({ "HTTP-Referer": "https://wisdawn-mu.vercel.app", "X-Title": "Wisdawn" }),
  usesDataForTraining: isFree,
  // Checks the key itself (no tokens). The model is confirmed by the first real answer or the owner's test.
  check: (signal) => simpleCheck("openrouter", `${BASE}/key`, { authorization: `Bearer ${keys.openrouter()}` }, signal, "Key accepted"),
});

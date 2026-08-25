import "server-only";

export const ACTION_GENERATION_MODES = ["precomputed_demo", "openai"] as const;
export type ActionGenerationMode = (typeof ACTION_GENERATION_MODES)[number];

export const DEFAULT_ACTION_GENERATION_MODE: ActionGenerationMode = "precomputed_demo";

export function resolveActionGenerationMode(
  configuredValue: string | undefined = process.env.ACTION_GENERATION_MODE,
): ActionGenerationMode {
  return configuredValue === "openai" || configuredValue === "precomputed_demo"
    ? configuredValue
    : DEFAULT_ACTION_GENERATION_MODE;
}

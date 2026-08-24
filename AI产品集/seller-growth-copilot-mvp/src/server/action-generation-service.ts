import "server-only";

import type { CustomerId, ProductId } from "@/domain/contracts";
import { resolveActionGenerationMode } from "@/server/action-generation-mode";
import { generatePrecomputedDemoAction } from "@/server/precomputed-demo-generation";
import { buildTrustedActionContext } from "@/server/trusted-action-context";

type OpenAIGenerationModule = typeof import("@/server/action-generation");

export interface ConfiguredGenerationOptions {
  configuredMode?: string;
  now?: () => Date;
  loadOpenAIGeneration?: () => Promise<OpenAIGenerationModule>;
}

export async function generateActionForConfiguredMode(
  customerId: CustomerId,
  selectedProductId: ProductId,
  options: ConfiguredGenerationOptions = {},
) {
  const mode = resolveActionGenerationMode(options.configuredMode);
  if (mode === "precomputed_demo") {
    const context = buildTrustedActionContext(customerId, selectedProductId);
    return generatePrecomputedDemoAction(context, options.now);
  }

  const loadOpenAIGeneration = options.loadOpenAIGeneration
    ?? (() => import("@/server/action-generation"));
  const { generateActionWithOpenAI } = await loadOpenAIGeneration();
  return generateActionWithOpenAI(customerId, selectedProductId, { now: options.now });
}

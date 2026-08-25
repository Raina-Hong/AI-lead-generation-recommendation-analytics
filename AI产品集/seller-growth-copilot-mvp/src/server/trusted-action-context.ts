import "server-only";

import { buildTrustedActionContextFromData } from "@/domain/action-context";
import type { CustomerId, ProductId } from "@/domain/contracts";
import { allowedActionSets, evidence, intentResults, leadTasks, recommendationSets } from "@/data/mock-data";

export function buildTrustedActionContext(customerId: CustomerId, selectedProductId: ProductId) {
  return buildTrustedActionContextFromData({
    customerId,
    selectedProductId,
    leads: leadTasks,
    intents: intentResults,
    recommendationSets,
    evidence,
    allowedActionSets,
  });
}

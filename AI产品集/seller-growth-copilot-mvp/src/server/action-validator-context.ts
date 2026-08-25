import "server-only";

import type { TrustedActionContext } from "@/domain/action-context";
import type { ActionValidatorContext } from "@/domain/action-validator";

export function trustedValidatorContext(
  context: TrustedActionContext,
  checkedAt?: string,
): ActionValidatorContext {
  return {
    customerId: context.customerId,
    selectedProductId: context.product.productId,
    recommendationSet: context.recommendationSet,
    evidence: context.evidence,
    cutoffTime: context.cutoffTime,
    allowedActionSet: context.allowedActionSet,
    primaryIntent: context.lead.primaryIntent,
    serviceRisk: context.lead.serviceRisk,
    checkedAt,
  };
}

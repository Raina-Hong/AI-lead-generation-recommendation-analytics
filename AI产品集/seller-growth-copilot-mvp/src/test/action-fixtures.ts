import { buildTrustedActionContextFromData, type TrustedActionContext } from "@/domain/action-context";
import { validateActionDraft, type ActionValidatorContext } from "@/domain/action-validator";
import type { ActionDraft, ActionDraftContent, ProductId } from "@/domain/contracts";
import { generateSyntheticActionDraft } from "@/domain/mock-action-generator";
import { allowedActionSets, evidence, intentResults, leadTasks, recommendationSets } from "@/data/mock-data";

export function trustedContextFor(productId: ProductId): TrustedActionContext {
  return buildTrustedActionContextFromData({
    customerId: "C-1048",
    selectedProductId: productId,
    leads: leadTasks,
    intents: intentResults,
    recommendationSets,
    evidence,
    allowedActionSets,
  });
}

export function validatorContextFor(context: TrustedActionContext): ActionValidatorContext {
  return {
    customerId: context.customerId,
    selectedProductId: context.product.productId,
    recommendationSet: context.recommendationSet,
    evidence: context.evidence,
    cutoffTime: context.cutoffTime,
    allowedActionSet: context.allowedActionSet,
    primaryIntent: context.lead.primaryIntent,
    serviceRisk: context.lead.serviceRisk,
    checkedAt: "2026-08-05T09:31:00+10:00",
  };
}

export function validDraftFor(context: TrustedActionContext) {
  return generateSyntheticActionDraft({
    context,
    scenario: "normal",
    validatorContext: validatorContextFor(context),
  });
}

export function withContent(draft: ActionDraft, changes: Partial<ActionDraftContent>) {
  const content = { ...draft.originalDraft, ...changes };
  return {
    ...draft,
    ...content,
    originalDraft: content,
    editedDraft: null,
  } satisfies ActionDraft;
}

export function revalidate(draft: ActionDraft, context: TrustedActionContext) {
  return validateActionDraft(draft, validatorContextFor(context));
}

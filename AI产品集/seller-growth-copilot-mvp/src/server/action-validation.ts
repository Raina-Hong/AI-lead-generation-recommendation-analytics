import "server-only";

import { createReadyActionDraft } from "@/domain/mock-action-generator";
import { validateActionDraft } from "@/domain/action-validator";
import type { ActionDraft, CustomerId, EvidenceId, ProductId } from "@/domain/contracts";
import type { z } from "zod";
import { submittedDraftSchema } from "@/domain/action-request-schema";
import { buildTrustedActionContext } from "@/server/trusted-action-context";
import { trustedValidatorContext } from "@/server/action-validator-context";

type SubmittedDraft = z.infer<typeof submittedDraftSchema>;

export function revalidateSubmittedDraft(
  customerId: CustomerId,
  selectedProductId: ProductId,
  submitted: SubmittedDraft,
  checkedAt = new Date().toISOString(),
) {
  const context = buildTrustedActionContext(customerId, selectedProductId);
  const ready = createReadyActionDraft(context, submitted.generatedAt);
  const draft: ActionDraft = {
    ...ready,
    draftId: submitted.draftId as ActionDraft["draftId"],
    customerId: submitted.customerId as CustomerId,
    selectedProductId: submitted.selectedProductId as ProductId | null,
    objective: submitted.objective,
    actionType: submitted.actionType,
    suggestedChannel: submitted.suggestedChannel,
    messageSubject: submitted.messageSubject,
    messageBody: submitted.messageBody,
    evidenceIds: submitted.evidenceIds as EvidenceId[],
    confidence: submitted.confidence,
    offerId: submitted.offerId,
    originalDraft: submitted.originalDraft,
    editedDraft: submitted.editedDraft,
    rationale: submitted.rationale.map((item) => ({ ...item, evidenceIds: item.evidenceIds as EvidenceId[] })),
    humanReviewRequired: submitted.humanReviewRequired as true,
    abstain: submitted.abstain,
    abstainReason: submitted.abstainReason ?? null,
    generatedAt: submitted.generatedAt,
    generatorVersion: submitted.generatorVersion,
    promptVersion: submitted.promptVersion,
    modelVersion: submitted.modelVersion,
    schemaVersion: submitted.schemaVersion,
    contextSnapshot: {
      ...submitted.contextSnapshot,
      customerId: submitted.contextSnapshot.customerId as CustomerId,
      selectedProductId: submitted.contextSnapshot.selectedProductId as ProductId,
      evidenceIds: submitted.contextSnapshot.evidenceIds as EvidenceId[],
    },
  };
  return validateActionDraft(draft, trustedValidatorContext(context, checkedAt));
}

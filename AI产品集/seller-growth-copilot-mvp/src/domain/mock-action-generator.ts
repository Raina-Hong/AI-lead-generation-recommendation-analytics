import { ACTION_DRAFT_SCHEMA_VERSION } from "@/domain/action-output-schema";
import type { TrustedActionContext } from "@/domain/action-context";
import { ACTION_VALIDATOR_VERSION, emptyValidationResult, validateActionDraft, type ActionValidatorContext } from "@/domain/action-validator";
import type { ActionDraft, ActionDraftContent, CustomerId } from "@/domain/contracts";

export const SYNTHETIC_ACTION_GENERATOR_VERSION = "synthetic_action_generator_v0.5.0";
export type SyntheticActionScenario = "normal" | "generated_validated" | "validation_failed" | "abstained" | "fallback";

const fixedGeneratedAt = "2026-08-05T09:30:00+10:00";

export function draftIdForCustomer(customerId: CustomerId) {
  return `DRAFT-${customerId.replace("-", "")}-001` as const;
}
function contextSnapshot(context: TrustedActionContext) {
  return {
    customerId: context.customerId,
    selectedProductId: context.product.productId,
    recommendationVersion: context.recommendationVersion,
    cutoffTime: context.cutoffTime,
    allowedActionSetVersion: context.allowedActionSet.version,
    evidenceIds: context.allowedEvidenceIds,
  } as const;
}

export function createReadyActionDraft(context: TrustedActionContext, generatedAt = fixedGeneratedAt): ActionDraft {
  const content: ActionDraftContent = {
    objective: "基于当前可信商品上下文生成一份待人工审核的行动草稿",
    actionType: null,
    suggestedChannel: null,
    messageSubject: "",
    messageBody: "",
  };

  return {
    draftId: draftIdForCustomer(context.customerId),
    customerId: context.customerId,
    selectedProductId: context.product.productId,
    status: "ready",
    ...content,
    evidenceIds: [],
    confidence: 0,
    riskFlags: ["not_generated"],
    offerId: null,
    allowedActions: context.allowedActionSet.actions,
    validationResult: emptyValidationResult(generatedAt),
    originalDraft: content,
    editedDraft: null,
    rationale: [],
    warnings: ["等待运行服务端 OpenAI 生成；Synthetic 仅用于显式 Demo/Test State。"],
    humanReviewRequired: true,
    abstain: false,
    abstainReason: null,
    generatedAt,
    generatorVersion: SYNTHETIC_ACTION_GENERATOR_VERSION,
    promptVersion: "not-generated",
    modelVersion: "not-called",
    schemaVersion: ACTION_DRAFT_SCHEMA_VERSION,
    contextSnapshot: contextSnapshot(context),
    generationMetadata: {
      source: "synthetic_mock",
      model: "not-called",
      promptVersion: "not-generated",
      validatorVersion: ACTION_VALIDATOR_VERSION,
      schemaVersion: ACTION_DRAFT_SCHEMA_VERSION,
      latencyMs: null,
      tokenUsage: null,
      generatedAt,
      realModelCall: false,
      errorType: null,
    },
    synthetic: true,
    offline: true,
    gptCalled: false,
  };
}

function buildSyntheticContent(context: TrustedActionContext): ActionDraftContent {
  const directInterest = context.directCustomerEvidence.length > 0
    ? "您此前关注过"
    : "这里有一款可供您参考的";
  return {
    objective: `安全介绍 ${context.product.name}，并由人工继续回答商品问题`,
    actionType: "highlight_product_fit",
    suggestedChannel: "in_app_draft",
    messageSubject: `${context.product.name}（${context.product.productId}）商品信息`,
    messageBody: `您好，${directInterest}${context.product.name}（${context.product.productId}）。当前数据快照展示价格为 ¥${context.product.displayPrice}，类别为${context.product.category}；展示价格可能随页面更新。如需了解更多，可由人工继续为您确认商品信息。`,
  };
}

export function generateSyntheticActionDraft({
  context,
  scenario,
  validatorContext,
}: {
  context: TrustedActionContext;
  scenario: SyntheticActionScenario;
  validatorContext: ActionValidatorContext;
}): ActionDraft {
  const normalContent = buildSyntheticContent(context);
  const abstained = scenario === "abstained" || scenario === "fallback";
  const content: ActionDraftContent = scenario === "validation_failed"
    ? {
        ...normalContent,
        messageSubject: `${context.product.name} 限 时 优 惠`,
        messageBody: `${context.product.name}（${context.product.productId}）现货充足，今天下单保证明天送达，并保证满意。`,
      }
    : abstained
      ? {
          objective: scenario === "fallback" ? "保留可信上下文并转由人工处理" : "证据不足时避免生成转化行动",
          actionType: "defer_and_monitor",
          suggestedChannel: null,
          messageSubject: "",
          messageBody: "",
        }
      : normalContent;

  const directRationale = context.directCustomerEvidence.slice(0, 1).map((item) => ({
    claim: `客户对 ${context.product.name}（${context.product.productId}）存在截止时间前的直接行为证据。`,
    evidenceIds: [item.id],
  }));
  const qualityRationale = context.productQualityEvidence.slice(0, 1).map((item) => ({
    claim: `${context.product.name}（${context.product.productId}）有历史商品质量样本；该样本不是实时事实。`,
    evidenceIds: [item.id],
  }));
  const fulfilmentRationale = context.fulfilmentEvidence.slice(0, 1).map((item) => ({
    claim: `${context.product.name}（${context.product.productId}）有历史履约样本；该样本不能转化为到货保证。`,
    evidenceIds: [item.id],
  }));
  const rationale = abstained ? [] : [...directRationale, ...qualityRationale, ...fulfilmentRationale];
  const evidenceIds = [...new Set(rationale.flatMap((item) => item.evidenceIds))];

  const draft: ActionDraft = {
    draftId: draftIdForCustomer(context.customerId),
    customerId: context.customerId,
    selectedProductId: context.product.productId,
    status:
      scenario === "validation_failed"
        ? "validation_failed"
        : scenario === "abstained"
          ? "abstained"
          : scenario === "fallback"
            ? "fallback"
            : scenario === "generated_validated"
              ? "generated_validated"
              : "needs_review",
    ...content,
    evidenceIds,
    confidence: abstained ? 0.34 : 0.82,
    riskFlags: abstained
      ? [scenario === "fallback" ? "generator_exception" : "insufficient_evidence", "manual_handling_required"]
      : ["snapshot_price_only", "manual_review_required"],
    offerId: null,
    allowedActions: context.allowedActionSet.actions,
    validationResult: emptyValidationResult(fixedGeneratedAt),
    originalDraft: content,
    editedDraft: null,
    rationale,
    warnings: abstained
      ? [scenario === "fallback" ? "Synthetic Test 生成异常，已进入安全回退；没有客户文案。" : "证据不足，系统拒绝生成转化文案。"]
      : context.claimPolicy.prohibitedPromises,
    humanReviewRequired: true,
    abstain: abstained,
    abstainReason: abstained
      ? scenario === "fallback"
        ? "Synthetic Test 生成器异常，已降级为人工处理。"
        : "证据不足或场景不适合生成转化行动。"
      : null,
    generatedAt: fixedGeneratedAt,
    generatorVersion: SYNTHETIC_ACTION_GENERATOR_VERSION,
    promptVersion: "offline_fixture_action_v2",
    modelVersion: "not-called",
    schemaVersion: ACTION_DRAFT_SCHEMA_VERSION,
    contextSnapshot: contextSnapshot(context),
    generationMetadata: {
      source: scenario === "fallback" ? "fallback" : "synthetic_mock",
      model: "not-called",
      promptVersion: "offline_fixture_action_v2",
      validatorVersion: ACTION_VALIDATOR_VERSION,
      schemaVersion: ACTION_DRAFT_SCHEMA_VERSION,
      latencyMs: 0,
      tokenUsage: null,
      generatedAt: fixedGeneratedAt,
      realModelCall: false,
      errorType: scenario === "fallback" ? "synthetic_test_exception" : null,
    },
    synthetic: true,
    offline: true,
    gptCalled: false,
  };

  return { ...draft, validationResult: validateActionDraft(draft, { ...validatorContext, checkedAt: fixedGeneratedAt }) };
}

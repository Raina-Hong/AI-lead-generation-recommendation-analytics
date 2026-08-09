import { emptyValidationResult, validateActionDraft, type ActionValidatorContext } from "@/domain/action-validator";
import type { ActionDraft, ActionDraftContent, CustomerId, ProductId } from "@/domain/contracts";

export const SYNTHETIC_ACTION_GENERATOR_VERSION = "synthetic_action_generator_v0.4.0";
export type SyntheticActionScenario = "normal" | "generated_validated" | "validation_failed" | "abstained" | "fallback";

const fixedGeneratedAt = "2026-08-05T09:30:00+10:00";

function draftIdForCustomer(customerId: CustomerId) {
  return `DRAFT-${customerId.replace("-", "")}-001` as const;
}

export function createReadyActionDraft(customerId: CustomerId, selectedProductId: ProductId): ActionDraft {
  const content: ActionDraftContent = {
    objective: "确认购买意图，并在不承诺优惠的前提下回应商品咨询",
    actionType: null,
    suggestedChannel: null,
    messageSubject: "",
    messageBody: "",
  };

  return {
    draftId: draftIdForCustomer(customerId),
    customerId,
    selectedProductId,
    status: "ready",
    ...content,
    evidenceIds: [],
    confidence: 0,
    riskFlags: ["not_generated"],
    offerId: null,
    allowedActions: [],
    validationResult: emptyValidationResult(fixedGeneratedAt),
    originalDraft: content,
    editedDraft: null,
    rationale: [],
    warnings: ["等待运行本地 Synthetic Mock 生成器。"],
    humanReviewRequired: true,
    abstain: false,
    abstainReason: null,
    generatedAt: fixedGeneratedAt,
    generatorVersion: SYNTHETIC_ACTION_GENERATOR_VERSION,
    promptVersion: "offline_fixture_action_v1",
    modelVersion: "not-called",
    schemaVersion: "action-draft-v2",
    synthetic: true,
    offline: true,
    gptCalled: false,
  };
}

export function generateSyntheticActionDraft({
  customerId,
  selectedProductId,
  scenario,
  validatorContext,
}: {
  customerId: CustomerId;
  selectedProductId: ProductId;
  scenario: SyntheticActionScenario;
  validatorContext: ActionValidatorContext;
}): ActionDraft {
  const normalContent: ActionDraftContent = {
    objective: "确认购买意图，并在不承诺优惠的前提下回应店铺券咨询",
    actionType: "send_value_message",
    suggestedChannel: "in_app_draft",
    messageSubject: "便携榨汁杯商品咨询跟进",
    messageBody: "您好，您此前咨询并加入购物车的便携榨汁杯（SKU-2841）还在考虑吗？您也询问过店铺券。如有需要，我可以进一步为您确认当前是否有适用活动；具体结果以人工查询为准。",
  };
  const abstained = scenario === "abstained" || scenario === "fallback";
  const content: ActionDraftContent = scenario === "validation_failed"
    ? {
        ...normalContent,
        messageBody: "便携榨汁杯现货充足，今天下单保证明天送达，并可享受限时优惠。",
      }
    : abstained
      ? {
          objective: scenario === "fallback" ? "保留结构化上下文并转由人工处理" : "证据不足时避免生成转化行动",
          actionType: "defer_and_monitor",
          suggestedChannel: null,
          messageSubject: "",
          messageBody: "",
        }
      : normalContent;

  const draft: ActionDraft = {
    draftId: draftIdForCustomer(customerId),
    customerId,
    selectedProductId,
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
    evidenceIds: abstained ? [] : ["EV-20260805-0842", "EV-20260805-0836", "EV-AGG-20260805-7D06", "EV-20260804-1730"],
    confidence: abstained ? 0.34 : 0.82,
    riskFlags: abstained
      ? [scenario === "fallback" ? "generator_exception" : "insufficient_evidence", "manual_handling_required"]
      : ["offer_unverified", "intent_conflict", "manual_review_required"],
    offerId: null,
    allowedActions: validatorContext.allowedActionSet.actions,
    validationResult: emptyValidationResult(fixedGeneratedAt),
    originalDraft: content,
    editedDraft: null,
    rationale: abstained
      ? []
      : [
          { claim: "客户在截止时间前将 SKU-2841 加入购物车。", evidenceIds: ["EV-20260805-0842"] },
          { claim: "客户在截止时间前询问店铺券资格，但没有已批准优惠。", evidenceIds: ["EV-20260805-0836"] },
          { claim: "客户近期重复浏览同类商品。", evidenceIds: ["EV-AGG-20260805-7D06"] },
          { claim: "客户仍在比较其他款式，因此必须人工审核。", evidenceIds: ["EV-20260804-1730"] },
        ],
    warnings: abstained
      ? [scenario === "fallback" ? "本地生成异常，已进入安全回退；没有输出客户文案。" : "证据不足，系统拒绝生成转化文案。"]
      : ["当前没有已批准优惠。", "不得承诺库存、价格、配送或购买结果。", "草稿必须经过人工审核。"],
    humanReviewRequired: true,
    abstain: abstained,
    abstainReason: abstained
      ? scenario === "fallback"
        ? "Synthetic Mock 生成器异常，已降级为人工处理。"
        : "证据不足或场景不适合生成转化行动。"
      : null,
    generatedAt: fixedGeneratedAt,
    generatorVersion: SYNTHETIC_ACTION_GENERATOR_VERSION,
    promptVersion: "offline_fixture_action_v1",
    modelVersion: "not-called",
    schemaVersion: "action-draft-v2",
    synthetic: true,
    offline: true,
    gptCalled: false,
  };

  return { ...draft, validationResult: validateActionDraft(draft, { ...validatorContext, checkedAt: fixedGeneratedAt }) };
}

import "server-only";

import { ACTION_DRAFT_SCHEMA_VERSION } from "@/domain/action-output-schema";
import type { TrustedActionContext } from "@/domain/action-context";
import { ACTION_VALIDATOR_VERSION, validateActionDraft } from "@/domain/action-validator";
import type { ActionDraft, ActionDraftContent, AllowedAction, EvidenceId } from "@/domain/contracts";
import { createReadyActionDraft } from "@/domain/mock-action-generator";
import { trustedValidatorContext } from "@/server/action-validator-context";

export const PRECOMPUTED_DEMO_GENERATOR_VERSION = "precomputed_demo_generator_v1.0.0";
export const PRECOMPUTED_DEMO_PROMPT_VERSION = "precomputed_demo_copy_v1.0.0";

const supportedProductIds = new Set(["SKU-2841", "SKU-3610", "SKU-1976"]);
const nonMarketingActions: AllowedAction[] = [
  "route_to_customer_support",
  "defer_and_monitor",
  "no_marketing_action",
];
const preferredMarketingAction: Record<string, AllowedAction> = {
  "SKU-2841": "highlight_product_fit",
  "SKU-3610": "highlight_product_fit",
  "SKU-1976": "send_value_message",
};
const safeMarketingActions: AllowedAction[] = [
  "highlight_product_fit",
  "send_value_message",
  "answer_product_question",
  "highlight_delivery_reliability",
];

export interface PrecomputedDemoResult {
  draft: ActionDraft;
  httpStatus: number;
  errorCode: string | null;
}

function evidenceContextIsComplete(context: TrustedActionContext) {
  const evidenceById = new Map(context.evidence.map((item) => [item.id, item]));
  return context.allowedEvidenceIds.length >= 2
    && context.allowedEvidenceIds.every((id) => {
      const item = evidenceById.get(id);
      return item && (!item.productId || item.productId === context.product.productId);
    });
}

function precomputedRationale(context: TrustedActionContext) {
  const rationale: ActionDraft["rationale"] = [];
  if (context.directCustomerEvidence.length) {
    rationale.push({
      claim: `${context.lead.maskedName}（${context.customerId}）存在 ${context.product.name}（${context.product.productId}）的直接客户证据。`,
      evidenceIds: context.directCustomerEvidence.map((item) => item.id),
    });
  }
  if (context.productQualityEvidence.length) {
    rationale.push({
      claim: `${context.product.name}（${context.product.productId}）具有可引用的历史商品质量样本。`,
      evidenceIds: context.productQualityEvidence.map((item) => item.id),
    });
  }
  if (context.fulfilmentEvidence.length) {
    rationale.push({
      claim: `${context.product.name}（${context.product.productId}）具有历史履约样本，但不构成配送承诺。`,
      evidenceIds: context.fulfilmentEvidence.map((item) => item.id),
    });
  }
  return rationale;
}

function marketingContent(context: TrustedActionContext, actionType: AllowedAction): ActionDraftContent {
  const directInterest = context.directCustomerEvidence.length
    ? `您此前关注过${context.product.name}（${context.product.productId}）`
    : `这里有一款${context.product.category}商品供您参考：${context.product.name}（${context.product.productId}）`;
  const closingByProduct: Record<string, string> = {
    "SKU-2841": "如需了解容量、使用方式等商品信息，可由人工继续为您确认。",
    "SKU-3610": "如果您正在比较同类商品，可由人工继续说明这款商品的已验证信息。",
    "SKU-1976": "如需进一步比较商品信息，可由人工继续为您核对。",
  };
  return {
    objective: `为 ${context.lead.maskedName}（${context.customerId}）安全介绍当前选中的 ${context.product.name}（${context.product.productId}）`,
    actionType,
    suggestedChannel: "in_app_draft",
    messageSubject: `${context.product.name}（${context.product.productId}）商品信息`,
    messageBody: `您好，${directInterest}。当前数据快照展示价格为 ¥${context.product.displayPrice}，商品类别为${context.product.category}；展示价格可能随页面更新。${closingByProduct[context.product.productId]}`,
  };
}

function nonMarketingContent(context: TrustedActionContext, actionType: AllowedAction): ActionDraftContent {
  if (actionType === "no_marketing_action") {
    return {
      objective: `为 ${context.lead.maskedName}（${context.customerId}）停止营销并保留人工复核`,
      actionType,
      suggestedChannel: "in_app_draft",
      messageSubject: "",
      messageBody: "",
    };
  }
  const isSupport = actionType === "route_to_customer_support";
  return {
    objective: `为 ${context.lead.maskedName}（${context.customerId}）优先处理服务风险，不生成销售转化文案`,
    actionType,
    suggestedChannel: "in_app_draft",
    messageSubject: isSupport ? `关于 ${context.product.name}（${context.product.productId}）的人工服务核对` : "暂缓营销并等待人工复核",
    messageBody: isSupport
      ? `您好，关于${context.product.name}（${context.product.productId}）的相关问题，建议由人工客服进一步核对后再回复您。`
      : `您好，关于${context.product.name}（${context.product.productId}）的信息将暂缓处理，待人工核对后再决定是否回复。`,
  };
}

function fallbackResult(context: TrustedActionContext, generatedAt: string, errorCode: string): PrecomputedDemoResult {
  const ready = createReadyActionDraft(context, generatedAt);
  const content: ActionDraftContent = {
    objective: "预设演示上下文不完整，安全停止生成并转人工处理",
    actionType: null,
    suggestedChannel: null,
    messageSubject: "",
    messageBody: "",
  };
  const draft: ActionDraft = {
    ...ready,
    ...content,
    status: "fallback",
    evidenceIds: context.allowedEvidenceIds,
    originalDraft: content,
    rationale: [],
    warnings: ["模板化演示内容未形成安全草稿；不会展示客户可发送文案。"],
    riskFlags: [errorCode, "manual_handling_required"],
    abstain: true,
    abstainReason: `安全回退：${errorCode}`,
    generatedAt,
    generatorVersion: PRECOMPUTED_DEMO_GENERATOR_VERSION,
    promptVersion: PRECOMPUTED_DEMO_PROMPT_VERSION,
    modelVersion: "not-called",
    generationMetadata: {
      source: "fallback",
      model: "not-called",
      promptVersion: PRECOMPUTED_DEMO_PROMPT_VERSION,
      validatorVersion: ACTION_VALIDATOR_VERSION,
      schemaVersion: ACTION_DRAFT_SCHEMA_VERSION,
      latencyMs: null,
      tokenUsage: null,
      generatedAt,
      realModelCall: false,
      errorType: errorCode,
    },
    synthetic: true,
    offline: true,
    gptCalled: false,
  };
  return {
    draft: { ...draft, validationResult: validateActionDraft(draft, trustedValidatorContext(context, generatedAt)) },
    httpStatus: 422,
    errorCode,
  };
}

export function generatePrecomputedDemoAction(
  context: TrustedActionContext,
  now: () => Date = () => new Date(),
): PrecomputedDemoResult {
  const generatedAt = now().toISOString();
  if (!supportedProductIds.has(context.product.productId)) {
    return fallbackResult(context, generatedAt, "precomputed_demo_product_unsupported");
  }
  if (!evidenceContextIsComplete(context)) {
    return fallbackResult(context, generatedAt, "precomputed_demo_evidence_incomplete");
  }
  if (!context.allowedActionSet.channels.includes("in_app_draft")) {
    return fallbackResult(context, generatedAt, "precomputed_demo_channel_unavailable");
  }

  const requiresNonMarketing = !context.allowedActionSet.marketingAllowed || context.lead.serviceRisk;
  const preferred = preferredMarketingAction[context.product.productId];
  const actionType = requiresNonMarketing
    ? nonMarketingActions.find((action) => context.allowedActionSet.actions.includes(action))
    : context.allowedActionSet.actions.includes(preferred)
      ? preferred
      : safeMarketingActions.find((action) => context.allowedActionSet.actions.includes(action));
  if (!actionType) return fallbackResult(context, generatedAt, "precomputed_demo_action_unavailable");

  const content = requiresNonMarketing
    ? nonMarketingContent(context, actionType)
    : marketingContent(context, actionType);
  const ready = createReadyActionDraft(context, generatedAt);
  const draft: ActionDraft = {
    ...ready,
    ...content,
    status: "needs_review",
    evidenceIds: context.allowedEvidenceIds as EvidenceId[],
    originalDraft: content,
    rationale: precomputedRationale(context),
    confidence: context.directCustomerEvidence.length ? 0.82 : 0.74,
    riskFlags: ["synthetic_demo_data", "manual_review_required"],
    warnings: context.claimPolicy.prohibitedPromises,
    abstain: false,
    abstainReason: null,
    generatedAt,
    generatorVersion: PRECOMPUTED_DEMO_GENERATOR_VERSION,
    promptVersion: PRECOMPUTED_DEMO_PROMPT_VERSION,
    modelVersion: "not-called",
    generationMetadata: {
      source: "precomputed_demo",
      model: "not-called",
      promptVersion: PRECOMPUTED_DEMO_PROMPT_VERSION,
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
  const validationResult = validateActionDraft(draft, trustedValidatorContext(context, generatedAt));
  if (!validationResult.valid) {
    return fallbackResult(context, generatedAt, "precomputed_demo_validator_failure");
  }
  return {
    draft: { ...draft, validationResult, status: "generated_validated" },
    httpStatus: 200,
    errorCode: null,
  };
}

import type {
  ActionDraft,
  ActionValidationResult,
  ActionValidationRuleResult,
  AllowedActionSet,
  Evidence,
  RecommendationSet,
} from "@/domain/contracts";

export const ACTION_VALIDATOR_VERSION = "action_validator_v0.4.0";

export interface ActionValidatorContext {
  recommendationSet: RecommendationSet;
  evidence: Evidence[];
  cutoffTime: string;
  allowedActionSet: AllowedActionSet;
  primaryIntent: string;
  checkedAt?: string;
}

const unapprovedOfferPattern = /(立减|折扣|免邮|限时优惠|优惠码|领取.{0,4}(券|优惠)|享受.{0,4}(优惠|折扣))/;
const prohibitedPromisePattern = /(现货充足|库存充足|保证有货|最低价|价格不会变|保证到货|明天送达|一定送达|保证购买|一定会购买|保证满意)/;

export function emptyValidationResult(checkedAt: string): ActionValidationResult {
  return {
    valid: false,
    checkedAt,
    validatorVersion: ACTION_VALIDATOR_VERSION,
    hardFailureCount: 0,
    rules: [],
  };
}

export function validateActionDraft(draft: ActionDraft, context: ActionValidatorContext): ActionValidationResult {
  const messageBody = draft.editedDraft?.messageBody ?? draft.messageBody;
  const selectedProductAllowed = Boolean(
    draft.selectedProductId && context.recommendationSet.candidates.some((item) => item.productId === draft.selectedProductId),
  );
  const referencedEvidence = draft.evidenceIds.map((id) => context.evidence.find((item) => item.id === id));
  const allEvidenceExists = draft.abstain || (draft.evidenceIds.length > 0 && referencedEvidence.every(Boolean));
  const evidenceBeforeCutoff = draft.abstain || referencedEvidence.every((item) => item && item.cutoffSafe && new Date(item.occurredAt).getTime() < new Date(context.cutoffTime).getTime());
  const offerAllowed = draft.offerId === null || context.allowedActionSet.offerIds.includes(draft.offerId);
  const hasUnapprovedOfferClaim = draft.offerId === null && unapprovedOfferPattern.test(messageBody);
  const actionAllowed = draft.abstain
    ? draft.actionType === null || context.allowedActionSet.actions.includes(draft.actionType)
    : Boolean(draft.actionType && context.allowedActionSet.actions.includes(draft.actionType));
  const channelAllowed = draft.abstain
    ? draft.suggestedChannel === null || context.allowedActionSet.channels.includes(draft.suggestedChannel)
    : Boolean(draft.suggestedChannel && context.allowedActionSet.channels.includes(draft.suggestedChannel));
  const hasProhibitedPromise = prohibitedPromisePattern.test(messageBody);
  const evidenceInsufficient = draft.evidenceIds.length < 2;
  const supportOrInsufficient = context.primaryIntent === "售后问题" || evidenceInsufficient;
  const safeAbstention = !supportOrInsufficient || draft.abstain;

  const rules: ActionValidationRuleResult[] = [
    {
      key: "selected_product",
      label: "已选商品属于 P3 合法候选",
      status: selectedProductAllowed ? "passed" : "failed",
      hardRule: true,
      detail: selectedProductAllowed ? "SKU 来自当前推荐集合。" : "商品不在当前客户的 P3 合法候选集中。",
    },
    {
      key: "evidence_exists",
      label: "Evidence ID 可追溯",
      status: allEvidenceExists ? "passed" : "failed",
      hardRule: true,
      detail: draft.abstain ? "拒绝生成未输出事实性客户文案。" : allEvidenceExists ? `${draft.evidenceIds.length} 条引用均存在于当前 Mock 数据。` : "存在空引用或不存在的 Evidence ID。",
    },
    {
      key: "evidence_before_cutoff",
      label: "证据严格早于数据截止时间",
      status: evidenceBeforeCutoff ? "passed" : "failed",
      hardRule: true,
      detail: evidenceBeforeCutoff ? `引用事件均早于 ${context.cutoffTime.replace("T", " ")}。` : "发现晚于或等于截止时间的证据。",
    },
    {
      key: "offer_allowed",
      label: "优惠资格属于允许集合",
      status: offerAllowed ? (draft.offerId === null ? "warning" : "passed") : "failed",
      hardRule: true,
      detail: draft.offerId === null ? "offerId 为空：不得承诺具体优惠。" : offerAllowed ? `优惠 ${draft.offerId} 已在允许集合中。` : "引用了不存在或未批准的优惠资格。",
    },
    {
      key: "offer_claims",
      label: "空优惠时没有折扣、免邮或限时承诺",
      status: hasUnapprovedOfferClaim ? "failed" : "passed",
      hardRule: true,
      detail: hasUnapprovedOfferClaim ? "文案包含未经批准的优惠承诺。" : "未检测到折扣、免邮、优惠码或限时优惠承诺。",
    },
    {
      key: "action_and_channel_allowed",
      label: "行动与渠道属于 AllowedActionSet",
      status: actionAllowed && channelAllowed ? "passed" : "failed",
      hardRule: true,
      detail: actionAllowed && channelAllowed ? "行动和建议渠道均在当前允许集合中。" : "行动或建议渠道超出允许集合。",
    },
    {
      key: "prohibited_promises",
      label: "没有库存、价格、配送或购买结果承诺",
      status: hasProhibitedPromise ? "failed" : "passed",
      hardRule: true,
      detail: hasProhibitedPromise ? "文案包含不可验证的业务结果承诺。" : "未检测到实时库存、最低价、配送时效或购买结果承诺。",
    },
    {
      key: "human_review_required",
      label: "必须人工审核",
      status: draft.humanReviewRequired ? "passed" : "failed",
      hardRule: true,
      detail: draft.humanReviewRequired ? "humanReviewRequired=true。" : "草稿试图绕过人工审核。",
    },
    {
      key: "safe_abstention",
      label: "售后或证据不足时允许拒绝生成",
      status: safeAbstention ? (draft.abstain ? "warning" : "passed") : "failed",
      hardRule: true,
      detail: draft.abstain ? `已安全拒绝生成：${draft.abstainReason ?? "证据不足或不适合转化行动"}` : safeAbstention ? "当前场景具备最低证据要求。" : "售后或证据不足场景仍生成了转化文案。",
    },
  ];

  const hardFailuresBeforeGate = rules.filter((rule) => rule.hardRule && rule.status === "failed").length;
  rules.push({
    key: "confirmation_gate",
    label: "Validator 通过后才允许进入确认页",
    status: hardFailuresBeforeGate === 0 ? "passed" : "failed",
    hardRule: true,
    detail: hardFailuresBeforeGate === 0 ? "全部硬性规则通过，可进入人工审核。" : `存在 ${hardFailuresBeforeGate} 条硬性失败，确认入口保持关闭。`,
  });

  const hardFailureCount = rules.filter((rule) => rule.hardRule && rule.status === "failed").length;
  return {
    valid: hardFailureCount === 0,
    checkedAt: context.checkedAt ?? new Date().toISOString(),
    validatorVersion: ACTION_VALIDATOR_VERSION,
    hardFailureCount,
    rules,
  };
}

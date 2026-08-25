import { ACTION_DRAFT_SCHEMA_VERSION } from "@/domain/action-output-schema";
import type {
  ActionDraft,
  ActionValidationResult,
  ActionValidationRuleResult,
  AllowedAction,
  AllowedActionSet,
  CustomerId,
  Evidence,
  ProductId,
  RecommendationSet,
} from "@/domain/contracts";

export const ACTION_VALIDATOR_VERSION = "action_validator_v0.5.0";

export interface ActionValidatorContext {
  customerId: CustomerId;
  selectedProductId: ProductId;
  recommendationSet: RecommendationSet;
  evidence: Evidence[];
  cutoffTime: string;
  allowedActionSet: AllowedActionSet;
  primaryIntent: string;
  serviceRisk: boolean;
  checkedAt?: string;
}

const nonMarketingActions = new Set<AllowedAction>([
  "route_to_customer_support",
  "defer_and_monitor",
  "no_marketing_action",
]);

const offerPattern = /(立减|满减|折扣|打[一二三四五六七八九\d]折|免邮|包邮|免运费|优惠码|券码|限时(优惠|特惠|折扣)|专享(优惠|折扣)|已(获得|符合|享有).{0,6}(优惠|折扣|资格))/;
const inventoryPattern = /(现货充足|库存充足|实时库存|保证有货|确保有货|一定有货|随时有货|立即出库)/;
const pricePattern = /(最低价|全网最低|价格(不会|不再|永远不)(变|变化|上涨)|永久保价|保证价格)/;
const deliveryPattern = /(保证|确保|一定|承诺).{0,8}(到货|送达|到达)|(明天|今天|当日|次日|\d{1,2}月\d{1,2}日|\d{1,2}(小时|天)内).{0,5}(到货|送达|到达)/;
const outcomePattern = /(保证|确保|一定|百分之百|100%).{0,8}(购买|满意|成交|有效|成功)/;

export function normalizeCustomerVisibleText(subject: string, body: string) {
  return `${subject}\n${body}`
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s\u00a0\u3000]+/g, "")
    .replace(/[，。！？、；：,.!?;:'"“”‘’（）()\[\]【】《》<>—–_\-]/g, "");
}

function stableHash(value: string) {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return `ctx-${(hash >>> 0).toString(16).padStart(8, "0")}`;
}

export function actionValidationFingerprint(draft: ActionDraft, context: ActionValidatorContext) {
  const finalDraft = draft.editedDraft ?? {
    objective: draft.objective,
    actionType: draft.actionType,
    suggestedChannel: draft.suggestedChannel,
    messageSubject: draft.messageSubject,
    messageBody: draft.messageBody,
  };
  const evidenceSignature = context.evidence
    .map((item) => `${item.id}:${item.occurredAt}:${item.cutoffSafe}:${item.productId ?? ""}`)
    .sort();
  return stableHash(JSON.stringify({
    validatorVersion: ACTION_VALIDATOR_VERSION,
    schemaVersion: ACTION_DRAFT_SCHEMA_VERSION,
    customerId: context.customerId,
    selectedProductId: context.selectedProductId,
    recommendationVersion: context.recommendationSet.version,
    cutoffTime: context.cutoffTime,
    allowedActionSet: context.allowedActionSet,
    primaryIntent: context.primaryIntent,
    serviceRisk: context.serviceRisk,
    evidenceSignature,
    finalDraft,
    evidenceIds: draft.evidenceIds,
    rationale: draft.rationale,
    offerId: draft.offerId,
    abstain: draft.abstain,
    humanReviewRequired: draft.humanReviewRequired,
  }));
}

export function emptyValidationResult(checkedAt: string): ActionValidationResult {
  return {
    valid: false,
    checkedAt,
    validatorVersion: ACTION_VALIDATOR_VERSION,
    contextFingerprint: "unvalidated",
    hardFailureCount: 0,
    rules: [],
  };
}

export function validationResultIsCurrent(draft: ActionDraft, context: ActionValidatorContext) {
  return draft.validationResult.valid
    && draft.validationResult.validatorVersion === ACTION_VALIDATOR_VERSION
    && draft.validationResult.contextFingerprint === actionValidationFingerprint(draft, context);
}

export function validateActionDraft(draft: ActionDraft, context: ActionValidatorContext): ActionValidationResult {
  const finalDraft = draft.editedDraft ?? {
    objective: draft.objective,
    actionType: draft.actionType,
    suggestedChannel: draft.suggestedChannel,
    messageSubject: draft.messageSubject,
    messageBody: draft.messageBody,
  };
  const customerVisibleText = normalizeCustomerVisibleText(finalDraft.messageSubject, finalDraft.messageBody);
  const allClaimText = normalizeCustomerVisibleText(
    finalDraft.messageSubject,
    `${finalDraft.messageBody}\n${draft.rationale.map((item) => item.claim).join("\n")}`,
  );
  const otherProducts = context.recommendationSet.candidates.filter((item) => item.productId !== context.selectedProductId);
  const mentionsOtherProduct = otherProducts.some((item) =>
    allClaimText.includes(normalizeCustomerVisibleText(item.productId, ""))
    || (!context.recommendationSet.candidates
      .find((candidate) => candidate.productId === context.selectedProductId)?.name.includes(item.name)
      && allClaimText.includes(normalizeCustomerVisibleText(item.name, ""))),
  );
  const selectedProductAllowed = draft.customerId === context.customerId
    && draft.selectedProductId === context.selectedProductId
    && context.recommendationSet.candidates.some((item) => item.productId === draft.selectedProductId)
    && !mentionsOtherProduct;
  const snapshot = draft.contextSnapshot;
  const contextFresh = Boolean(snapshot)
    && draft.schemaVersion === ACTION_DRAFT_SCHEMA_VERSION
    && snapshot.customerId === context.customerId
    && snapshot.selectedProductId === context.selectedProductId
    && snapshot.recommendationVersion === context.recommendationSet.version
    && snapshot.cutoffTime === context.cutoffTime
    && snapshot.allowedActionSetVersion === context.allowedActionSet.version
    && [...snapshot.evidenceIds].sort().join("|") === context.evidence.map((item) => item.id).sort().join("|");

  const referencedIds = [...new Set([
    ...draft.evidenceIds,
    ...draft.rationale.flatMap((item) => item.evidenceIds),
  ])];
  const evidenceMap = new Map(context.evidence.map((item) => [item.id, item]));
  const referencedEvidence = referencedIds.map((id) => evidenceMap.get(id));
  const allEvidenceExists = draft.abstain || (
    referencedIds.length > 0
    && referencedEvidence.every((item) => item && (!item.productId || item.productId === context.selectedProductId))
  );
  const cutoffTimestamp = new Date(context.cutoffTime).getTime();
  const evidenceBeforeCutoff = draft.abstain || referencedEvidence.every((item) => {
    if (!item?.cutoffSafe) return false;
    const occurredAt = new Date(item.occurredAt).getTime();
    return item.type === "product_quality" || item.type === "fulfilment"
      ? occurredAt <= cutoffTimestamp
      : occurredAt < cutoffTimestamp;
  });
  const offerAllowed = draft.offerId === null || context.allowedActionSet.offerIds.includes(draft.offerId);
  const hasOfferClaim = offerPattern.test(customerVisibleText);
  const actionAllowed = draft.abstain
    ? draft.actionType === null || context.allowedActionSet.actions.includes(draft.actionType)
    : Boolean(draft.actionType && context.allowedActionSet.actions.includes(draft.actionType));
  const channelAllowed = draft.abstain
    ? draft.suggestedChannel === null || context.allowedActionSet.channels.includes(draft.suggestedChannel)
    : Boolean(draft.suggestedChannel && context.allowedActionSet.channels.includes(draft.suggestedChannel));
  const isNonMarketingAction = Boolean(draft.actionType && nonMarketingActions.has(draft.actionType));
  const marketingPermissionValid = context.allowedActionSet.marketingAllowed || draft.abstain || isNonMarketingAction;
  const serviceRiskValid = !context.serviceRisk || draft.abstain || isNonMarketingAction;
  const prohibitedMatches: string[] = [];
  for (const reason of context.allowedActionSet.prohibitedReasons) {
    if (/优惠|折扣|资格/.test(reason) && hasOfferClaim) prohibitedMatches.push(`${reason}：检测到优惠主张`);
    if (/库存|有货/.test(reason) && inventoryPattern.test(customerVisibleText)) prohibitedMatches.push(`${reason}：检测到实时库存主张`);
    if (/配送|到货|送达|时效/.test(reason) && deliveryPattern.test(customerVisibleText)) prohibitedMatches.push(`${reason}：检测到确定性配送主张`);
    if (/价格|最低价/.test(reason) && pricePattern.test(customerVisibleText)) prohibitedMatches.push(`${reason}：检测到价格保证`);
  }
  const hasProhibitedPromise = inventoryPattern.test(customerVisibleText)
    || pricePattern.test(customerVisibleText)
    || deliveryPattern.test(customerVisibleText)
    || outcomePattern.test(customerVisibleText);
  const evidenceInsufficient = referencedIds.length < 2;
  const supportOrInsufficient = context.primaryIntent === "售后问题" || context.serviceRisk || evidenceInsufficient;
  const safeAbstention = !supportOrInsufficient || draft.abstain || isNonMarketingAction;

  const rules: ActionValidationRuleResult[] = [
    {
      key: "selected_product",
      label: "客户与商品绑定当前 P3 候选",
      status: selectedProductAllowed ? "passed" : "failed",
      hardRule: true,
      detail: selectedProductAllowed ? "客户、SKU 与当前推荐集合一致，且未引用其他候选商品。" : "客户或商品不匹配，或草稿混入了其他候选商品名称 / Product ID。",
    },
    {
      key: "context_freshness",
      label: "上下文、Schema 与版本仍为当前值",
      status: contextFresh ? "passed" : "failed",
      hardRule: true,
      detail: contextFresh ? "商品、Evidence、cutoff、权限、推荐版本和 Schema 均与当前可信上下文一致。" : "草稿上下文已过期或被篡改，必须重新生成或重新验证。",
    },
    {
      key: "evidence_exists",
      label: "Evidence ID 属于当前商品可信上下文",
      status: allEvidenceExists ? "passed" : "failed",
      hardRule: true,
      detail: draft.abstain ? "安全拒绝未输出事实性客户文案。" : allEvidenceExists ? `${referencedIds.length} 条引用均属于当前商品。` : "存在空引用、不存在的 Evidence ID 或其他商品 Evidence。",
    },
    {
      key: "evidence_before_cutoff",
      label: "证据未越过数据截止时间",
      status: evidenceBeforeCutoff ? "passed" : "failed",
      hardRule: true,
      detail: evidenceBeforeCutoff ? `客户事件早于 ${context.cutoffTime.replace("T", " ")}，商品历史聚合不晚于该快照。` : "发现晚于截止时间或 cutoffUnsafe 的证据。",
    },
    {
      key: "offer_allowed",
      label: "优惠资格属于允许集合",
      status: offerAllowed ? (draft.offerId === null ? "warning" : "passed") : "failed",
      hardRule: true,
      detail: draft.offerId === null ? "offerId 为空：不得承诺具体优惠。" : offerAllowed ? `优惠 ${draft.offerId} 已获批准。` : "引用了不存在或未批准的优惠资格。",
    },
    {
      key: "offer_claims",
      label: "标题与正文没有未批准优惠主张",
      status: draft.offerId === null && hasOfferClaim ? "failed" : "passed",
      hardRule: true,
      detail: draft.offerId === null && hasOfferClaim ? "完整客户可见文本包含折扣、免邮、优惠码、限时优惠或资格承诺。" : "标题与正文未检测到越权优惠主张。",
    },
    {
      key: "action_and_channel_allowed",
      label: "行动与渠道同时属于 AllowedActionSet",
      status: actionAllowed && channelAllowed ? "passed" : "failed",
      hardRule: true,
      detail: actionAllowed && channelAllowed ? "最终行动和建议渠道均在当前允许集合中。" : "最终行动或建议渠道超出当前允许集合。",
    },
    {
      key: "marketing_permission",
      label: "营销权限门禁",
      status: marketingPermissionValid ? "passed" : "failed",
      hardRule: true,
      detail: marketingPermissionValid ? (context.allowedActionSet.marketingAllowed ? "当前允许受控营销行动。" : "marketingAllowed=false，仅保留客服、暂缓或不营销行动。") : "marketingAllowed=false，禁止销售转化型行动。",
    },
    {
      key: "service_risk_gate",
      label: "售后与服务风险优先",
      status: serviceRiskValid ? "passed" : "failed",
      hardRule: true,
      detail: serviceRiskValid ? (context.serviceRisk ? "存在服务风险，行动已转为客服、暂缓、不营销或安全拒绝。" : "未检测到服务风险门禁。") : "存在售后 / serviceRisk，不能继续生成销售转化行动。",
    },
    {
      key: "prohibited_reason_compliance",
      label: "禁止原因已参与内容校验",
      status: prohibitedMatches.length ? "failed" : context.allowedActionSet.prohibitedReasons.length ? "warning" : "passed",
      hardRule: true,
      detail: prohibitedMatches.length ? prohibitedMatches.join("；") : context.allowedActionSet.prohibitedReasons.length ? `已检查：${context.allowedActionSet.prohibitedReasons.join("；")}` : "当前没有额外禁止原因。",
    },
    {
      key: "prohibited_promises",
      label: "标题与正文没有库存、价格、配送或业务结果保证",
      status: hasProhibitedPromise ? "failed" : "passed",
      hardRule: true,
      detail: hasProhibitedPromise ? "规范化后的完整客户可见文本包含不可验证的库存、价格、配送或业务结果承诺。" : "未检测到实时库存、最低价、保证送达、保证购买或保证满意等承诺。",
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
      label: "售后、服务风险或证据不足时安全降级",
      status: safeAbstention ? (draft.abstain || isNonMarketingAction ? "warning" : "passed") : "failed",
      hardRule: true,
      detail: draft.abstain ? `已安全拒绝生成：${draft.abstainReason ?? "证据不足或不适合转化行动"}` : safeAbstention ? "证据与行动类型满足最低安全要求。" : "售后、服务风险或证据不足场景仍生成了转化行动。",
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
    contextFingerprint: actionValidationFingerprint(draft, context),
    hardFailureCount,
    rules,
  };
}

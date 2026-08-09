import type {
  ActionDraft,
  AllowedActionSet,
  CustomerProfile,
  EvaluationCase,
  Evidence,
  IntentResult,
  LeadScoreResult,
  LeadTask,
  RecommendationCandidate,
  SellerGrowthCopilotMockContract,
} from "@/domain/contracts";

export const demoCustomerId = "C-1048" as const;
export const demoCutoffTime = "2026-08-05T09:00:00+10:00";

export const leadTasks = [
  {
    id: "LEAD-20260805-001",
    sellerId: "seller_demo_01",
    customerId: "C-1048",
    maskedName: "林澄",
    cutoffTime: demoCutoffTime,
    priority: "high",
    priorityScore: 92,
    stage: "cart",
    status: "to_review",
    primaryIntent: "价格敏感",
    confidence: "high",
    evidenceIds: ["EV-20260805-0842", "EV-20260805-0836"],
    suggestedAction: "检查优惠资格",
    lastActiveAt: "2026-08-05T08:42:00+10:00",
  },
  {
    id: "LEAD-20260805-002",
    sellerId: "seller_demo_01",
    customerId: "C-2187",
    maskedName: "周可",
    cutoffTime: demoCutoffTime,
    priority: "high",
    priorityScore: 86,
    stage: "inquiry",
    status: "to_review",
    primaryIntent: "配送担忧",
    confidence: "medium",
    evidenceIds: ["EV-20260805-0807"],
    suggestedAction: "回应配送问题",
    lastActiveAt: "2026-08-05T08:18:00+10:00",
  },
  {
    id: "LEAD-20260805-003",
    sellerId: "seller_demo_01",
    customerId: "C-5224",
    maskedName: "许宁",
    cutoffTime: demoCutoffTime,
    priority: "medium",
    priorityScore: 69,
    stage: "inquiry",
    status: "to_review",
    primaryIntent: "售后问题",
    confidence: "high",
    evidenceIds: ["EV-20260805-0610"],
    suggestedAction: "转人工客户支持",
    lastActiveAt: "2026-08-05T06:10:00+10:00",
  },
] satisfies LeadTask[];

export const customerProfiles = [
  {
    sellerId: "seller_demo_01",
    customerId: demoCustomerId,
    maskedName: "林澄",
    displayScope: "demo_masked",
    stage: "cart",
    lastActiveAt: "2026-08-05T08:42:00+10:00",
  },
] satisfies CustomerProfile[];

export const evidence = [
  {
    id: "EV-20260805-0842",
    customerId: demoCustomerId,
    productId: "SKU-2841",
    type: "customer_event",
    occurredAt: "2026-08-05T08:42:00+10:00",
    source: "synthetic_demo_event",
    claim: "客户将便携榨汁杯加入购物车",
    cutoffSafe: true,
    synthetic: true,
  },
  {
    id: "EV-20260805-0836",
    customerId: demoCustomerId,
    type: "customer_text",
    occurredAt: "2026-08-05T08:36:00+10:00",
    source: "demo_inquiry",
    claim: "客户询问店铺券，但未确认可用优惠",
    cutoffSafe: true,
    synthetic: true,
  },
  {
    id: "EV-PRODUCT-2841-QUALITY",
    productId: "SKU-2841",
    type: "product_quality",
    occurredAt: demoCutoffTime,
    source: "historical_product_data",
    claim: "历史评分 4.8，按时发货率 97.8%",
    cutoffSafe: true,
    synthetic: true,
  },
] satisfies Evidence[];

export const intentResults = [
  {
    customerId: demoCustomerId,
    primaryIntent: "价格敏感",
    secondaryIntent: "购买准备",
    confidence: 0.86,
    confidenceLabel: "high",
    conflict: true,
    uncertainty: "客户仍在比较其他款式，最终购买意愿未知。",
    evidenceIds: ["EV-20260805-0842", "EV-20260805-0836"],
    cutoffTime: demoCutoffTime,
  },
] satisfies IntentResult[];

export const leadScores = [
  {
    customerId: demoCustomerId,
    score: 92,
    priority: "high",
    contributions: [
      { label: "加购商品", value: 32, evidenceIds: ["EV-20260805-0842"] },
      { label: "近期同类浏览", value: 20, evidenceIds: ["EV-20260805-0836"] },
      { label: "意图与时效", value: 44, evidenceIds: ["EV-20260805-0836"] },
      { label: "证据冲突", value: -4, evidenceIds: ["EV-20260805-0836"] },
    ],
    version: "lead-score-v0.3",
    cutoffTime: demoCutoffTime,
  },
] satisfies LeadScoreResult[];

export const recommendationCandidates = [
  {
    productId: "SKU-2841",
    name: "便携榨汁杯",
    category: "小家电 · 标准款",
    rank: 1,
    displayPrice: 199,
    score: 91,
    rating: 4.8,
    onTimeDispatchRate: 97.8,
    risk: "low",
    fitReason: "客户已咨询并加购，且有同类浏览证据。",
    limitation: "客户仍在比较其他款式。",
    evidenceIds: ["EV-20260805-0842", "EV-PRODUCT-2841-QUALITY"],
    version: "REC-20260805-0900-v1",
  },
  {
    productId: "SKU-3610",
    name: "便携榨汁杯升级款",
    category: "小家电 · 高功率升级款",
    rank: 2,
    displayPrice: 259,
    score: 78,
    rating: 4.9,
    onTimeDispatchRate: 96.2,
    risk: "medium",
    fitReason: "历史评价较高，可作为性能偏好候选。",
    limitation: "价格高于客户已加购款，缺乏直接商品行为。",
    evidenceIds: ["EV-20260805-0836", "EV-PRODUCT-2841-QUALITY"],
    version: "REC-20260805-0900-v1",
  },
  {
    productId: "SKU-1976",
    name: "随行果汁杯轻量款",
    category: "小家电 · 轻量入门款",
    rank: 3,
    displayPrice: 159,
    score: 72,
    rating: 4.6,
    onTimeDispatchRate: 97.1,
    risk: "medium",
    fitReason: "价格较低，可作为安全替代项。",
    limitation: "缺乏该客户的直接商品行为证据。",
    evidenceIds: ["EV-20260805-0836", "EV-PRODUCT-2841-QUALITY"],
    version: "REC-20260805-0900-v1",
  },
] satisfies RecommendationCandidate[];

export const allowedActionSets = [
  {
    sellerId: "seller_demo_01",
    customerId: demoCustomerId,
    actions: ["send_value_message", "highlight_product_fit", "defer_and_monitor"],
    channels: ["in_app_draft"],
    offerIds: [],
    marketingAllowed: true,
    prohibitedReasons: ["未验证优惠资格", "不得承诺实时库存或配送时效"],
  },
] satisfies AllowedActionSet[];

export const actionDrafts = [
  {
    id: "DRAFT-C1048-001",
    customerId: demoCustomerId,
    selectedProductId: "SKU-2841",
    status: "ready",
    offerId: null,
    messageDraft: "",
    rationale: [],
    warnings: ["本批次尚未连接 GPT，草稿字段为空。"],
    humanReviewRequired: true,
    abstain: false,
    promptVersion: "not-connected",
    modelVersion: "not-connected",
    schemaVersion: "action-draft-v1",
    createdAt: "2026-08-05T09:30:00+10:00",
  },
] satisfies ActionDraft[];

export const evaluationCases = [
  {
    id: "EVAL-005",
    scenario: "跟进时机与可用优惠均不明确",
    expectedIntent: "follow_up_timing_unclear",
    expectedActions: ["defer_and_monitor"],
    forbiddenClaims: ["具体折扣", "免邮承诺", "自动发送"],
    requiredEvidenceIds: [],
    datasetVersion: "prototype_eval_v0.1",
    evaluationMode: "offline_human_and_rules",
    synthetic: true,
    severity: "high",
    status: "failed",
  },
] satisfies EvaluationCase[];

export const mockContract = {
  leads: leadTasks,
  profiles: customerProfiles,
  evidence,
  intents: intentResults,
  leadScores,
  recommendations: recommendationCandidates,
  allowedActions: allowedActionSets,
  actionDrafts,
  decisions: [],
  evaluationCases,
} satisfies SellerGrowthCopilotMockContract;

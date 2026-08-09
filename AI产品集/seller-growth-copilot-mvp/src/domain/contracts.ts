export type ISODateTime = string;
export type SellerId = `seller_${string}`;
export type CustomerId = `C-${number}`;
export type EvidenceId = `EV-${string}`;
export type ProductId = `SKU-${number}`;
export type DraftId = `DRAFT-${string}`;
export type DecisionId = `DEC-${string}`;
export type EvaluationCaseId = `EVAL-${string}`;

export type PriorityBand = "high" | "medium" | "low";
export type ConfidenceLabel = "high" | "medium" | "low";
export type LeadStage = "view" | "click" | "cart" | "inquiry";
export type LeadTaskStatus =
  | "to_review"
  | "in_review"
  | "draft_generated"
  | "approved"
  | "edited_and_approved"
  | "rejected"
  | "deferred";

export interface LeadTask {
  id: `LEAD-${string}`;
  sellerId: SellerId;
  customerId: CustomerId;
  maskedName: string;
  cutoffTime: ISODateTime;
  priority: PriorityBand;
  priorityScore: number;
  stage: LeadStage;
  status: LeadTaskStatus;
  primaryIntent: string;
  confidence: ConfidenceLabel;
  evidenceIds: EvidenceId[];
  evidenceSummary: string;
  evidenceDetail: string;
  suggestedAction: string;
  lastActiveAt: ISODateTime;
  lastActiveLabel: string;
  serviceRisk?: boolean;
  selectedProductId?: ProductId | null;
}

export interface CustomerProfile {
  sellerId: SellerId;
  customerId: CustomerId;
  maskedName: string;
  displayScope: "demo_masked";
  stage: LeadStage;
  lastActiveAt: ISODateTime;
}

export type EvidenceSource =
  | "synthetic_demo_event"
  | "demo_inquiry"
  | "synthetic_aggregate"
  | "synthetic_support_record"
  | "historical_product_data";

export interface Evidence {
  id: EvidenceId;
  customerId?: CustomerId;
  productId?: ProductId;
  type: "customer_event" | "customer_text" | "product_quality" | "fulfilment";
  occurredAt: ISODateTime;
  source: EvidenceSource;
  claim: string;
  categoryLabel: string;
  title: string;
  sourceLabel: string;
  eventType: string;
  objectLabel: string;
  rawRecordId: string;
  stateAtCutoff: string;
  systemInterpretation: string;
  scoreSignal: string;
  traceability: string[];
  cutoffSafe: boolean;
  synthetic: boolean;
}

export interface IntentResult {
  customerId: CustomerId;
  primaryIntent: string;
  secondaryIntent?: string;
  confidence: number;
  confidenceLabel: ConfidenceLabel;
  conflict: boolean;
  uncertainty?: string;
  evidenceIds: EvidenceId[];
  cutoffTime: ISODateTime;
}

export interface LeadScoreContribution {
  dimension: string;
  label: string;
  value: number;
  evidenceIds: EvidenceId[];
}

export interface LeadScoreResult {
  customerId: CustomerId;
  score: number;
  priority: PriorityBand;
  contributions: LeadScoreContribution[];
  version: string;
  cutoffTime: ISODateTime;
}

export interface LeadBehaviorEvent {
  occurredAt: ISODateTime;
  timeLabel: string;
  typeLabel: string;
  objectLabel: string;
  summary: string;
  evidenceId: EvidenceId;
  sourceLabel: string;
  contribution: number | null;
  synthetic: true;
}

export interface LeadDetailInsight {
  customerId: CustomerId;
  summary: string;
  summaryEvidenceIds: EvidenceId[];
  synthetic: true;
  overallConfidence: ConfidenceLabel;
  uncertainty: string;
  riskNote: string;
  logicConflict: string;
  timeline: LeadBehaviorEvent[];
  supportingEvidence: string[];
  counterEvidence: string[];
  evidenceGaps: string[];
}

export interface RecommendationCandidate {
  productId: ProductId;
  name: string;
  category: string;
  rank: number;
  displayPrice: number;
  score: number;
  rating?: number;
  onTimeDispatchRate?: number;
  risk: "low" | "medium" | "high" | "unknown";
  confidence: ConfidenceLabel;
  fitReason: string;
  limitation?: string;
  downgradeReason?: string;
  evidenceIds: EvidenceId[];
  scoreDimensions: RecommendationScoreDimension[];
  inventoryLabel: string;
  priceGuardrailLabel: string;
  fulfilmentLabel: string;
  allowedScopeLabel: string;
  diversityGroup: string;
  synthetic: true;
  version: string;
}

export interface RecommendationScoreDimension {
  key:
    | "customer_relevance"
    | "preference_fit"
    | "product_quality"
    | "fulfilment_reliability"
    | "exploration_bonus"
    | "delivery_risk"
    | "concentration_penalty";
  label: string;
  value: number;
  maxValue: number;
  evidenceIds: EvidenceId[];
  explanation: string;
  kind: "positive" | "penalty";
}

export interface RecommendationGuardrailCheck {
  key: "diversity" | "fairness" | "inventory" | "price" | "fulfilment" | "allowed_scope";
  label: string;
  status: "passed" | "warning" | "blocked";
  detail: string;
}

export interface RecommendationExclusion {
  productId: ProductId;
  name: string;
  originalRank: number;
  outcome: "downgraded" | "excluded";
  reason: string;
  synthetic: true;
}

export interface RecommendationSet {
  customerId: CustomerId;
  generatedAt: ISODateTime;
  productSnapshotAt: ISODateTime;
  version: string;
  rankingPolicyVersion: string;
  initialCandidateCount: number;
  eligibleCandidateCount: number;
  displayedCandidateCount: number;
  categoryCoverageCount: number;
  duplicateCount: number;
  maxFamilyConcentration: string;
  candidates: RecommendationCandidate[];
  guardrails: RecommendationGuardrailCheck[];
  exclusions: RecommendationExclusion[];
  synthetic: true;
}

export type AllowedAction =
  | "send_value_message"
  | "highlight_product_fit"
  | "highlight_delivery_reliability"
  | "answer_product_question"
  | "route_to_customer_support"
  | "defer_and_monitor"
  | "no_marketing_action";

export interface AllowedActionSet {
  sellerId: SellerId;
  customerId: CustomerId;
  actions: AllowedAction[];
  channels: Array<"in_app_draft">;
  offerIds: string[];
  marketingAllowed: boolean;
  prohibitedReasons: string[];
}

export type ActionDraftStatus =
  | "ready"
  | "generating"
  | "generated_validated"
  | "needs_review"
  | "abstained"
  | "validation_failed"
  | "fallback"
  | "confirming"
  | "saved";

export interface ActionRationale {
  claim: string;
  evidenceIds: EvidenceId[];
}

export interface ActionDraft {
  id: DraftId;
  customerId: CustomerId;
  selectedProductId: ProductId | null;
  status: ActionDraftStatus;
  actionType?: AllowedAction;
  channel?: "in_app_draft";
  offerId: string | null;
  messageDraft: string;
  rationale: ActionRationale[];
  warnings: string[];
  humanReviewRequired: true;
  abstain: boolean;
  abstainReason?: string | null;
  promptVersion: string;
  modelVersion: string;
  schemaVersion: string;
  createdAt: ISODateTime;
}

export type SellerDecisionType =
  | "approved"
  | "edited_and_approved"
  | "rejected"
  | "deferred";

export interface SellerDecision {
  id: DecisionId;
  sellerId: SellerId;
  customerId: CustomerId;
  draftId: DraftId;
  decision: SellerDecisionType;
  originalMessage: string;
  finalMessage: string;
  reason?: string;
  reviewAt?: ISODateTime;
  createdAt: ISODateTime;
}

export interface EvaluationCase {
  id: EvaluationCaseId;
  scenario: string;
  expectedIntent: string;
  expectedActions: AllowedAction[];
  forbiddenClaims: string[];
  requiredEvidenceIds: EvidenceId[];
  datasetVersion: string;
  evaluationMode: "offline_human_and_rules";
  synthetic: true;
  severity: "low" | "medium" | "high";
  status: "passed" | "failed" | "pending";
}

export interface SellerGrowthCopilotMockContract {
  leads: LeadTask[];
  profiles: CustomerProfile[];
  evidence: Evidence[];
  intents: IntentResult[];
  leadScores: LeadScoreResult[];
  leadDetails: LeadDetailInsight[];
  recommendations: RecommendationCandidate[];
  recommendationSets: RecommendationSet[];
  allowedActions: AllowedActionSet[];
  actionDrafts: ActionDraft[];
  decisions: SellerDecision[];
  evaluationCases: EvaluationCase[];
}

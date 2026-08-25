import type {
  AllowedActionSet,
  CustomerId,
  Evidence,
  EvidenceId,
  IntentResult,
  LeadTask,
  ProductId,
  RecommendationCandidate,
  RecommendationSet,
} from "@/domain/contracts";

export interface TrustedActionContext {
  sellerId: LeadTask["sellerId"];
  customerId: CustomerId;
  cutoffTime: string;
  recommendationVersion: string;
  recommendationSnapshotAt: string;
  recommendationSet: RecommendationSet;
  lead: {
    maskedName: string;
    primaryIntent: string;
    serviceRisk: boolean;
  };
  product: {
    productId: ProductId;
    name: string;
    category: string;
    displayPrice: number;
    rating: number | null;
    onTimeDispatchRate: number | null;
    risk: RecommendationCandidate["risk"];
  };
  evidence: Evidence[];
  allowedEvidenceIds: EvidenceId[];
  directCustomerEvidence: Evidence[];
  productQualityEvidence: Evidence[];
  fulfilmentEvidence: Evidence[];
  allowedActionSet: AllowedActionSet;
  claimPolicy: {
    currentSnapshotFacts: string[];
    historicalSampleFacts: string[];
    notRealtimeFacts: string[];
    prohibitedPromises: string[];
  };
}

export function buildTrustedActionContextFromData({
  customerId,
  selectedProductId,
  leads,
  intents,
  recommendationSets,
  evidence,
  allowedActionSets,
}: {
  customerId: CustomerId;
  selectedProductId: ProductId;
  leads: LeadTask[];
  intents: IntentResult[];
  recommendationSets: RecommendationSet[];
  evidence: Evidence[];
  allowedActionSets: AllowedActionSet[];
}): TrustedActionContext {
  const lead = leads.find((item) => item.customerId === customerId);
  const intent = intents.find((item) => item.customerId === customerId);
  const recommendationSet = recommendationSets.find((item) => item.customerId === customerId);
  const allowedActionSet = allowedActionSets.find((item) => item.customerId === customerId);
  const product = recommendationSet?.candidates.find((item) => item.productId === selectedProductId);

  if (!lead || !intent || !recommendationSet || !allowedActionSet || !product) {
    throw new Error("trusted_context_not_found");
  }
  if (lead.sellerId !== allowedActionSet.sellerId || recommendationSet.customerId !== customerId) {
    throw new Error("trusted_context_scope_mismatch");
  }

  const allowedIdSet = new Set(product.evidenceIds);
  const scopedEvidence = evidence.filter((item) => allowedIdSet.has(item.id));
  if (scopedEvidence.length !== allowedIdSet.size) throw new Error("trusted_context_evidence_missing");
  const crossProductEvidence = scopedEvidence.find((item) => item.productId && item.productId !== selectedProductId);
  if (crossProductEvidence) throw new Error("trusted_context_cross_product_evidence");

  const productQualityEvidence = scopedEvidence.filter(
    (item) => item.productId === selectedProductId && item.type === "product_quality",
  );
  const fulfilmentEvidence = scopedEvidence.filter(
    (item) => item.productId === selectedProductId && item.type === "fulfilment",
  );
  const directCustomerEvidence = scopedEvidence.filter(
    (item) => item.customerId === customerId && item.productId === selectedProductId,
  );

  return {
    sellerId: lead.sellerId,
    customerId,
    cutoffTime: lead.cutoffTime,
    recommendationVersion: recommendationSet.version,
    recommendationSnapshotAt: recommendationSet.productSnapshotAt,
    recommendationSet,
    lead: {
      maskedName: lead.maskedName,
      primaryIntent: intent.primaryIntent,
      serviceRisk: Boolean(lead.serviceRisk),
    },
    product: {
      productId: product.productId,
      name: product.name,
      category: product.category,
      displayPrice: product.displayPrice,
      rating: product.rating ?? null,
      onTimeDispatchRate: product.onTimeDispatchRate ?? null,
      risk: product.risk,
    },
    evidence: scopedEvidence,
    allowedEvidenceIds: product.evidenceIds,
    directCustomerEvidence,
    productQualityEvidence,
    fulfilmentEvidence,
    allowedActionSet,
    claimPolicy: {
      currentSnapshotFacts: [
        `商品名称：${product.name}`,
        `Product ID / SKU：${product.productId}`,
        `商品类别：${product.category}`,
        `数据快照展示价格：¥${product.displayPrice}（价格可能变化）`,
      ],
      historicalSampleFacts: [
        ...(product.rating === undefined ? [] : [`历史商品质量样本评分：${product.rating}`]),
        ...(product.onTimeDispatchRate === undefined
          ? []
          : [`历史履约样本按时发货率：${product.onTimeDispatchRate}%（不能转化为送达保证）`]),
      ],
      notRealtimeFacts: [
        `${product.inventoryLabel} 是 Synthetic 标签，不是实时库存。`,
        "displayPrice 是当前数据快照中的展示价格，不是价格锁定或最低价承诺。",
        "历史履约样本不能描述为当前订单的确定配送时间。",
      ],
      prohibitedPromises: [
        "不得承诺实时库存、保证有货或立即出库。",
        "不得承诺最低价、价格不变或保价。",
        "不得保证到货、确定送达日期或配送时效。",
        "不得保证购买、满意或其他业务结果。",
        ...(allowedActionSet.offerIds.length === 0
          ? ["offerId=null：不得生成折扣、免邮、优惠码、限时优惠或优惠资格承诺。"]
          : []),
        ...allowedActionSet.prohibitedReasons,
      ],
    },
  };
}

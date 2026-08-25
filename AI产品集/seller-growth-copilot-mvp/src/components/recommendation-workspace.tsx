"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { EvidenceDrawer } from "@/components/evidence-drawer";
import { PageEmpty, PageError, PageLoading } from "@/components/page-states";
import { Badge, ButtonLink } from "@/components/ui";
import type {
  ConfidenceLabel,
  CustomerId,
  Evidence,
  EvidenceId,
  IntentResult,
  LeadScoreResult,
  LeadTask,
  ProductId,
  RecommendationCandidate,
  RecommendationSet,
} from "@/domain/contracts";

type PreviewState = "default" | "loading" | "empty" | "error" | "no-safe";

const previewStates: Array<{ value: PreviewState; label: string }> = [
  { value: "default", label: "正常" },
  { value: "loading", label: "Loading" },
  { value: "empty", label: "Empty" },
  { value: "error", label: "Error" },
  { value: "no-safe", label: "无安全候选" },
];

const confidenceLabels: Record<ConfidenceLabel, string> = {
  high: "高",
  medium: "中",
  low: "低",
};

const riskLabels: Record<RecommendationCandidate["risk"], string> = {
  low: "低风险",
  medium: "中风险",
  high: "高风险",
  unknown: "风险未知",
};

function formatTimestamp(value: string) {
  return value.slice(0, 16).replace("T", " ");
}

function candidateScore(candidate: RecommendationCandidate, key: RecommendationCandidate["scoreDimensions"][number]["key"]) {
  return candidate.scoreDimensions.find((item) => item.key === key)?.value ?? 0;
}

export function RecommendationWorkspace({
  customerId,
  lead,
  intent,
  leadScore,
  recommendationSet,
  evidence,
  returnTo,
}: {
  customerId: CustomerId;
  lead: LeadTask;
  intent: IntentResult;
  leadScore: LeadScoreResult;
  recommendationSet: RecommendationSet;
  evidence: Evidence[];
  returnTo: string;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requestedProductId = searchParams.get("selectedProduct");
  const selectedCandidate = recommendationSet.candidates.find((item) => item.productId === requestedProductId);
  const safeDecision = searchParams.get("decision") === "no_recommendation";
  const requestedPreview = searchParams.get("preview") as PreviewState | null;
  const preview = previewStates.some((item) => item.value === requestedPreview) ? requestedPreview ?? "default" : "default";
  const selectedEvidence = evidence.find((item) => item.id === searchParams.get("evidenceId"));
  const detailHref = `/leads/${customerId}?returnTo=${encodeURIComponent(returnTo)}`;

  function updateHref(changes: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(changes).forEach(([key, value]) => {
      if (value === null) next.delete(key);
      else next.set(key, value);
    });
    const query = next.toString();
    return query ? `${pathname}?${query}` : pathname;
  }

  function selectionHref(productId: ProductId) {
    return updateHref({ selectedProduct: productId, decision: null, evidenceId: null, preview: null });
  }

  function evidenceHref(evidenceId: EvidenceId) {
    return updateHref({ evidenceId, preview: null });
  }

  const closeDrawerHref = updateHref({ evidenceId: null });
  const comparisonFocus = selectedCandidate ?? recommendationSet.candidates[0];
  const actionHref = selectedCandidate
    ? `/leads/${customerId}/action?selectedProduct=${selectedCandidate.productId}&returnTo=${encodeURIComponent(returnTo)}`
    : null;

  return (
    <>
      <div data-recommendation-workspace>
        <section className="mb-5 flex flex-col gap-3 rounded-xl border border-border bg-surface px-4 py-3 sm:flex-row sm:items-center sm:justify-between" aria-labelledby="state-preview-title">
          <div>
            <h2 id="state-preview-title" className="text-sm font-semibold text-text-primary">状态测试入口</h2>
            <p className="mt-0.5 text-xs text-text-tertiary">仅用于本地验收，不代表线上数据状态。</p>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="推荐页状态测试">
            {previewStates.map((item) => (
              <Link
                key={item.value}
                href={updateHref({ preview: item.value === "default" ? null : item.value, evidenceId: null })}
                aria-current={preview === item.value ? "true" : undefined}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  preview === item.value
                    ? "border-primary bg-primary text-white"
                    : "border-border-strong bg-surface text-text-secondary hover:bg-surface-muted"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </section>

        {preview === "loading" ? <PageLoading label="正在载入 Synthetic Mock 推荐候选" /> : null}
        {preview === "empty" ? (
          <PageEmpty
            title="推荐候选为空"
            description="当前 Mock 条件下没有可展示的候选；可返回正常状态继续验收。"
            action={<ButtonLink href={updateHref({ preview: null })} variant="secondary">返回推荐列表</ButtonLink>}
          />
        ) : null}
        {preview === "error" ? (
          <PageError
            title="推荐数据载入失败"
            description="这是批次 3 的错误状态测试，不会调用推荐模型或真实后端。"
            action={<ButtonLink href={updateHref({ preview: null })}>重新加载</ButtonLink>}
          />
        ) : null}
        {preview === "no-safe" ? (
          <PageEmpty
            title="没有通过安全护栏的候选商品"
            description="系统保持克制：不生成商品选择，也不会强制进入转化动作。请返回客户详情补充证据或暂不处理。"
            action={<div className="flex flex-wrap justify-center gap-2"><ButtonLink href={updateHref({ preview: null })} variant="secondary">返回候选列表</ButtonLink><ButtonLink href={detailHref}>返回客户详情</ButtonLink></div>}
          />
        ) : null}

        {preview === "default" ? (
          <div data-recommendation-default>
            <section className="card mb-5 overflow-hidden" aria-labelledby="recommendation-context-title">
              <div className="grid gap-0 xl:grid-cols-[1fr_390px]">
                <div className="p-5 md:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-subtle text-lg font-bold text-primary">{lead.maskedName.slice(0, 1)}</span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 id="recommendation-context-title" className="text-lg font-bold text-text-primary">{lead.maskedName}</h2>
                          <span className="numeric rounded-md border border-border bg-surface-muted px-2 py-0.5 text-xs text-text-secondary">{customerId}</span>
                          <Badge tone="synthetic">Synthetic Mock</Badge>
                        </div>
                        <p className="mt-2 text-sm text-text-secondary">当前购买阶段：<strong className="text-text-primary">加购</strong> · 已加购 SKU-2841 · {lead.lastActiveLabel}活跃</p>
                      </div>
                    </div>
                    <div className="flex gap-6 text-right">
                      <div><div className="text-xs text-text-tertiary">线索评分</div><div className="numeric mt-1 text-2xl font-bold text-danger">{leadScore.score}<span className="text-sm text-text-tertiary"> / 100</span></div></div>
                      <div><div className="text-xs text-text-tertiary">今日优先级</div><div className="mt-1 font-bold text-danger">第 01 名 · 高</div></div>
                    </div>
                  </div>
                  <div className="mt-5 grid gap-3 border-t border-border pt-4 sm:grid-cols-3">
                    <div><div className="text-xs text-text-tertiary">主要意图</div><div className="mt-1 font-semibold text-warning">{intent.primaryIntent}</div></div>
                    <div><div className="text-xs text-text-tertiary">判断置信度</div><div className="mt-1 font-semibold">{confidenceLabels[intent.confidenceLabel]} · {Math.round(intent.confidence * 100)}%</div></div>
                    <div><div className="text-xs text-text-tertiary">状态边界</div><div className="mt-1 font-semibold text-primary">系统推断 · 待人工确认</div></div>
                  </div>
                </div>
                <aside className="border-t border-border bg-surface-muted p-5 xl:border-l xl:border-t-0" aria-label="推荐版本信息">
                  <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">本地推荐快照</h3><Badge tone="synthetic">Mock / Offline</Badge></div>
                  <dl className="mt-4 grid grid-cols-[112px_1fr] gap-x-3 gap-y-2 text-xs">
                    <dt className="text-text-tertiary">生成时间</dt><dd className="numeric text-right">{formatTimestamp(recommendationSet.generatedAt)}</dd>
                    <dt className="text-text-tertiary">商品快照</dt><dd className="numeric text-right">{formatTimestamp(recommendationSet.productSnapshotAt)}</dd>
                    <dt className="text-text-tertiary">推荐版本</dt><dd className="numeric break-all text-right">{recommendationSet.version}</dd>
                    <dt className="text-text-tertiary">排序策略</dt><dd className="numeric text-right">{recommendationSet.rankingPolicyVersion}</dd>
                  </dl>
                  <button type="button" disabled className="mt-4 w-full cursor-not-allowed rounded-lg border border-border-strong bg-surface px-3 py-2 text-xs font-semibold text-text-tertiary">刷新推荐（未接后端）</button>
                </aside>
              </div>
            </section>

            <section className="mb-5 rounded-xl border border-primary/15 bg-primary-subtle p-4" aria-labelledby="mock-insight-title">
              <div className="flex items-start gap-3">
                <span aria-hidden className="mt-0.5 text-lg text-primary">✦</span>
                <div>
                  <div className="flex flex-wrap items-center gap-2"><h2 id="mock-insight-title" className="font-semibold text-primary">固定推荐上下文</h2><Badge tone="synthetic">Mock / Synthetic · 非模型输出</Badge></div>
                  <p className="mt-2 text-sm leading-6 text-text-secondary">客户对便携榨汁杯存在直接加购和重复浏览行为，同时保留“仍在比较”的反向证据。候选优先覆盖已加购款、性能升级款和低价轻量款；这些解释是固定演示文案，不是 GPT 或推荐模型生成结果。</p>
                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                    {(["EV-AGG-20260805-7D06", "EV-20260805-0836", "EV-20260805-0842", "EV-20260804-1730"] as EvidenceId[]).map((id) => (
                      <Link key={id} href={evidenceHref(id)} data-evidence-link={id} className="numeric text-xs font-semibold text-primary hover:underline">{id}</Link>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="card mb-5 overflow-hidden" aria-labelledby="guardrail-summary-title">
              <div className="flex flex-col justify-between gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center">
                <div><h2 id="guardrail-summary-title" className="font-semibold">候选护栏摘要</h2><p className="mt-1 text-xs text-text-tertiary">基础确定性规则 · Synthetic Mock，不代表正式公平性评测已完成。</p></div>
                <Badge tone="success">✓ 通过基础护栏</Badge>
              </div>
              <div className="grid grid-cols-2 gap-px bg-border sm:grid-cols-3 xl:grid-cols-6">
                {[
                  ["初始候选", recommendationSet.initialCandidateCount],
                  ["资格与安全通过", recommendationSet.eligibleCandidateCount],
                  ["当前展示", recommendationSet.displayedCandidateCount],
                  ["子类型覆盖", recommendationSet.categoryCoverageCount],
                  ["重复商品", recommendationSet.duplicateCount],
                  ["最大同族集中度", recommendationSet.maxFamilyConcentration],
                ].map(([label, value]) => (
                  <div key={label} className="bg-surface p-4 text-center"><div className="numeric text-xl font-bold">{value}</div><div className="mt-1 text-xs text-text-tertiary">{label}</div></div>
                ))}
              </div>
            </section>

            <section aria-labelledby="candidate-title">
              <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div><h2 id="candidate-title" className="text-xl font-semibold">Top 3 推荐商品</h2><p className="mt-1 text-sm text-text-secondary">原始排名保持不变；人工选择只改变下一步上下文。</p></div>
                <Badge tone="synthetic">全部得分均为 Synthetic Mock</Badge>
              </div>
              <div className="grid gap-4 xl:grid-cols-3">
                {recommendationSet.candidates.map((product) => {
                  const selected = selectedCandidate?.productId === product.productId;
                  return (
                    <article key={product.productId} data-product-card={product.productId} className={`card relative flex min-h-full flex-col overflow-hidden transition-shadow ${selected ? "border-primary ring-2 ring-primary/15 shadow-lg" : "hover:shadow-md"}`}>
                      {selected ? <div className="bg-primary px-4 py-2 text-center text-xs font-bold text-white" data-selection-status>人工选择｜待确认</div> : null}
                      <div className="flex items-start justify-between gap-3 border-b border-border p-5">
                        <div>
                          <div className="flex flex-wrap gap-2"><Badge tone={product.rank === 1 ? "primary" : "neutral"}>原始排名 #{product.rank}</Badge><Badge tone={product.risk === "low" ? "success" : "warning"}>{riskLabels[product.risk]}</Badge></div>
                          <h3 className="mt-3 text-lg font-bold">{product.name}</h3>
                          <p className="numeric mt-0.5 text-xs text-text-tertiary">{product.productId} · {product.category}</p>
                        </div>
                        <div className="shrink-0 text-right"><div className="numeric text-xl font-bold">¥{product.displayPrice}</div><div className="numeric mt-1 text-lg font-bold text-success">{product.score}<span className="text-xs text-text-tertiary"> / 100</span></div></div>
                      </div>
                      <div className="flex flex-1 flex-col space-y-4 p-5">
                        <div className="grid grid-cols-2 gap-2 text-xs"><div className="rounded-lg bg-surface-muted p-2"><span className="text-text-tertiary">置信度</span><strong className="ml-1">{confidenceLabels[product.confidence]}</strong></div><div className="rounded-lg bg-surface-muted p-2"><span className="text-text-tertiary">评分</span><strong className="numeric ml-1">{product.rating}</strong></div></div>
                        <div><div className="text-xs font-semibold text-synthetic">匹配理由 · 固定 Mock</div><p className="mt-1 text-sm leading-5 text-text-secondary">{product.fitReason}</p></div>
                        <div><div className="text-xs font-semibold text-warning">风险与限制</div><p className="mt-1 text-sm leading-5 text-text-secondary">{product.limitation}</p></div>
                        {product.downgradeReason ? <div className="rounded-lg border border-warning/15 bg-warning-subtle p-3 text-xs text-warning"><strong>降级说明：</strong>{product.downgradeReason}</div> : null}
                        <div>
                          <div className="text-xs font-semibold text-text-secondary">Evidence ID</div>
                          <div className="mt-1 flex flex-wrap gap-x-2 gap-y-1">{product.evidenceIds.map((id) => <Link key={id} href={evidenceHref(id)} data-evidence-link={id} className="numeric text-[11px] font-semibold text-primary hover:underline">{id}</Link>)}</div>
                        </div>
                        <Link
                          href={selectionHref(product.productId)}
                          scroll={false}
                          data-select-product={product.productId}
                          aria-pressed={selected}
                          className={`mt-auto flex min-h-11 items-center justify-center rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${selected ? "border-primary bg-primary text-white" : "border-border-strong bg-surface hover:border-primary hover:bg-primary-subtle hover:text-primary"}`}
                        >
                          {selected ? "✓ 已选择 · 待确认" : "选择此商品"}
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            <section className="card mt-5 overflow-hidden" aria-labelledby="score-breakdown-title">
              <div className="flex flex-col justify-between gap-3 border-b border-border bg-surface-muted px-5 py-4 sm:flex-row sm:items-center">
                <div><h2 id="score-breakdown-title" className="font-semibold">商品比较与分项得分</h2><p className="mt-1 text-xs text-text-tertiary">{selectedCandidate ? `当前查看人工选择：${comparisonFocus.name}` : `尚未选择，先展示原始第 1 名：${comparisonFocus.name}`}</p></div>
                <div className="flex flex-wrap gap-2"><Badge tone="primary">{comparisonFocus.productId}</Badge><Badge tone="synthetic">Mock 分数 {comparisonFocus.score}</Badge></div>
              </div>
              <div className="grid gap-0 xl:grid-cols-[1.25fr_0.75fr]">
                <div className="space-y-4 p-5">
                  {comparisonFocus.scoreDimensions.map((dimension) => {
                    const isPenalty = dimension.kind === "penalty";
                    const width = isPenalty ? Math.min(100, Math.abs(dimension.value) / dimension.maxValue * 100) : dimension.value / dimension.maxValue * 100;
                    return (
                      <div key={dimension.key}>
                        <div className="flex items-center justify-between gap-3 text-sm"><span className="font-medium">{dimension.label}</span><span className={`numeric font-bold ${isPenalty && dimension.value > 0 ? "text-danger" : "text-text-primary"}`}>{isPenalty && dimension.value > 0 ? "−" : "+"}{dimension.value}<span className="font-normal text-text-tertiary"> / {dimension.maxValue}</span></span></div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-muted"><div className={`h-full rounded-full ${isPenalty ? "bg-danger" : "bg-primary"}`} style={{ width: `${width}%` }} /></div>
                        <p className="mt-1 text-xs text-text-tertiary">{dimension.explanation}</p>
                      </div>
                    );
                  })}
                </div>
                <aside className="border-t border-border bg-primary-subtle/40 p-5 xl:border-l xl:border-t-0">
                  <h3 className="font-semibold text-primary">解释与决策边界</h3>
                  <ul className="mt-4 space-y-3 text-sm text-text-secondary">
                    <li className="flex gap-2"><span className="text-success">✓</span><span>分项分数来自固定 TypeScript Mock，不是实时推荐模型。</span></li>
                    <li className="flex gap-2"><span className="text-success">✓</span><span>原始排名不会因人工选择而重写。</span></li>
                    <li className="flex gap-2"><span className="text-warning">!</span><span>客户意图和商品证据分开引用，缺口继续可见。</span></li>
                    <li className="flex gap-2"><span className="text-danger">×</span><span>本页不会自动联系客户、发放优惠或承诺库存。</span></li>
                  </ul>
                </aside>
              </div>
            </section>

            <section className="card mt-5 overflow-hidden" aria-labelledby="comparison-table-title">
              <div className="border-b border-border px-5 py-4"><h2 id="comparison-table-title" className="font-semibold">候选横向比较</h2><p className="mt-1 text-xs text-text-tertiary">统一口径的 Synthetic Mock 分项对比。</p></div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[860px] text-left text-sm">
                  <thead className="bg-surface-muted text-xs text-text-tertiary"><tr><th className="px-5 py-3 font-semibold">候选商品</th><th className="px-4 py-3 font-semibold">总分</th><th className="px-4 py-3 font-semibold">客户相关性</th><th className="px-4 py-3 font-semibold">偏好匹配</th><th className="px-4 py-3 font-semibold">商品质量</th><th className="px-4 py-3 font-semibold">履约可靠性</th><th className="px-4 py-3 font-semibold">库存 / 价格</th></tr></thead>
                  <tbody className="divide-y divide-border">
                    {recommendationSet.candidates.map((candidate) => (
                      <tr key={candidate.productId} className={selectedCandidate?.productId === candidate.productId ? "bg-primary-subtle/50" : "bg-surface"}>
                        <td className="px-5 py-4"><div className="font-semibold">{candidate.name}</div><div className="numeric text-xs text-text-tertiary">#{candidate.rank} · {candidate.productId}</div></td>
                        <td className="numeric px-4 py-4 font-bold text-success">{candidate.score}</td>
                        <td className="numeric px-4 py-4">{candidateScore(candidate, "customer_relevance")}</td>
                        <td className="numeric px-4 py-4">{candidateScore(candidate, "preference_fit")}</td>
                        <td className="numeric px-4 py-4">{candidateScore(candidate, "product_quality")}</td>
                        <td className="numeric px-4 py-4">{candidateScore(candidate, "fulfilment_reliability")}</td>
                        <td className="px-4 py-4 text-xs"><div>{candidate.inventoryLabel}</div><div className="text-text-tertiary">{candidate.priceGuardrailLabel}</div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="mt-5 grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
              <div className="card overflow-hidden" aria-labelledby="guardrail-detail-title">
                <div className="border-b border-border px-5 py-4"><h2 id="guardrail-detail-title" className="font-semibold">护栏检查详情</h2><p className="mt-1 text-xs text-text-tertiary">多样性、公平性、库存、价格、履约与允许范围。</p></div>
                <div className="grid gap-3 p-5 sm:grid-cols-2">
                  {recommendationSet.guardrails.map((guardrail) => (
                    <div key={guardrail.key} className="rounded-xl border border-border bg-surface-muted p-4">
                      <div className="flex items-center justify-between gap-2"><h3 className="font-semibold">{guardrail.label}</h3><Badge tone={guardrail.status === "passed" ? "success" : guardrail.status === "warning" ? "warning" : "danger"}>{guardrail.status === "passed" ? "通过" : guardrail.status === "warning" ? "需复核" : "阻断"}</Badge></div>
                      <p className="mt-2 text-xs leading-5 text-text-secondary">{guardrail.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card overflow-hidden" aria-labelledby="excluded-title">
                <div className="border-b border-border px-5 py-4"><h2 id="excluded-title" className="font-semibold">被降级或排除商品</h2><p className="mt-1 text-xs text-text-tertiary">原因必须明确，不隐藏安全过滤。</p></div>
                <div className="divide-y divide-border">
                  {recommendationSet.exclusions.map((item) => (
                    <div key={`${item.productId}-${item.outcome}`} className="p-4">
                      <div className="flex items-center justify-between gap-2"><div><strong>{item.name}</strong><span className="numeric ml-2 text-xs text-text-tertiary">#{item.originalRank} · {item.productId}</span></div><Badge tone={item.outcome === "excluded" ? "danger" : "warning"}>{item.outcome === "excluded" ? "已排除" : "已降级"}</Badge></div>
                      <p className="mt-2 text-xs leading-5 text-text-secondary">{item.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className={`sticky bottom-3 z-20 mt-5 rounded-xl border p-4 shadow-xl backdrop-blur ${safeDecision ? "border-warning/30 bg-warning-subtle/95" : "border-border-strong bg-surface/95"}`} aria-labelledby="selection-title" data-selection-bar>
              <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 id="selection-title" className="font-semibold">{safeDecision ? "当前决定：不推荐商品 / 暂不选择" : selectedCandidate ? `当前已选择：${selectedCandidate.name}｜${selectedCandidate.productId}` : "当前尚未选择商品"}</h2>
                    {selectedCandidate ? <Badge tone="primary">人工选择｜待确认</Badge> : safeDecision ? <Badge tone="warning">安全放弃</Badge> : null}
                  </div>
                  <p className="mt-1 text-xs text-text-secondary">{safeDecision ? "该选择停留在本页，不会进入 AI 行动或触发客户转化。" : "选择不会覆盖原始排名；确认后也只进入 P4 路由骨架。"}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedCandidate || safeDecision ? <ButtonLink href={updateHref({ selectedProduct: null, decision: null, evidenceId: null })} variant="ghost">清除当前选择</ButtonLink> : null}
                  <Link href={updateHref({ selectedProduct: null, decision: "no_recommendation", evidenceId: null })} data-no-recommendation className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-text-primary hover:bg-surface-muted">不推荐商品 / 暂不选择</Link>
                  {actionHref && !safeDecision ? (
                    <Link href={actionHref} data-confirm-selection className="inline-flex min-h-10 items-center justify-center rounded-lg border border-primary bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover">确认选择并进入 AI 行动 →</Link>
                  ) : (
                    <button type="button" disabled data-confirm-selection className="min-h-10 cursor-not-allowed rounded-lg border border-border-strong bg-border-strong px-4 py-2 text-sm font-semibold text-white" title="请先选择一个安全候选商品">确认选择并进入 AI 行动 →</button>
                  )}
                </div>
              </div>
              <p className="mt-3 border-t border-border pt-3 text-[11px] text-text-tertiary">安全说明：人工选择或暂不推荐均不会自动联系客户、发送消息、发放优惠或执行交易；下一步内容需独立生成与人工审核。本批次未接 GPT、推荐模型或真实业务系统。</p>
            </section>
          </div>
        ) : null}
      </div>

      {selectedEvidence ? <EvidenceDrawer evidence={selectedEvidence} closeHref={closeDrawerHref} customerLabel={`${lead.maskedName} · ${customerId}`} /> : null}
    </>
  );
}

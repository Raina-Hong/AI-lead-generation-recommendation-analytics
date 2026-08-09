import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Breadcrumbs, ButtonLink, PageHeader, RoutePlaceholder, ScopeBanner, TaskFlow } from "@/components/ui";
import { recommendationCandidates } from "@/data/mock-data";

export const metadata: Metadata = { title: "推荐商品与解释" };

export function generateStaticParams() {
  return [{ customerId: "C-1048" }];
}

export default async function RecommendationsPage({ params, searchParams }: PageProps<"/leads/[customerId]/recommendations">) {
  const { customerId } = await params;
  const query = await searchParams;
  const selectedProduct = typeof query.selectedProduct === "string" ? query.selectedProduct : undefined;

  return (
    <div data-route="recommendations">
      <Breadcrumbs items={[{ label: "今日线索", href: "/leads" }, { label: customerId, href: `/leads/${customerId}` }, { label: "推荐商品与解释" }]} />
      <PageHeader
        title="推荐商品与解释"
        description="从经过商品资格、风险和多样性约束的候选中选择最适合当前客户的商品。"
        actions={<ButtonLink href={`/leads/${customerId}`} variant="secondary">返回线索详情</ButtonLink>}
      />
      <TaskFlow customerId={customerId} current={2} />
      <ScopeBanner>当前候选来自只读 Mock fixture。点击候选可检查 URL 选择态；真实刷新、持久化与完整比较交互不在本批次范围内。</ScopeBanner>

      <section className="card mb-5 p-5">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div><div className="text-xs text-text-tertiary">客户</div><div className="font-semibold">林澄 · {customerId}</div></div>
          <div><div className="text-xs text-text-tertiary">线索评分</div><div className="numeric font-bold text-danger">92 / 100</div></div>
          <div><div className="text-xs text-text-tertiary">关键意图</div><div className="font-semibold text-warning">价格敏感</div></div>
          <div className="ml-auto"><Badge tone="success">护栏检查已通过</Badge></div>
        </div>
      </section>

      <section aria-labelledby="candidate-title">
        <div className="mb-3 flex items-end justify-between gap-4">
          <div><h2 id="candidate-title" className="text-xl font-semibold">前三名推荐候选</h2><p className="mt-1 text-sm text-text-secondary">模型原始排名与人工选择相互独立。</p></div>
          <span className="text-xs text-text-tertiary">3 个子类型 · 0 个重复商品</span>
        </div>
        <div className="grid gap-4 xl:grid-cols-3">
          {recommendationCandidates.map((product) => {
            const selected = selectedProduct === product.productId;
            return (
              <article key={product.productId} className={`card relative overflow-hidden ${selected ? "border-primary ring-2 ring-primary/15" : ""}`}>
                <div className="flex items-start justify-between border-b border-border p-5">
                  <div>
                    <Badge tone={product.rank === 1 ? "primary" : "neutral"}>模型排名 #{product.rank}</Badge>
                    <h3 className="mt-3 text-lg font-bold">{product.name}</h3>
                    <p className="numeric text-xs text-text-tertiary">{product.productId} · {product.category}</p>
                  </div>
                  <div className="text-right"><div className="numeric text-xl font-bold">¥{product.displayPrice}</div><div className="numeric text-sm font-semibold text-success">{product.score} / 100</div></div>
                </div>
                <div className="space-y-4 p-5">
                  <div className="flex gap-2"><Badge tone="success">评分 {product.rating}</Badge><Badge tone={product.risk === "low" ? "success" : "warning"}>风险：{product.risk === "low" ? "低" : "中"}</Badge></div>
                  <div><div className="text-xs font-semibold text-synthetic">推荐理由</div><p className="mt-1 text-sm text-text-secondary">{product.fitReason}</p></div>
                  <div><div className="text-xs font-semibold text-warning">限制</div><p className="mt-1 text-sm text-text-secondary">{product.limitation}</p></div>
                  <Link
                    href={`/leads/${customerId}/recommendations?selectedProduct=${product.productId}`}
                    className={`flex min-h-10 items-center justify-center rounded-lg border text-sm font-semibold ${selected ? "border-primary bg-primary text-white" : "border-border-strong bg-surface hover:bg-primary-subtle hover:text-primary"}`}
                  >
                    {selected ? "✓ 已选择 · 待确认" : "选择此商品"}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <div className="mt-5">
        <RoutePlaceholder title="推荐解释与比较插槽" description="分项得分、证据引用、被降级商品及护栏说明将在批次 2 完成。">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="font-semibold">{selectedProduct ? `当前已选择 ${selectedProduct}` : "当前尚未选择商品"}</div>
              <div className="mt-1 text-sm text-text-secondary">选择只改变人工上下文，不覆盖模型原始排名。</div>
            </div>
            <div className="flex flex-wrap gap-2">
              <ButtonLink href={`/leads/${customerId}/action?selectedProduct=none`} variant="secondary">不推荐商品</ButtonLink>
              <ButtonLink href={`/leads/${customerId}/action?selectedProduct=${selectedProduct ?? "SKU-2841"}`}>
                确认并进入 AI 行动 →
              </ButtonLink>
            </div>
          </div>
        </RoutePlaceholder>
      </div>
    </div>
  );
}

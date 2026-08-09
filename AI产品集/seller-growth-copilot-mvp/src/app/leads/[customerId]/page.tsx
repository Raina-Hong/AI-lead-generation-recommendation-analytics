import type { Metadata } from "next";
import { Badge, Breadcrumbs, ButtonLink, PageHeader, RoutePlaceholder, ScopeBanner, TaskFlow } from "@/components/ui";
import { customerProfiles, intentResults, leadScores } from "@/data/mock-data";

export const metadata: Metadata = { title: "客户线索详情" };

export function generateStaticParams() {
  return [{ customerId: "C-1048" }];
}

export default async function LeadDetailPage({ params }: PageProps<"/leads/[customerId]">) {
  const { customerId } = await params;
  const profile = customerProfiles.find((item) => item.customerId === customerId) ?? customerProfiles[0];
  const score = leadScores.find((item) => item.customerId === customerId) ?? leadScores[0];
  const intent = intentResults.find((item) => item.customerId === customerId) ?? intentResults[0];

  return (
    <div data-route="lead-detail">
      <Breadcrumbs items={[{ label: "今日线索", href: "/leads" }, { label: "客户线索详情" }]} />
      <PageHeader
        title="客户线索详情"
        description="解释这条线索为什么值得处理、判断有多可靠，以及当前仍有哪些未知信息。"
        actions={<ButtonLink href={`/leads/${customerId}/recommendations`}>查看商品推荐 →</ButtonLink>}
      />
      <TaskFlow customerId={customerId} current={1} />
      <ScopeBanner>本页只建立 P2 信息分区与 Mock 契约绑定；完整时间线、证据反馈和 AI 摘要状态将在批次 2 实现。</ScopeBanner>

      <section className="card mb-5 p-5">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold">{profile.maskedName}</h2>
              <Badge>{customerId}</Badge>
              <Badge tone="warning">待审核</Badge>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-sm text-text-secondary">
              <span>阶段：加购</span><span>·</span><span>最近活跃：18 分钟前</span><span>·</span><span>Demo 脱敏画像</span>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-surface-muted p-4"><div className="text-xs text-text-tertiary">线索评分</div><div className="numeric mt-1 text-2xl font-bold text-primary">{score.score}<span className="text-sm text-text-tertiary"> / 100</span></div></div>
            <div className="rounded-xl border border-border bg-surface-muted p-4"><div className="text-xs text-text-tertiary">主要意图</div><div className="mt-1 font-semibold">{intent.primaryIntent}</div></div>
            <div className="rounded-xl border border-border bg-surface-muted p-4"><div className="text-xs text-text-tertiary">判断置信度</div><div className="mt-1 font-semibold text-success">高置信度</div></div>
          </div>
        </div>
        <div className="mt-5 border-t border-border pt-4 text-xs text-text-tertiary">截断时间 (t0)：2026-08-05 09:00 AEST · 数据更新至同一时点</div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <RoutePlaceholder title="线索评分构成" description="贡献项、分值、Evidence ID 与规则版本共用统一数据契约。">
          <div className="space-y-3">
            {score.contributions.map((item) => (
              <div key={item.label} className="flex items-center justify-between rounded-lg border border-border px-4 py-3">
                <span>{item.label}</span><span className={`numeric font-bold ${item.value >= 0 ? "text-success" : "text-danger"}`}>{item.value >= 0 ? "+" : ""}{item.value}</span>
              </div>
            ))}
          </div>
        </RoutePlaceholder>
        <RoutePlaceholder title="意图与不确定性" description="支持证据、冲突和缺口不会被单一分数掩盖。">
          <div className="space-y-3">
            <div className="rounded-lg bg-success-subtle p-3 text-success">主要意图：{intent.primaryIntent}</div>
            <div className="rounded-lg bg-warning-subtle p-3 text-warning">逻辑冲突：客户仍在比较其他款式</div>
            <p className="text-sm text-text-secondary">{intent.uncertainty}</p>
          </div>
        </RoutePlaceholder>
      </div>

      <div className="mt-5">
        <RoutePlaceholder title="行为时间线与证据缺口" description="本批次保留组件插槽；批次 2 接入完整 t0 前事件与证据抽屉。">
          <div className="grid gap-3 md:grid-cols-3">
            {[
              ["08:42", "加购商品", "EV-20260805-0842"],
              ["08:36", "询问店铺券", "EV-20260805-0836"],
              ["未知", "最终预算与购买时间", "证据缺口"],
            ].map(([time, label, id]) => (
              <div key={id} className="rounded-xl border border-border bg-surface-muted p-4">
                <div className="numeric text-xs text-text-tertiary">{time}</div><div className="mt-1 font-semibold">{label}</div><div className="mt-2 text-xs text-primary">{id}</div>
              </div>
            ))}
          </div>
        </RoutePlaceholder>
      </div>
    </div>
  );
}

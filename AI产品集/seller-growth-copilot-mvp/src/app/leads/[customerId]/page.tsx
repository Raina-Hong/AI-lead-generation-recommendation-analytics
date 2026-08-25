import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EvidenceDrawer } from "@/components/evidence-drawer";
import { Badge, ButtonLink, ScopeBanner } from "@/components/ui";
import { customerProfiles, evidence, intentResults, leadDetails, leadScores, leadTasks } from "@/data/mock-data";
import type { ConfidenceLabel, EvidenceId, LeadStage } from "@/domain/contracts";

export const metadata: Metadata = { title: "客户线索详情" };

const stageLabel: Record<LeadStage, string> = { view: "浏览", click: "点击", cart: "加购", inquiry: "咨询" };
const confidenceLabel: Record<ConfidenceLabel, string> = { high: "高置信度", medium: "中等置信度", low: "低置信度" };

export function generateStaticParams() {
  return leadTasks.map((lead) => ({ customerId: lead.customerId }));
}

function safeReturnPath(value: string | string[] | undefined) {
  if (typeof value !== "string" || !value.startsWith("/leads") || value.startsWith("//")) return "/leads";
  try {
    const parsed = new URL(value, "http://local.test");
    if (parsed.origin !== "http://local.test" || parsed.pathname !== "/leads") return "/leads";
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return "/leads";
  }
}

export default async function LeadDetailPage({ params, searchParams }: PageProps<"/leads/[customerId]">) {
  const [{ customerId }, query] = await Promise.all([params, searchParams]);
  const lead = leadTasks.find((item) => item.customerId === customerId);
  const profile = customerProfiles.find((item) => item.customerId === customerId);
  const score = leadScores.find((item) => item.customerId === customerId);
  const intent = intentResults.find((item) => item.customerId === customerId);
  const detail = leadDetails.find((item) => item.customerId === customerId);
  if (!lead || !profile || !score || !intent || !detail) notFound();

  const returnTo = safeReturnPath(query.returnTo);
  const evidenceId = typeof query.evidenceId === "string" ? query.evidenceId : undefined;
  const selectedEvidence = evidence.find((item) => item.id === evidenceId);
  const detailBaseParams = new URLSearchParams();
  detailBaseParams.set("returnTo", returnTo);
  const closeDrawerHref = `/leads/${customerId}?${detailBaseParams.toString()}`;
  const recommendationsHref = `/leads/${customerId}/recommendations?returnTo=${encodeURIComponent(returnTo)}`;

  function evidenceHref(id: EvidenceId) {
    const next = new URLSearchParams(detailBaseParams);
    next.set("evidenceId", id);
    return `/leads/${customerId}?${next.toString()}`;
  }

  const formula = `${score.contributions.map((item, index) => `${index === 0 ? "" : item.value >= 0 ? "+ " : "− "}${Math.abs(item.value)}`).join(" ")} = ${score.score}`;

  return (
    <>
      <div data-route="lead-detail" className="mx-auto max-w-[1320px]">
        <Link href={returnTo} data-return-leads className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-text-secondary hover:text-primary hover:underline">
          ← 返回今日线索
        </Link>

        <header className="mb-6">
          <nav aria-label="面包屑" className="mb-3 flex items-center gap-2 text-sm text-text-tertiary">
            <Link href={returnTo} className="hover:text-primary">今日线索</Link><span>/</span><span aria-current="page" className="text-text-secondary">客户线索详情</span>
          </nav>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[28px] font-bold leading-9 text-text-primary">客户线索详情</h1>
            <Badge tone="warning">待审核</Badge>
          </div>
        </header>

        <section className="card relative mb-5 overflow-hidden p-6 shadow-sm" aria-labelledby="customer-summary-title">
          <div className="absolute inset-0 bg-gradient-to-br from-surface to-primary-subtle/30" aria-hidden />
          <div className="relative flex flex-col justify-between gap-6 xl:flex-row">
            <div className="flex min-w-0 flex-1 items-start gap-4">
              <div className="flex size-16 shrink-0 items-center justify-center rounded-xl border border-border-strong bg-primary-subtle text-2xl font-bold text-primary" aria-hidden>{lead.maskedName.slice(0, 1)}</div>
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 id="customer-summary-title" className="text-xl font-bold text-text-primary">{profile.maskedName}</h2>
                  <span className="numeric rounded-md border border-border-strong bg-surface px-2 py-1 text-sm text-text-secondary">{customerId}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge>今日第 {String(leadTasks.findIndex((item) => item.id === lead.id) + 1).padStart(2, "0")} 名 · {lead.priority === "high" ? "高" : lead.priority === "medium" ? "中" : "低"}优先级</Badge>
                  <Badge>阶段：{stageLabel[lead.stage]}</Badge>
                  <Badge>活跃：{lead.lastActiveLabel}</Badge>
                  <Badge tone="synthetic">Demo 脱敏画像</Badge>
                </div>
              </div>
            </div>

            <div className="grid flex-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-border-strong bg-surface-muted p-4">
                <div className="text-xs font-semibold text-text-tertiary">线索评分规则版本 {score.version.replace("lead-score-", "")}</div>
                <div className="numeric mt-2 text-2xl font-bold text-primary">{score.score}<span className="text-sm text-text-tertiary"> / 100</span></div>
                <p className="mt-1 text-xs text-text-secondary">仅用于人工处理排序</p>
              </div>
              <div className="rounded-xl border border-border-strong bg-surface-muted p-4">
                <div className="text-xs font-semibold text-text-tertiary">主要意图</div>
                <div className="mt-3 text-base font-bold text-text-primary">{intent.primaryIntent}</div>
              </div>
              <div className="rounded-xl border border-border-strong bg-surface-muted p-4">
                <div className="text-xs font-semibold text-text-tertiary">判断置信度</div>
                <div className="mt-3 flex items-center gap-2 text-base font-bold text-text-primary"><span className="size-2 rounded-full bg-primary" />{confidenceLabel[intent.confidenceLabel]}</div>
              </div>
            </div>
          </div>
          <div className="relative mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-border-strong pt-4 text-xs text-text-tertiary">
            <span>◷ 截断时间 (t0)：2026-08-05 09:00 AEST</span>
            <span>↻ 数据更新至：2026-08-05 09:00 AEST</span>
            <span>ⓘ 分数不是购买概率，也不代表客户一定会购买。</span>
          </div>
        </section>

        <ScopeBanner>
          <strong className="text-text-primary">Prototype / Synthetic / Offline：</strong> 本页全部客户行为、评分和解释均为类型安全的本地 Mock，不连接真实数据库、不调用 GPT，也不会触发客户消息。
        </ScopeBanner>

        <section className="card mb-5 p-5 shadow-sm" aria-labelledby="mock-summary-title">
          <div className="mb-4 flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <div className="flex items-center gap-2">
              <span aria-hidden className="text-lg text-synthetic">✦</span>
              <h2 id="mock-summary-title" className="text-base font-bold text-text-primary">AI 线索摘要</h2>
              <Badge tone="synthetic">固定 Mock / Synthetic</Badge>
              <Badge tone="neutral">未调用模型</Badge>
            </div>
            <div className="flex flex-wrap gap-2">
              {detail.summaryEvidenceIds.map((id) => (
                <Link key={id} href={evidenceHref(id)} className="numeric rounded-md border border-border-strong bg-surface-muted px-2 py-1 text-xs text-text-secondary hover:border-primary hover:text-primary">{id}</Link>
              ))}
            </div>
          </div>
          <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
            <p className="text-sm leading-7 text-text-secondary">{detail.summary}</p>
            <div className="grid gap-3 rounded-xl border border-border-strong bg-surface-muted p-4 sm:grid-cols-3">
              <div><div className="text-xs text-text-tertiary">综合置信度</div><div className="mt-1 font-semibold text-synthetic">{confidenceLabel[detail.overallConfidence]}</div></div>
              <div><div className="text-xs text-text-tertiary">遗留不确定性</div><div className="mt-1 text-sm text-text-secondary">{detail.uncertainty}</div></div>
              <div><div className="text-xs text-text-tertiary">风险提示</div><div className={`mt-1 text-sm font-semibold ${lead.serviceRisk ? "text-danger" : "text-success"}`}>{detail.riskNote}</div></div>
            </div>
          </div>
          <p className="mt-4 border-t border-border pt-3 text-xs text-text-tertiary">固定 Mock 摘要仅压缩现有 Synthetic 证据，不重新计算评分，也不替代意图分类和人工判断。</p>
        </section>

        <div className="mb-5 grid gap-5 xl:grid-cols-12">
          <section className="card overflow-hidden shadow-sm xl:col-span-8" aria-labelledby="score-breakdown-title">
            <div className="flex flex-col justify-between gap-3 border-b border-border-strong p-5 sm:flex-row sm:items-center">
              <h2 id="score-breakdown-title" className="text-base font-bold text-text-primary">线索评分构成</h2>
              <div className="numeric rounded-lg border border-border-strong bg-surface-muted px-3 py-2 text-sm font-bold text-text-primary">{formula}</div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] border-collapse text-left">
                <thead className="border-b border-border-strong bg-surface-muted text-xs font-semibold text-text-tertiary"><tr><th className="px-5 py-3">维度</th><th className="px-5 py-3">触发条件</th><th className="px-5 py-3">贡献</th><th className="px-5 py-3 text-right">Evidence ID</th></tr></thead>
                <tbody className="divide-y divide-border">
                  {score.contributions.map((item) => (
                    <tr key={`${item.dimension}-${item.label}`} className={item.value < 0 ? "bg-danger-subtle/35" : "hover:bg-surface-muted"}>
                      <td className="px-5 py-4 text-sm font-semibold text-text-secondary">{item.dimension}</td>
                      <td className="px-5 py-4 text-sm text-text-primary">{item.label}</td>
                      <td className={`numeric px-5 py-4 font-bold ${item.value >= 0 ? "text-success" : "text-danger"}`}>{item.value >= 0 ? "+" : ""}{item.value}</td>
                      <td className="px-5 py-4 text-right"><Link href={evidenceHref(item.evidenceIds[0])} className="numeric rounded-md bg-surface-muted px-2 py-1 text-xs text-text-secondary hover:text-primary hover:underline">{item.evidenceIds[0]}</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card p-5 shadow-sm xl:col-span-4" aria-labelledby="intent-title">
            <h2 id="intent-title" className="text-base font-bold text-text-primary">意图判断</h2>
            <dl className="mt-5 space-y-4">
              <div className="flex items-center justify-between gap-3"><dt className="text-sm text-text-tertiary">主要意图</dt><dd><Badge tone="success">{intent.primaryIntent} · {confidenceLabel[intent.confidenceLabel]}</Badge></dd></div>
              <div className="flex items-center justify-between gap-3"><dt className="text-sm text-text-tertiary">次要意图</dt><dd><Badge tone="primary">{intent.secondaryIntent} · 中等置信度</Badge></dd></div>
            </dl>
            <div className="mt-5 rounded-xl border border-warning/20 bg-warning-subtle p-4">
              <div className="font-bold text-warning">△ 逻辑冲突</div>
              <p className="mt-2 text-sm leading-6 text-text-secondary">{detail.logicConflict}</p>
            </div>
            <div className="mt-4 rounded-xl border border-border bg-surface-muted p-4">
              <div className="text-xs font-semibold text-text-tertiary">不确定性</div>
              <p className="mt-2 text-sm leading-6 text-text-secondary">{detail.uncertainty}</p>
            </div>
          </section>
        </div>

        <section className="card mb-5 overflow-hidden shadow-sm" aria-labelledby="timeline-title">
          <div className="border-b border-border-strong p-5"><h2 id="timeline-title" className="text-base font-bold text-text-primary">购买前行为时间线</h2><p className="mt-1 text-xs text-text-tertiary">仅展示评分截止时间 t0 之前的 Synthetic Mock 事件。</p></div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-left">
              <thead className="border-b border-border-strong bg-surface-muted text-xs font-semibold text-text-tertiary"><tr><th className="px-4 py-3">事件时间</th><th className="px-4 py-3">类型</th><th className="px-4 py-3">对象</th><th className="px-4 py-3">事件摘要</th><th className="px-4 py-3">Evidence ID</th><th className="px-4 py-3">来源</th><th className="px-4 py-3">贡献</th></tr></thead>
              <tbody className="divide-y divide-border">
                {detail.timeline.map((event) => (
                  <tr key={`${event.evidenceId}-${event.occurredAt}`} className={event.contribution !== null && event.contribution < 0 ? "bg-danger-subtle/35" : "hover:bg-surface-muted"}>
                    <td className="numeric px-4 py-3 text-sm text-text-primary">{event.timeLabel}</td><td className="px-4 py-3 text-sm text-text-primary">{event.typeLabel}</td><td className="numeric px-4 py-3 text-sm text-text-primary">{event.objectLabel}</td><td className="px-4 py-3 text-sm text-text-primary">{event.summary}</td>
                    <td className="px-4 py-3"><Link href={evidenceHref(event.evidenceId)} className="numeric text-xs font-semibold text-primary hover:underline">{event.evidenceId}</Link></td><td className="px-4 py-3 text-sm text-text-secondary">{event.sourceLabel}</td>
                    <td className={`numeric px-4 py-3 font-bold ${event.contribution === null ? "text-text-tertiary" : event.contribution >= 0 ? "text-success" : "text-danger"}`}>{event.contribution === null ? "—" : `${event.contribution >= 0 ? "+" : ""}${event.contribution}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mb-6" aria-labelledby="evidence-gap-title">
          <h2 id="evidence-gap-title" className="mb-3 text-base font-bold text-text-primary">证据与缺口</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { title: "支持证据", items: detail.supportingEvidence, tone: "text-success", symbol: "✓" },
              { title: "反向证据与冲突", items: detail.counterEvidence, tone: "text-warning", symbol: "△" },
              { title: "仍然未知", items: detail.evidenceGaps, tone: "text-text-tertiary", symbol: "?" },
            ].map((group) => (
              <div key={group.title} className="card h-full p-5 shadow-sm">
                <h3 className={`border-b border-border pb-3 font-bold ${group.tone}`}>{group.symbol} {group.title}</h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-text-secondary">{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-col items-end justify-between gap-4 border-t border-border-strong pt-5 sm:flex-row sm:items-center">
          <p className="max-w-3xl text-xs leading-5 text-text-tertiary">进入商品推荐仅跳转到现有 P3 路由骨架，不会自动联系客户、发送消息、发放优惠或执行真实业务动作。</p>
          <ButtonLink href={recommendationsHref}>查看商品推荐 →</ButtonLink>
        </div>
      </div>

      {selectedEvidence ? <EvidenceDrawer evidence={selectedEvidence} closeHref={closeDrawerHref} customerLabel={`${lead.maskedName} · ${lead.customerId}`} /> : null}
    </>
  );
}

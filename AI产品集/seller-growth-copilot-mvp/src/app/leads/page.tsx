import type { Metadata } from "next";
import Link from "next/link";
import { Badge, ButtonLink, KpiCard, PageHeader, ScopeBanner } from "@/components/ui";
import { StatePreview } from "@/components/state-preview";
import { evidence, leadTasks } from "@/data/mock-data";

export const metadata: Metadata = { title: "今日线索" };

const priorityLabel = { high: "高", medium: "中", low: "低" } as const;
const stageLabel = { view: "浏览", click: "点击", cart: "加购", inquiry: "咨询" } as const;
const confidenceLabel = { high: "高置信度", medium: "中置信度", low: "低置信度" } as const;

export default async function LeadsPage({ searchParams }: PageProps<"/leads">) {
  const query = await searchParams;
  const evidenceId = typeof query.evidenceId === "string" ? query.evidenceId : undefined;
  const selectedEvidence = evidence.find((item) => item.id === evidenceId);

  return (
    <>
      <div data-route="leads">
        <PageHeader
          title="今日线索"
          description="依据购买前行为信号，优先处理最值得跟进的客户。"
          eyebrow={<span>2026年8月5日 · 星期三</span>}
          actions={<ButtonLink href="/leads">刷新数据</ButtonLink>}
        />

        <ScopeBanner>
          <strong className="text-text-primary">批次 1 路由骨架：</strong> 当前展示类型安全的本地 Mock 数据，用于检查统一壳层、视觉语义和页面跳转；筛选、排序与状态回写将在后续批次实现。
        </ScopeBanner>

        <section aria-label="任务概览" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard label="待审核" value="12" hint="需要人工查看" />
          <KpiCard label="高优先级" value="3" hint="建议优先处理" tone="danger" />
          <KpiCard label="今日已处理" value="8" hint="已保存决定" tone="success" />
          <KpiCard label="暂缓" value="2" hint="等待后续处理" />
        </section>

        <section className="card mt-5 overflow-hidden" aria-labelledby="lead-table-title">
          <div className="flex flex-col justify-between gap-3 border-b border-border p-4 lg:flex-row lg:items-center">
            <div>
              <h2 id="lead-table-title" className="text-base font-semibold">待审核线索</h2>
              <p className="mt-1 text-xs text-text-tertiary">默认按优先级与最近活跃时间排序</p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-lg border border-border bg-surface-muted px-3 py-2 text-text-secondary">搜索客户或脱敏 ID</span>
              <span className="rounded-lg border border-border bg-surface px-3 py-2 text-text-secondary">状态：待审核</span>
              <span className="rounded-lg border border-border bg-surface px-3 py-2 text-text-secondary">全部优先级</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left">
              <thead className="bg-surface-muted text-xs font-semibold text-text-secondary">
                <tr>
                  <th className="px-4 py-3">优先级</th>
                  <th className="px-4 py-3">客户</th>
                  <th className="px-4 py-3">线索评分</th>
                  <th className="px-4 py-3">主要意图</th>
                  <th className="px-4 py-3">购买阶段</th>
                  <th className="px-4 py-3">关键证据</th>
                  <th className="px-4 py-3">建议动作</th>
                  <th className="px-4 py-3">状态</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {leadTasks.map((lead, index) => (
                  <tr key={lead.id} className="bg-surface hover:bg-primary-subtle/35">
                    <td className="px-4 py-4">
                      <span className={`font-semibold ${lead.priority === "high" ? "text-danger" : lead.priority === "medium" ? "text-warning" : "text-text-secondary"}`}>
                        {String(index + 1).padStart(2, "0")} · {priorityLabel[lead.priority]}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <Link href={`/leads/${lead.customerId}`} className="font-semibold text-text-primary hover:text-primary hover:underline">
                        {lead.maskedName}
                      </Link>
                      <div className="numeric text-xs text-text-tertiary">{lead.customerId}</div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="numeric font-bold">{lead.priorityScore}</div>
                      <div className="mt-1 h-1.5 w-20 overflow-hidden rounded-full bg-border">
                        <div className={`h-full rounded-full ${lead.priority === "high" ? "bg-danger" : "bg-warning"}`} style={{ width: `${lead.priorityScore}%` }} />
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="font-medium">{lead.primaryIntent}</div>
                      <Badge tone={lead.confidence === "high" ? "success" : "warning"}>{confidenceLabel[lead.confidence]}</Badge>
                    </td>
                    <td className="px-4 py-4">{stageLabel[lead.stage]}</td>
                    <td className="px-4 py-4">
                      <Link
                        href={`/leads?evidenceId=${lead.evidenceIds[0]}`}
                        className="font-medium text-primary hover:underline"
                      >
                        {lead.evidenceIds[0]}
                      </Link>
                    </td>
                    <td className="px-4 py-4 text-text-secondary">{lead.suggestedAction}</td>
                    <td className="px-4 py-4"><Badge tone="warning">待审核</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-text-tertiary">
            <span>本批次展示 3 / 12 条 Mock 线索</span>
            <ButtonLink href={`/leads/${leadTasks[0].customerId}`} variant="ghost">进入首条线索 →</ButtonLink>
          </div>
        </section>

        <StatePreview />
      </div>

      {evidenceId ? (
        <div className="fixed inset-0 z-50 bg-text-primary/15" aria-hidden={!selectedEvidence}>
          <aside className="absolute inset-y-0 right-0 w-full max-w-[420px] overflow-y-auto border-l border-border bg-surface p-6 shadow-2xl" aria-label="关键证据">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <Badge tone="synthetic">合成演示证据</Badge>
                <h2 className="mt-3 text-xl font-semibold">关键证据</h2>
                <p className="numeric mt-1 text-xs text-text-tertiary">{evidenceId}</p>
              </div>
              <Link href="/leads" aria-label="关闭关键证据" className="flex size-9 items-center justify-center rounded-lg border border-border text-lg text-text-secondary hover:bg-surface-muted">×</Link>
            </div>
            {selectedEvidence ? (
              <div className="mt-5 space-y-5">
                <div>
                  <div className="text-xs font-semibold text-text-tertiary">证据主张</div>
                  <p className="mt-1 text-base font-semibold text-text-primary">{selectedEvidence.claim}</p>
                </div>
                <dl className="grid grid-cols-[100px_1fr] gap-y-3 text-sm">
                  <dt className="text-text-tertiary">发生时间</dt><dd>{selectedEvidence.occurredAt}</dd>
                  <dt className="text-text-tertiary">数据来源</dt><dd>{selectedEvidence.source}</dd>
                  <dt className="text-text-tertiary">截点安全</dt><dd className="text-success">✓ t0 之前</dd>
                  <dt className="text-text-tertiary">数据身份</dt><dd>synthetic demo</dd>
                </dl>
                <div className="rounded-xl border border-primary/15 bg-primary-subtle p-4 text-sm text-text-secondary">
                  此抽屉仅验证路由查询参数与壳层样式，完整证据链交互属于后续批次。
                </div>
              </div>
            ) : (
              <p className="mt-5 text-sm text-text-secondary">未找到该证据，原列表仍保持可用。</p>
            )}
          </aside>
        </div>
      ) : null}
    </>
  );
}

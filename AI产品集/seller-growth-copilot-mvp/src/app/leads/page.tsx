import type { Metadata } from "next";
import { Suspense } from "react";
import { ButtonLink, KpiCard, ScopeBanner } from "@/components/ui";
import { LeadWorkbench } from "@/components/lead-workbench";
import { PageLoading } from "@/components/page-states";
import { evidence, leadTasks } from "@/data/mock-data";

export const metadata: Metadata = { title: "今日线索" };

export default function LeadsPage() {
  return (
    <div data-route="leads" className="mx-auto max-w-[1240px]">
      <header className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="text-[28px] font-bold leading-9 tracking-[-0.01em] text-text-primary">今日线索</h1>
            <span className="text-sm font-semibold text-text-secondary">2026年8月5日 · 星期三</span>
          </div>
          <p className="mt-1 text-sm text-text-secondary">根据购买前行为信号，优先处理最值得跟进的客户。</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-text-tertiary">更新于 09:00</span>
          <ButtonLink href="/leads" variant="secondary">↻ 刷新数据</ButtonLink>
        </div>
      </header>

      <section aria-label="任务概览" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="待审核" value="12" hint="需要人工查看" />
        <KpiCard label="高优先级" value="3" hint="建议优先处理" tone="danger" />
        <KpiCard label="今日已处理" value="8" hint="Synthetic Mock 概览" tone="success" />
        <KpiCard label="暂缓" value="2" hint="Synthetic Mock 概览" />
      </section>

      <div className="mt-5">
        <ScopeBanner>
          <strong className="text-text-primary">Batch 2 · Prototype：</strong> 12 条线索、筛选结果、评分与证据均为本地 Synthetic Mock；不连接真实数据库，不调用模型，也不会发送客户消息。
        </ScopeBanner>
      </div>

      <Suspense fallback={<PageLoading label="正在载入今日线索工作台" />}>
        <LeadWorkbench leads={leadTasks} evidenceRecords={evidence} />
      </Suspense>
    </div>
  );
}

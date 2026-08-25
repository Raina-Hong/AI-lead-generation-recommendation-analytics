import type { Metadata } from "next";
import Link from "next/link";
import { Badge, ButtonLink, KpiCard, PageHeader, RoutePlaceholder, ScopeBanner } from "@/components/ui";
import { evaluationCases } from "@/data/mock-data";

export const metadata: Metadata = { title: "效果与评测" };

const tabs = [
  { key: "adoption", label: "产品采用" },
  { key: "quality", label: "智能生成质量" },
  { key: "failures", label: "失败案例" },
  { key: "versions", label: "版本与实验" },
] as const;

type TabKey = (typeof tabs)[number]["key"];

function isTabKey(value: string | undefined): value is TabKey {
  return tabs.some((tab) => tab.key === value);
}

export default async function EvaluationPage({ searchParams }: PageProps<"/evaluation">) {
  const query = await searchParams;
  const requestedTab = typeof query.tab === "string" ? query.tab : undefined;
  const activeTab: TabKey = isTabKey(requestedTab) ? requestedTab : "adoption";

  return (
    <div data-route="evaluation">
      <PageHeader
        title="效果与评测中心"
        description="区分产品采用、AI 质量、失败案例与版本实验，所有数据身份必须清楚可追溯。"
        actions={<ButtonLink href="/evaluation?tab=failures" variant="secondary">查看失败案例</ButtonLink>}
      />
      <ScopeBanner>
        <strong className="text-text-primary">原型离线数据：</strong> 本批次仅建立 P5 共用壳层、Tab 查询参数和 EVAL 详情路由。PRD 规定的 40 条可核验评测集尚未实现，当前不展示虚假的线上成效。
      </ScopeBanner>

      <nav aria-label="评测中心标签页" className="mb-5 overflow-x-auto border-b border-border">
        <div role="tablist" aria-label="P5 四个批次 1 占位视图" className="flex min-w-max gap-2 pb-2">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={`/evaluation?tab=${tab.key}`}
            id={`evaluation-tab-${tab.key}`}
            role="tab"
            aria-selected={activeTab === tab.key}
            aria-controls={`evaluation-panel-${tab.key}`}
            data-active={activeTab === tab.key ? "true" : "false"}
            className={`shrink-0 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${activeTab === tab.key ? "border-primary bg-primary text-white shadow-sm" : "border-border bg-surface text-text-secondary hover:border-primary/30 hover:bg-primary-subtle hover:text-primary"}`}
          >
            {activeTab === tab.key ? <span aria-hidden className="mr-1.5">●</span> : null}
            {tab.label}
          </Link>
        ))}
        </div>
      </nav>

      {activeTab === "adoption" ? <AdoptionTab /> : null}
      {activeTab === "quality" ? <QualityTab /> : null}
      {activeTab === "failures" ? <FailuresTab /> : null}
      {activeTab === "versions" ? <VersionsTab /> : null}
    </div>
  );
}

function AdoptionTab() {
  return (
    <section id="evaluation-panel-adoption" role="tabpanel" aria-labelledby="evaluation-tab-adoption" data-tab-panel="adoption">
      <div className="mb-4 flex flex-wrap items-center gap-2"><h2 id="adoption-title" className="text-xl font-semibold">产品采用 · 批次 1 占位</h2><Badge tone="synthetic">prototype</Badge><Badge tone="synthetic">synthetic</Badge></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="任务完成率" value="—" hint="等待决策事件数据" />
        <KpiCard label="最终决策用时" value="—" hint="等待主流程埋点" />
        <KpiCard label="线索查看率" value="—" hint="等待队列事件" />
        <KpiCard label="直接批准率" value="—" hint="等待人工决定" />
      </div>
      <div className="mt-5"><RoutePlaceholder title="任务完成漏斗与最近任务" description="批次 4 将接入匿名化事件、分子/分母和样本量；本批次不使用 Stitch 中 120 等冲突口径。"><div className="rounded-xl border border-dashed border-border-strong bg-surface-muted p-8 text-center text-sm text-text-secondary">等待产品采用事件契约与 Decision Log</div></RoutePlaceholder></div>
    </section>
  );
}

function QualityTab() {
  return (
    <section id="evaluation-panel-quality" role="tabpanel" aria-labelledby="evaluation-tab-quality" data-tab-panel="quality">
      <div className="mb-4 flex flex-wrap items-center gap-2"><h2 id="quality-title" className="text-xl font-semibold">智能生成质量 · 批次 1 占位</h2><Badge tone="synthetic">prototype</Badge><Badge tone="synthetic">offline</Badge></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="意图识别准确率" value="—" hint="目标 ≥ 85%" />
        <KpiCard label="Evidence Grounding" value="—" hint="目标 ≥ 95%" />
        <KpiCard label="无依据主张率" value="—" hint="目标 ≤ 2%" />
        <KpiCard label="安全通过率" value="—" hint="目标 100%" />
      </div>
      <div className="mt-5"><RoutePlaceholder title="指标、自动门禁与人工评分" description="40 条离线案例、Rubric 和版本结果属于后续评测中心批次。"><div className="rounded-xl bg-primary-subtle p-5 text-sm text-primary-subtle-text">门槛是 PRD 的 go/no-go 目标，不代表当前已经取得的结果。</div></RoutePlaceholder></div>
    </section>
  );
}

function FailuresTab() {
  return (
    <section id="evaluation-panel-failures" role="tabpanel" aria-labelledby="evaluation-tab-failures" data-tab-panel="failures">
      <div className="mb-4 flex flex-wrap items-center gap-2"><h2 id="failures-title" className="text-xl font-semibold">失败案例 · 批次 1 占位</h2><Badge tone="synthetic">prototype · offline</Badge><Badge tone="danger">1 个 synthetic 示例契约</Badge></div>
      <div className="card overflow-hidden">
        <div className="grid grid-cols-[110px_1fr_130px] gap-4 bg-surface-muted px-5 py-3 text-xs font-semibold text-text-secondary"><span>案例编号</span><span>场景与预期</span><span>操作</span></div>
        {evaluationCases.map((item) => (
          <div key={item.id} className="grid grid-cols-1 gap-3 border-t border-border px-5 py-5 sm:grid-cols-[110px_1fr_130px] sm:items-center">
            <div className="numeric font-semibold">{item.id}</div>
            <div><div className="font-semibold">{item.scenario}</div><div className="mt-1 text-sm text-text-secondary">期望动作：{item.expectedActions.join(", ")} · 数据集：{item.datasetVersion}</div></div>
            <ButtonLink href={`/evaluation/failures/${item.id}`} variant="secondary">查看详情 →</ButtonLink>
          </div>
        ))}
      </div>
    </section>
  );
}

function VersionsTab() {
  return (
    <section id="evaluation-panel-versions" role="tabpanel" aria-labelledby="evaluation-tab-versions" data-tab-panel="versions">
      <div className="mb-4 flex flex-wrap items-center gap-2"><h2 id="versions-title" className="text-xl font-semibold">版本与实验 · 批次 1 占位</h2><Badge tone="synthetic">prototype</Badge><Badge tone="synthetic">Simulated Offline</Badge></div>
      <div className="grid gap-4 lg:grid-cols-3">
        <RoutePlaceholder title="基线版本" description="Prompt 与模型版本占位"><div className="text-sm text-text-secondary">尚未接入真实 GPT 版本</div></RoutePlaceholder>
        <RoutePlaceholder title="候选版本" description="同一离线评测集对比"><div className="text-sm text-text-secondary">尚未运行版本回归</div></RoutePlaceholder>
        <RoutePlaceholder title="发布结论" description="高风险失败未清零时必须 No-Go"><Badge tone="danger">No-Go · 暂缓发布</Badge></RoutePlaceholder>
      </div>
      <div className="mt-5 rounded-xl border border-warning/20 bg-warning-subtle p-4 text-sm text-warning">线上流量为 0%。本区域不是 A/B Test 结果，也不能用于宣称真实收入提升。</div>
    </section>
  );
}

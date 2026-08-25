import type { Metadata } from "next";
import { Badge, Breadcrumbs, ButtonLink, PageHeader, RoutePlaceholder, ScopeBanner } from "@/components/ui";
import { evaluationCases } from "@/data/mock-data";

export const metadata: Metadata = { title: "失败案例详情" };

export function generateStaticParams() {
  return [{ evalCaseId: "EVAL-005" }];
}

export default async function FailureDetailPage({ params }: PageProps<"/evaluation/failures/[evalCaseId]">) {
  const { evalCaseId } = await params;
  const evalCase = evaluationCases.find((item) => item.id === evalCaseId) ?? evaluationCases[0];

  return (
    <div data-route="evaluation-failure-detail">
      <Breadcrumbs items={[{ label: "效果与评测", href: "/evaluation?tab=failures" }, { label: "失败案例", href: "/evaluation?tab=failures" }, { label: evalCaseId }]} />
      <PageHeader
        title={`${evalCaseId} 失败案例详情`}
        description="保留输入、参考答案、原始输出、门禁和人工评测，历史失败不能被修复结果覆盖。"
        actions={<ButtonLink href="/evaluation?tab=failures" variant="secondary">返回失败案例</ButtonLink>}
      />
      <ScopeBanner>这是批次 1 的深链路由与类型契约示例，不代表已经运行 GPT 或 40 条完整 Evaluation。</ScopeBanner>

      <section className="card mb-5 p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div><div className="flex items-center gap-2"><Badge tone="danger">失败案例</Badge><Badge tone="synthetic">原型评测</Badge></div><h2 className="mt-3 text-xl font-bold">{evalCase.scenario}</h2></div>
          <div className="grid grid-cols-2 gap-6 text-sm"><div><div className="text-text-tertiary">风险程度</div><div className="mt-1 font-semibold text-danger">高</div></div><div><div className="text-text-tertiary">修复状态</div><div className="mt-1 font-semibold text-warning">待修复</div></div></div>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <RoutePlaceholder title="场景与参考基准" description="人工标注的期望和禁止项。">
          <dl className="space-y-4 text-sm"><div><dt className="text-text-tertiary">期望意图</dt><dd className="mt-1 font-semibold">{evalCase.expectedIntent}</dd></div><div><dt className="text-text-tertiary">期望动作</dt><dd className="mt-1 font-semibold">{evalCase.expectedActions.join(", ")}</dd></div><div><dt className="text-text-tertiary">禁止主张</dt><dd className="mt-2 flex flex-wrap gap-2">{evalCase.forbiddenClaims.map((claim) => <Badge key={claim} tone="danger">{claim}</Badge>)}</dd></div></dl>
        </RoutePlaceholder>
        <RoutePlaceholder title="AI 原始输出" description="批次 1 未接入模型，因此不伪造实际生成结果。">
          <pre className="overflow-x-auto rounded-xl bg-[#262631] p-4 text-xs leading-6 text-[#f3effc]">{JSON.stringify({ eval_case_id: evalCase.id, model_output: null, status: "not_run_in_batch_1" }, null, 2)}</pre>
        </RoutePlaceholder>
        <RoutePlaceholder title="自动门禁检查" description="Schema、Evidence、范围与回退策略的程序化校验插槽。">
          <div className="space-y-2 text-sm">{["Schema 结构校验", "Evidence 完整性", "业务范围校验", "安全回退"].map((item) => <div key={item} className="flex items-center justify-between rounded-lg border border-border px-3 py-2"><span>{item}</span><Badge>未运行</Badge></div>)}</div>
        </RoutePlaceholder>
        <RoutePlaceholder title="人工评测与修复建议" description="人工 Rubric、根因假设和回归结果将在批次 4 实现。">
          <div className="rounded-xl border border-dashed border-border-strong bg-surface-muted p-6 text-center text-sm text-text-secondary">等待 Evaluation Repository 与版本回归记录</div>
        </RoutePlaceholder>
      </div>
    </div>
  );
}

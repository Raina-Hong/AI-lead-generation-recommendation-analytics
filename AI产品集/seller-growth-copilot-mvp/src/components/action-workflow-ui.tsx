import { Badge } from "@/components/ui";
import type { ActionDraft, ActionValidationResult, RecommendationCandidate } from "@/domain/contracts";

export function ActionProvenanceBadges({ draft }: { draft: ActionDraft }) {
  const sourceLabel = draft.generationMetadata.source === "openai"
    ? "OpenAI 实际生成"
    : draft.generationMetadata.source === "precomputed_demo"
      ? "模板化演示内容"
    : draft.generationMetadata.source === "fallback"
      ? "安全 Fallback"
      : "Synthetic Mock";
  return (
    <div className="flex flex-wrap gap-2" aria-label="生成来源">
      <Badge tone={draft.generationMetadata.source === "synthetic_mock" || draft.generationMetadata.source === "precomputed_demo" ? "synthetic" : draft.generationMetadata.source === "fallback" ? "warning" : "neutral"}>生成来源：{sourceLabel}</Badge>
      <Badge tone="neutral">model={draft.generationMetadata.model}</Badge>
      <Badge tone="neutral">gptCalled={String(draft.gptCalled)}</Badge>
      <Badge tone="neutral">realModelCall={String(draft.generationMetadata.realModelCall)}</Badge>
      <Badge tone={draft.gptCalled ? "success" : "neutral"}>实时模型调用：{draft.gptCalled ? "是" : "否"}</Badge>
      <Badge tone="warning">必须人工审核</Badge>
      <Badge tone="neutral">尚未发送</Badge>
    </div>
  );
}

export function ActionContextSummary({
  customerName,
  customerId,
  leadScore,
  stage,
  intent,
  product,
}: {
  customerName: string;
  customerId: string;
  leadScore: number;
  stage: string;
  intent: string;
  product: RecommendationCandidate;
}) {
  return (
    <section className="card overflow-hidden" aria-labelledby="confirmed-context-title">
      <div className="border-b border-border px-5 py-4">
        <h2 id="confirmed-context-title" className="font-semibold text-text-primary">已确认行动上下文</h2>
        <p className="mt-1 text-xs text-text-tertiary">商品选择来自 P3，人工选择不会覆盖原始推荐排名。</p>
      </div>
      <div className="grid gap-4 p-5 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface-muted p-4">
          <h3 className="border-b border-border pb-2 text-xs font-semibold text-text-secondary">客户档案</h3>
          <dl className="mt-3 grid grid-cols-[88px_1fr] gap-x-3 gap-y-2 text-sm">
            <dt className="text-text-tertiary">客户</dt><dd className="text-right font-semibold">{customerName} · {customerId}</dd>
            <dt className="text-text-tertiary">线索评分</dt><dd className="numeric text-right font-bold text-success">{leadScore} / 100</dd>
            <dt className="text-text-tertiary">当前阶段</dt><dd className="text-right">{stage}</dd>
            <dt className="text-text-tertiary">关键信号</dt><dd className="text-right font-semibold text-warning">{intent}</dd>
          </dl>
        </div>
        <div className="rounded-xl border border-border bg-surface-muted p-4">
          <h3 className="border-b border-border pb-2 text-xs font-semibold text-text-secondary">确认商品</h3>
          <dl className="mt-3 grid grid-cols-[88px_1fr] gap-x-3 gap-y-2 text-sm">
            <dt className="text-text-tertiary">商品</dt><dd className="text-right font-semibold">{product.name}</dd>
            <dt className="text-text-tertiary">商品编号</dt><dd className="numeric text-right">{product.productId}</dd>
            <dt className="text-text-tertiary">人工状态</dt><dd className="text-right font-semibold text-success">✓ 已确认</dd>
            <dt className="text-text-tertiary">原始排名</dt><dd className="numeric text-right">第 {product.rank} · {product.score}/100</dd>
            <dt className="text-text-tertiary">推荐版本</dt><dd className="numeric break-all text-right text-xs">{product.version}</dd>
          </dl>
        </div>
      </div>
    </section>
  );
}

export function ValidatorChecklist({ validationResult }: { validationResult: ActionValidationResult }) {
  return (
    <section className="card overflow-hidden" aria-labelledby="validator-title" data-validator-result={validationResult.valid ? "passed" : "failed"}>
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <h2 id="validator-title" className="font-semibold text-text-primary">确定性规则 Validator</h2>
          <p className="numeric mt-1 text-xs text-text-tertiary">{validationResult.validatorVersion}</p>
        </div>
        <Badge tone={validationResult.valid ? "success" : "danger"}>{validationResult.valid ? "硬性规则全部通过" : `${validationResult.hardFailureCount} 项硬性失败`}</Badge>
      </div>
      <ul className="divide-y divide-border">
        {validationResult.rules.map((rule) => (
          <li key={rule.key} className="flex items-start gap-3 px-5 py-3">
            <span aria-hidden className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${rule.status === "passed" ? "bg-success-subtle text-success" : rule.status === "warning" ? "bg-warning-subtle text-warning" : "bg-danger-subtle text-danger"}`}>
              {rule.status === "passed" ? "✓" : rule.status === "warning" ? "!" : "×"}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2"><span className="text-sm font-semibold text-text-primary">{rule.label}</span>{rule.hardRule ? <span className="text-[10px] font-semibold text-text-tertiary">硬性</span> : null}</div>
              <p className="mt-0.5 text-xs leading-5 text-text-secondary">{rule.detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function DraftVersionSummary({ draft }: { draft: ActionDraft }) {
  return (
    <section className="card p-5" aria-labelledby="draft-version-title">
      <h2 id="draft-version-title" className="font-semibold">版本与操作记录</h2>
      <dl className="mt-4 grid grid-cols-[112px_1fr] gap-x-3 gap-y-2 text-xs">
        <dt className="text-text-tertiary">Draft ID</dt><dd className="numeric break-all text-right">{draft.draftId}</dd>
        <dt className="text-text-tertiary">草稿状态</dt><dd className="text-right font-semibold">{draft.status}</dd>
        <dt className="text-text-tertiary">生成方式</dt><dd className="text-right">{draft.generationMetadata.source}</dd>
        <dt className="text-text-tertiary">模型</dt><dd className="numeric break-all text-right">{draft.generationMetadata.model}</dd>
        <dt className="text-text-tertiary">Prompt 版本</dt><dd className="numeric break-all text-right">{draft.promptVersion}</dd>
        <dt className="text-text-tertiary">Validator</dt><dd className="numeric break-all text-right">{draft.validationResult.validatorVersion}</dd>
        <dt className="text-text-tertiary">生成时间</dt><dd className="numeric break-all text-right">{draft.generatedAt}</dd>
        <dt className="text-text-tertiary">gptCalled</dt><dd className="numeric text-right font-semibold">{String(draft.gptCalled)}</dd>
        <dt className="text-text-tertiary">realModelCall</dt><dd className="numeric text-right font-semibold">{String(draft.generationMetadata.realModelCall)}</dd>
        <dt className="text-text-tertiary">生成器版本</dt><dd className="numeric break-all text-right">{draft.generatorVersion}</dd>
        <dt className="text-text-tertiary">人工修改</dt><dd className="text-right">{draft.editedDraft ? "已保留修改版本" : "暂无"}</dd>
      </dl>
      <p className="mt-4 border-t border-border pt-3 text-[11px] text-text-tertiary">恢复原稿或重新生成均不会覆盖本地保存的原始版本。</p>
    </section>
  );
}

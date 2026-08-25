import Link from "next/link";
import type { Evidence } from "@/domain/contracts";
import { Badge } from "@/components/ui";

export function EvidenceDrawer({
  evidence,
  closeHref,
  customerLabel,
}: {
  evidence: Evidence;
  closeHref: string;
  customerLabel?: string;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 top-16 z-50 bg-text-primary/15" data-evidence-overlay>
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="evidence-drawer-title"
        className="absolute inset-y-0 right-0 flex w-full max-w-[420px] flex-col border-l border-border-strong bg-surface shadow-2xl"
      >
        <header className="flex items-start justify-between border-b border-border-strong p-5">
          <div>
            <div className="mb-2 flex flex-wrap gap-2">
              <Badge tone="synthetic">Synthetic Mock</Badge>
              <Badge tone="success">已验证 · t0 前</Badge>
            </div>
            <h2 id="evidence-drawer-title" className="text-xl font-bold text-text-primary">关键证据</h2>
            <p className="numeric mt-1 text-xs text-text-tertiary">{evidence.id}</p>
          </div>
          <Link
            href={closeHref}
            aria-label="关闭关键证据"
            className="flex size-9 items-center justify-center rounded-full border border-border text-xl text-text-secondary hover:bg-surface-muted"
          >
            ×
          </Link>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          <section>
            <p className="text-xs font-semibold text-text-tertiary">{evidence.categoryLabel}</p>
            <h3 className="mt-1 text-base font-bold text-text-primary">{evidence.title}</h3>
            {customerLabel ? <p className="mt-1 text-sm text-text-secondary">{customerLabel}</p> : null}
          </section>

          <section aria-labelledby="raw-event-title">
            <h3 id="raw-event-title" className="mb-3 text-xs font-bold uppercase tracking-[0.08em] text-text-secondary">原始事件详情</h3>
            <dl className="grid grid-cols-[92px_1fr] gap-x-4 gap-y-3 text-sm">
              <dt className="text-text-tertiary">事件类型</dt><dd className="text-right text-text-primary">{evidence.eventType}</dd>
              <dt className="text-text-tertiary">对象</dt><dd className="text-right text-text-primary">{evidence.objectLabel}</dd>
              <dt className="text-text-tertiary">发生时间</dt><dd className="numeric text-right text-text-primary">{evidence.occurredAt.replace("T", " ")}</dd>
              <dt className="text-text-tertiary">数据来源</dt><dd className="text-right text-text-primary">{evidence.sourceLabel}</dd>
              <dt className="text-text-tertiary">原始记录 ID</dt><dd className="numeric text-right text-text-primary">{evidence.rawRecordId}</dd>
              <dt className="text-text-tertiary">当前状态</dt><dd className="text-right text-text-primary">{evidence.stateAtCutoff}</dd>
            </dl>
          </section>

          <section className="rounded-xl border border-primary/15 bg-primary-subtle p-4" aria-labelledby="system-explanation-title">
            <div className="flex items-center gap-2">
              <span aria-hidden className="text-primary">✦</span>
              <h3 id="system-explanation-title" className="font-semibold text-primary">系统解释 · 固定 Mock</h3>
            </div>
            <p className="mt-2 text-sm leading-6 text-text-secondary">{evidence.systemInterpretation}</p>
            <div className="mt-3 border-t border-primary/10 pt-3 text-xs text-text-tertiary">
              用于线索评分 → <strong className={evidence.scoreSignal.includes("负向") || evidence.scoreSignal.includes("风险") ? "text-danger" : "text-success"}>{evidence.scoreSignal}</strong>
            </div>
            <p className="mt-2 text-[11px] text-text-tertiary">系统解释仅辅助审核，不代表客户最终意图，也不是模型实时输出。</p>
          </section>

          <section aria-labelledby="traceability-title">
            <h3 id="traceability-title" className="mb-3 text-xs font-bold text-text-secondary">证据可追溯性</h3>
            <ul className="space-y-2">
              {evidence.traceability.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-text-primary">
                  <span aria-hidden className="mt-0.5 text-success">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-border-strong bg-surface p-5">
          <Link href={closeHref} className="rounded-lg border border-border-strong px-4 py-2 text-sm font-semibold text-text-primary hover:bg-surface-muted">
            关闭
          </Link>
          <span className="text-right text-xs text-text-tertiary">Synthetic Mock 原始记录<br />仅用于本地路由验证</span>
        </footer>
      </aside>
    </div>
  );
}

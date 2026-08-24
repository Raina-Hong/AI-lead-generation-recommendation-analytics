"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ActionContextSummary, ActionProvenanceBadges, ValidatorChecklist } from "@/components/action-workflow-ui";
import { EvidenceDrawer } from "@/components/evidence-drawer";
import { PageEmpty, PageLoading } from "@/components/page-states";
import { Badge, ButtonLink } from "@/components/ui";
import { loadActionDraft, loadSellerDecision, saveActionDraft, saveSellerDecision } from "@/data/action-local-repository";
import { isFutureSchedule, scheduleForMode, type ActionScheduleMode } from "@/domain/action-scheduling";
import { confirmationIdentityIsValid } from "@/domain/confirmation-gate";
import type {
  ActionDraft,
  AllowedActionSet,
  CustomerId,
  DraftId,
  Evidence,
  IntentResult,
  LeadScoreResult,
  LeadTask,
  RecommendationCandidate,
  RecommendationSet,
  SellerDecision,
} from "@/domain/contracts";

function formatLocalTime(value: string) {
  return new Date(value).toLocaleString("zh-CN", { hour12: false });
}

export function ActionConfirmWorkspace({
  customerId,
  draftId,
  lead,
  intent,
  leadScore,
  product,
  recommendationSet,
  allowedActionSet,
  evidence,
  returnTo,
}: {
  customerId: CustomerId;
  draftId: DraftId;
  lead: LeadTask;
  intent: IntentResult;
  leadScore: LeadScoreResult;
  product: RecommendationCandidate;
  recommendationSet: RecommendationSet;
  allowedActionSet: AllowedActionSet;
  evidence: Evidence[];
  returnTo: string;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [hydrated, setHydrated] = useState(false);
  const [draft, setDraft] = useState<ActionDraft | null>(null);
  const [decision, setDecision] = useState<SellerDecision | null>(null);
  const [channel, setChannel] = useState("");
  const [sendTimeChoice, setSendTimeChoice] = useState<ActionScheduleMode | "">("");
  const [scheduledFor, setScheduledFor] = useState<string | null>(null);
  const [checkedItems, setCheckedItems] = useState<string[]>([]);
  const [saveError, setSaveError] = useState("");
  const [isRevalidating, setIsRevalidating] = useState(true);
  const selectedEvidence = evidence.find((item) => item.id === searchParams.get("evidenceId"));

  const confirmationItems = useMemo(() => [
    `我已确认发送对象为${lead.maskedName}｜${customerId}`,
    `我已确认关联商品为${product.name}｜${product.productId}`,
    "我已确认最终消息与人工批准版本一致",
    "我已确认消息中没有未经验证的具体优惠承诺",
    "我已确认当前操作只保存行动决策",
    "我已检查所选择的触达渠道和保存的 ISO 计划时间",
  ], [customerId, lead.maskedName, product.name, product.productId]);

  function draftWithFinalDecision(storedDraft: ActionDraft, storedDecision: SellerDecision) {
    const finalDraft = storedDecision.finalDraft;
    return {
      ...storedDraft,
      ...finalDraft,
      editedDraft: storedDecision.decision === "edited_and_approved" ? finalDraft : null,
    } satisfies ActionDraft;
  }

  async function runTrustedValidation(candidate: ActionDraft) {
    try {
      const response = await fetch("/api/actions/validate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ customerId, selectedProductId: product.productId, draft: candidate }),
      });
      const payload = await response.json() as { validationResult?: ActionDraft["validationResult"]; error?: { message?: string } };
      if (!payload.validationResult) throw new Error(payload.error?.message ?? "可信重验证不可用。");
      const next = { ...candidate, validationResult: payload.validationResult };
      saveActionDraft(next);
      setDraft(next);
      setSaveError(payload.validationResult.valid ? "" : "当前可信上下文重验证失败，不能保存批准决定。请返回草稿页修改或重新生成。");
      return next;
    } catch {
      setSaveError("无法完成服务端可信重验证；确认入口已关闭，请返回草稿页重试。");
      return null;
    }
  }

  useEffect(() => {
    const restoreTimer = window.setTimeout(async () => {
      const storedDraft = loadActionDraft(draftId);
      const storedDecision = loadSellerDecision(draftId);
      setDecision(storedDecision);
      if (storedDecision?.selectedChannel) setChannel(storedDecision.selectedChannel);
      if (storedDecision?.scheduleMode) setSendTimeChoice(storedDecision.scheduleMode);
      if (storedDecision?.scheduledFor) setScheduledFor(storedDecision.scheduledFor);
      setCheckedItems(storedDecision?.confirmationItems ?? []);
      const identitiesMatch = confirmationIdentityIsValid({
        draft: storedDraft,
        decision: storedDecision,
        customerId,
        productId: product.productId,
        draftId,
      });
      if (identitiesMatch && storedDraft && storedDecision) await runTrustedValidation(draftWithFinalDecision(storedDraft, storedDecision));
      else setDraft(null);
      setIsRevalidating(false);
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(restoreTimer);
  // Re-run only when route identity changes; the save handler performs the second required validation.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerId, draftId, product.productId]);

  function updateHref(changes: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(changes).forEach(([key, value]) => {
      if (value === null) next.delete(key);
      else next.set(key, value);
    });
    return `${pathname}?${next.toString()}`;
  }

  const actionParams = new URLSearchParams({ selectedProduct: product.productId, returnTo, draftId });
  const actionHref = `/leads/${customerId}/action?${actionParams.toString()}`;
  const selectedChannel = channel === "in_app_draft" ? "in_app_draft" : null;
  const approvalValid = confirmationIdentityIsValid({ draft, decision, customerId, productId: product.productId, draftId });
  const allItemsChecked = confirmationItems.every((item) => checkedItems.includes(item));
  const canSave = Boolean(draft?.validationResult.valid && approvalValid && selectedChannel && isFutureSchedule(scheduledFor, new Date()) && allItemsChecked && !isRevalidating);

  function persistExecutionSettings(nextChannel: string, nextMode: ActionScheduleMode | "", nextSchedule: string | null, nextCheckedItems: string[]) {
    if (!decision) return;
    const channelValue = nextChannel === "in_app_draft" ? "in_app_draft" : null;
    const updated: SellerDecision = { ...decision, selectedChannel: channelValue, scheduleMode: nextMode || null, scheduledFor: nextSchedule, confirmationItems: nextCheckedItems };
    saveSellerDecision(updated);
    setDecision(updated);
  }

  function handleChannel(value: string) {
    setChannel(value);
    persistExecutionSettings(value, sendTimeChoice, scheduledFor, checkedItems);
  }

  function handleSendTime(value: string) {
    const mode = value === "immediate_plan" || value === "later_plan" ? value : "";
    const nextSchedule = mode ? scheduleForMode(mode, new Date()) : null;
    setSendTimeChoice(mode);
    setScheduledFor(nextSchedule);
    setSaveError("");
    persistExecutionSettings(channel, mode, nextSchedule, checkedItems);
  }

  function toggleConfirmation(item: string) {
    const next = checkedItems.includes(item) ? checkedItems.filter((current) => current !== item) : [...checkedItems, item];
    setCheckedItems(next);
    persistExecutionSettings(channel, sendTimeChoice, scheduledFor, next);
  }

  async function saveDecision() {
    if (!draft || !decision || !canSave || !selectedChannel || !scheduledFor) {
      setSaveError("请先完成 Validator、人工批准、渠道、发送时间和全部人工确认项。");
      return;
    }
    if (!isFutureSchedule(scheduledFor, new Date())) {
      setSaveError("计划时间已经过去，请重新选择一个未来时间。");
      return;
    }
    setIsRevalidating(true);
    const revalidatedDraft = await runTrustedValidation(draftWithFinalDecision(draft, decision));
    setIsRevalidating(false);
    if (!revalidatedDraft?.validationResult.valid) return;
    const savedAt = new Date().toISOString();
    const savedDecision: SellerDecision = {
      ...decision,
      status: "saved",
      selectedChannel,
      scheduledFor,
      confirmationItems: checkedItems,
      savedAt,
      localOnly: true,
      externalExecution: "not_executed",
    };
    const decidedDraft: ActionDraft = { ...revalidatedDraft, status: "decided" };
    saveSellerDecision(savedDecision);
    saveActionDraft(decidedDraft);
    setDecision(savedDecision);
    setDraft(decidedDraft);
    setSaveError("");
  }

  if (!hydrated || isRevalidating && !draft) return <PageLoading label="正在使用服务端可信上下文重新验证草稿" />;

  if (!draft || !decision || !approvalValid || !draft.validationResult.valid) {
    return (
      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]" data-confirmation-blocked>
        <PageEmpty
          title="没有可确认的已批准草稿"
          description={saveError || "确认页只接受使用当前服务端可信上下文重新验证通过且已经人工批准的草稿。localStorage 中的旧绿色状态不会被信任。"}
          action={<ButtonLink href={actionHref}>返回行动草稿修改或重新生成</ButtonLink>}
        />
        {draft ? <ValidatorChecklist validationResult={draft.validationResult} /> : null}
      </div>
    );
  }

  const finalDraft = decision.finalDraft;
  const edited = decision.decision === "edited_and_approved";
  const saved = decision.status === "saved";

  return (
    <>
      <div data-action-confirm-workspace>
        {saved ? (
          <section role="status" aria-live="polite" className="mb-5 rounded-xl border border-success/20 bg-success-subtle p-5" data-decision-saved>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div><Badge tone="success">保存成功 · 当前浏览器</Badge><h2 className="mt-3 text-xl font-bold">已保存演示决定</h2><p className="mt-2 text-sm text-text-secondary">演示决定仅保存在当前浏览器，未执行客户触达。</p></div>
              <dl className="grid grid-cols-[92px_1fr] gap-x-3 gap-y-2 text-sm"><dt className="text-text-tertiary">Decision ID</dt><dd className="numeric text-right font-semibold">{decision.decisionId}</dd><dt className="text-text-tertiary">保存时间</dt><dd className="numeric text-right">{decision.savedAt ? formatLocalTime(decision.savedAt) : "—"}</dd><dt className="text-text-tertiary">决策状态</dt><dd className="text-right font-semibold text-success">saved / 未执行</dd></dl>
            </div>
          </section>
        ) : null}

        <div className="mb-5"><ActionContextSummary customerName={lead.maskedName} customerId={customerId} leadScore={leadScore.score} stage={lead.stage} intent={intent.primaryIntent} product={product} /></div>

        <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
          <div className="space-y-5">
            <section className="card overflow-hidden" aria-labelledby="final-message-title">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4"><div><h2 id="final-message-title" className="font-semibold">最终审核文案</h2><p className="mt-1 text-xs text-text-tertiary">{edited ? "人工修改后批准" : "直接批准，原稿未修改"}</p></div><ActionProvenanceBadges draft={draft} /></div>
              <div className="p-5"><div className="rounded-xl border border-border bg-surface-muted p-4"><div className="text-xs font-semibold text-text-tertiary">{finalDraft.messageSubject}</div><p className="mt-3 text-sm leading-7 text-text-primary">{finalDraft.messageBody}</p></div><dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2"><div><dt className="text-text-tertiary">决策类型</dt><dd className="mt-1 font-semibold">{decision.decision}</dd></div><div><dt className="text-text-tertiary">外部执行</dt><dd className="mt-1 font-semibold text-success">未执行</dd></div><div><dt className="text-text-tertiary">Draft ID</dt><dd className="numeric mt-1">{draft.draftId}</dd></div><div><dt className="text-text-tertiary">Decision ID</dt><dd className="numeric mt-1">{decision.decisionId}</dd></div></dl></div>
              <div className="border-t border-border bg-surface-muted p-5"><h3 className="text-sm font-semibold">原始草稿与人工修改摘要</h3>{edited ? <div className="mt-3 grid gap-3 md:grid-cols-2"><div className="rounded-lg bg-danger-subtle/50 p-3"><div className="text-xs font-semibold text-danger">原始版本</div><del className="mt-2 block text-xs leading-5 text-text-secondary">{decision.originalDraft.messageBody}</del></div><div className="rounded-lg bg-success-subtle p-3"><div className="text-xs font-semibold text-success">人工修改版本</div><ins className="mt-2 block text-xs leading-5 text-text-primary no-underline">{decision.finalDraft.messageBody}</ins></div></div> : <p className="mt-2 text-sm text-text-secondary">草稿批准后未修改，最终版本与原始生成草稿一致。</p>}<ButtonLink href={actionHref} variant="secondary">返回修改草稿</ButtonLink></div>
            </section>

            <section className="card p-5" aria-labelledby="execution-settings-title">
              <h2 id="execution-settings-title" className="font-semibold">执行设置</h2>
              <p className="mt-1 text-xs text-text-tertiary">仅保存行动计划，不会调度或发送消息。</p>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <label className="text-sm font-semibold">触达渠道<select aria-label="触达渠道" value={channel} disabled={saved} onChange={(event) => handleChannel(event.target.value)} className="mt-2 w-full rounded-lg border border-border-strong bg-surface px-3 py-2 font-normal disabled:bg-surface-muted"><option value="">请选择触达渠道</option>{allowedActionSet.channels.map((item) => <option key={item} value={item}>站内草稿（仅保存，不发送）</option>)}</select></label>
                <label className="text-sm font-semibold">发送时间<select aria-label="发送时间" value={sendTimeChoice} disabled={saved} onChange={(event) => handleSendTime(event.target.value)} className="mt-2 w-full rounded-lg border border-border-strong bg-surface px-3 py-2 font-normal disabled:bg-surface-muted"><option value="">请选择发送时间</option><option value="immediate_plan">立即计划（选择时计算当前时间 + 5 分钟）</option><option value="later_plan">稍后发送（选择时计算当前时间 + 2 小时）</option></select>{scheduledFor ? <span className="numeric mt-2 block text-xs font-normal text-text-secondary">将保存 ISO：{scheduledFor}<br />本地显示：{formatLocalTime(scheduledFor)}</span> : null}</label>
              </div>
              <div className="mt-5 rounded-lg border border-warning/20 bg-warning-subtle p-3 text-sm text-warning">offerId 为空；最终文案没有具体折扣、免邮、资格或时效承诺。若需优惠，必须返回草稿并重新审核。</div>
            </section>

            <section className="card p-5" aria-labelledby="evidence-summary-title">
              <h2 id="evidence-summary-title" className="font-semibold">Evidence ID 与批准依据</h2>
              <div className="mt-4 flex flex-wrap gap-2">{draft.evidenceIds.map((id) => <Link key={id} href={updateHref({ evidenceId: id })} data-confirm-evidence={id} className="numeric rounded-lg border border-border bg-surface-muted px-3 py-2 text-xs font-semibold text-primary hover:bg-primary-subtle">{id}</Link>)}</div>
              <p className="mt-3 text-xs text-text-tertiary">推荐版本 {recommendationSet.version} · 点击 Evidence ID 打开共用抽屉；关闭后渠道、时间、清单和草稿状态保持。</p>
            </section>
          </div>

          <aside className="space-y-5">
            <ValidatorChecklist validationResult={draft.validationResult} />
            <section className="card p-5" aria-labelledby="final-confirmation-title">
              <h2 id="final-confirmation-title" className="font-semibold">最终人工确认</h2>
              <p className="mt-1 text-xs text-text-tertiary">全部由人工逐项勾选，系统不会代勾。</p>
              <div className="mt-4 space-y-3">{confirmationItems.map((item) => <label key={item} className="flex cursor-pointer items-start gap-3 text-sm"><input type="checkbox" checked={checkedItems.includes(item)} disabled={saved} onChange={() => toggleConfirmation(item)} className="mt-0.5 size-4 rounded border-border-strong text-primary" /><span>{item}</span></label>)}</div>
            </section>
            <section className="card p-5" aria-labelledby="save-preflight-title"><h2 id="save-preflight-title" className="font-semibold">决策保存前检查</h2><ul className="mt-4 space-y-3 text-sm"><li className="flex gap-2 text-success"><span>✓</span><span>进入本页时已完成可信重验证</span></li><li className="flex gap-2 text-success"><span>✓</span><span>保存前将再次运行服务端 Validator</span></li><li className="flex gap-2 text-success"><span>✓</span><span>草稿已人工批准</span></li><li className={`flex gap-2 ${selectedChannel ? "text-success" : "text-warning"}`}><span>{selectedChannel ? "✓" : "!"}</span><span>触达渠道{selectedChannel ? "已选择" : "待选择"}</span></li><li className={`flex gap-2 ${isFutureSchedule(scheduledFor, new Date()) ? "text-success" : "text-warning"}`}><span>{isFutureSchedule(scheduledFor, new Date()) ? "✓" : "!"}</span><span>计划时间{isFutureSchedule(scheduledFor, new Date()) ? "为未来时间" : "待选择或已过期"}</span></li><li className={`flex gap-2 ${allItemsChecked ? "text-success" : "text-warning"}`}><span>{allItemsChecked ? "✓" : "!"}</span><span>人工确认清单 {checkedItems.filter((item) => confirmationItems.includes(item)).length}/{confirmationItems.length}</span></li><li className="flex gap-2 text-danger"><span>×</span><span>当前未执行任何客户触达</span></li></ul></section>
          </aside>
        </div>

        <section className="sticky bottom-3 z-20 mt-5 rounded-xl border border-border-strong bg-surface/95 p-4 shadow-xl backdrop-blur" data-confirm-save-bar>
          <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center"><div><div className="font-semibold">{saved ? "当前状态：演示决定已保存" : isRevalidating ? "当前状态：正在进行保存前可信重验证" : "当前状态：待完成执行设置与人工确认"}</div><p className="mt-1 text-xs text-text-tertiary">演示决定仅保存在当前浏览器。确认只保存 SellerDecision 和 Decision Log，不发送消息、不创建优惠、不调用外部执行系统。</p></div><div className="flex flex-wrap gap-2"><ButtonLink href={actionHref} variant="secondary">返回行动草稿</ButtonLink><button type="button" onClick={saveDecision} disabled={!canSave || saved || isRevalidating} data-save-decision className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-border-strong">{saved ? "演示决定已保存" : isRevalidating ? "正在重验证" : "确认并保存演示决定"}</button></div></div>
          {saveError ? <p role="alert" className="mt-3 rounded-lg bg-danger-subtle px-3 py-2 text-sm text-danger">{saveError}</p> : null}
        </section>

        <div className="mt-5 rounded-xl border border-synthetic/15 bg-synthetic-subtle p-4 text-xs leading-5 text-text-secondary"><strong className="text-synthetic">人工智能执行边界：</strong> 禁止自动选择渠道、决定发送时间、修改已批准草稿、添加优惠、勾选人工确认或执行发送。所有状态仅存在当前浏览器。</div>
      </div>

      {selectedEvidence ? <EvidenceDrawer evidence={selectedEvidence} closeHref={updateHref({ evidenceId: null })} customerLabel={`${lead.maskedName} · ${customerId}｜${product.name} · ${product.productId}`} /> : null}
    </>
  );
}

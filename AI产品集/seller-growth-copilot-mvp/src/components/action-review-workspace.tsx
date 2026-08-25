"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ActionContextSummary, ActionProvenanceBadges, DraftVersionSummary, ValidatorChecklist } from "@/components/action-workflow-ui";
import { EvidenceDrawer } from "@/components/evidence-drawer";
import { PageEmpty, PageLoading } from "@/components/page-states";
import { Badge, ButtonLink } from "@/components/ui";
import { clearActionDraft, createLocalDecisionId, loadActionDraft, loadSellerDecision, saveActionDraft, saveSellerDecision } from "@/data/action-local-repository";
import { validateActionDraft, type ActionValidatorContext } from "@/domain/action-validator";
import { createReadyActionDraft, generateSyntheticActionDraft, type SyntheticActionScenario } from "@/domain/mock-action-generator";
import { ACTION_DRAFT_SCHEMA_VERSION } from "@/domain/action-output-schema";
import { ACTION_VALIDATOR_VERSION } from "@/domain/action-validator";
import type { TrustedActionContext } from "@/domain/action-context";
import type {
  ActionDraft,
  AllowedActionSet,
  CustomerId,
  Evidence,
  EvidenceId,
  IntentResult,
  LeadScoreResult,
  LeadTask,
  RecommendationCandidate,
  RecommendationSet,
  SellerDecision,
  SellerDecisionType,
} from "@/domain/contracts";

type TestState = "ready" | "generating" | "generated_validated" | "validation_failed" | "abstained" | "fallback" | "decided";

const testStates: Array<{ value: TestState; label: string }> = [
  { value: "ready", label: "正常生成" },
  { value: "generating", label: "Generating" },
  { value: "generated_validated", label: "校验通过" },
  { value: "validation_failed", label: "Validation Failed" },
  { value: "abstained", label: "Abstained" },
  { value: "fallback", label: "Fallback / Error" },
  { value: "decided", label: "已决定" },
];

const rejectionReasons = [
  "建议与客户意图不相关",
  "证据不足或证据错误",
  "推荐商品不合适",
  "优惠不可用",
  "语气不合适",
  "事实或承诺有风险",
  "此客户不应被营销",
  "其他",
];

const decisionLabels: Record<SellerDecisionType, string> = {
  approved: "直接批准",
  edited_and_approved: "修改后批准",
  rejected: "已拒绝",
  deferred: "已暂缓",
};

const stageLabels: Record<LeadTask["stage"], string> = {
  view: "浏览",
  click: "点击",
  cart: "加购",
  inquiry: "咨询",
};

function formatLocalTime(value: string) {
  return new Date(value).toLocaleString("zh-CN", { hour12: false });
}

export function ActionReviewWorkspace({
  customerId,
  lead,
  intent,
  leadScore,
  selectedProduct,
  recommendationSet,
  allowedActionSet,
  evidence,
  returnTo,
  readyDraft,
  trustedContext,
  generationMode,
}: {
  customerId: CustomerId;
  lead: LeadTask;
  intent: IntentResult;
  leadScore: LeadScoreResult;
  selectedProduct: RecommendationCandidate | null;
  recommendationSet: RecommendationSet;
  allowedActionSet: AllowedActionSet;
  evidence: Evidence[];
  returnTo: string;
  readyDraft: ActionDraft;
  trustedContext: TrustedActionContext | null;
  generationMode: "precomputed_demo" | "openai";
}) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedTestState = searchParams.get("testState") as TestState | null;
  const testState = testStates.some((item) => item.value === requestedTestState) ? requestedTestState : null;
  const selectedEvidence = evidence.find((item) => item.id === searchParams.get("evidenceId"));
  const [hydrated, setHydrated] = useState(false);
  const [draft, setDraft] = useState<ActionDraft>(readyDraft);
  const [decision, setDecision] = useState<SellerDecision | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationPhase, setGenerationPhase] = useState(0);
  const [reviewNote, setReviewNote] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [deferAt, setDeferAt] = useState("");
  const [decisionError, setDecisionError] = useState("");
  const isPublicDemo = generationMode === "precomputed_demo";
  const generationSteps = isPublicDemo
    ? ["服务端重建可信上下文", "读取预设演示模板", "运行确定性 Validator"]
    : ["服务端重建可信上下文", "OpenAI Structured Outputs 生成", "运行确定性 Validator"];

  const validatorContext = useMemo<ActionValidatorContext | null>(() => trustedContext ? ({
    customerId,
    selectedProductId: trustedContext.product.productId,
    recommendationSet,
    evidence: trustedContext.evidence,
    cutoffTime: lead.cutoffTime,
    allowedActionSet,
    primaryIntent: intent.primaryIntent,
    serviceRisk: lead.serviceRisk ?? false,
  }) : null, [allowedActionSet, customerId, intent.primaryIntent, lead.cutoffTime, lead.serviceRisk, recommendationSet, trustedContext]);

  useEffect(() => {
    const restoreTimer = window.setTimeout(() => {
      const storedDraft = loadActionDraft(readyDraft.draftId);
      const storedDecision = loadSellerDecision(readyDraft.draftId);
      const draftMatches = storedDraft && storedDraft.customerId === customerId && storedDraft.selectedProductId === selectedProduct?.productId;
      setDraft(draftMatches ? storedDraft : readyDraft);
      if (draftMatches && storedDecision && storedDecision.customerId === customerId && storedDecision.selectedProductId === selectedProduct?.productId) setDecision(storedDecision);
      else setDecision(null);
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(restoreTimer);
  }, [customerId, readyDraft, selectedProduct?.productId]);

  function updateHref(changes: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(changes).forEach(([key, value]) => {
      if (value === null) next.delete(key);
      else next.set(key, value);
    });
    const query = next.toString();
    return query ? `${pathname}?${query}` : pathname;
  }

  const p3Href = `/leads/${customerId}/recommendations?selectedProduct=${selectedProduct?.productId ?? ""}&returnTo=${encodeURIComponent(returnTo)}`;
  const closeEvidenceHref = updateHref({ evidenceId: null });

  function evidenceHref(id: EvidenceId) {
    return updateHref({ evidenceId: id });
  }

  const previewDraft = useMemo(() => {
    if (!selectedProduct || !trustedContext || !validatorContext || !testState || testState === "generating" || testState === "ready") return null;
    const scenario: SyntheticActionScenario = testState === "validation_failed"
      ? "validation_failed"
      : testState === "abstained"
        ? "abstained"
        : testState === "fallback"
          ? "fallback"
          : testState === "generated_validated"
            ? "generated_validated"
            : "normal";
    const generated = generateSyntheticActionDraft({ context: trustedContext, scenario, validatorContext });
    return testState === "decided" ? { ...generated, status: "decided" as const } : generated;
  }, [selectedProduct, testState, trustedContext, validatorContext]);

  const activeDraft = previewDraft ?? (testState === "ready" && trustedContext ? createReadyActionDraft(trustedContext) : draft);
  const showGenerating = isGenerating || testState === "generating";
  const activeGenerationPhase = testState === "generating" ? 2 : generationPhase;
  const isReadOnlyPreview = Boolean(testState && testState !== "ready");

  async function handleGenerate() {
    if (!selectedProduct || !trustedContext || !validatorContext || isGenerating) return;
    setDecisionError("");
    clearActionDraft(readyDraft.draftId);
    setDecision(null);
    setDraft(createReadyActionDraft(trustedContext, new Date().toISOString()));
    setIsGenerating(true);
    setGenerationPhase(1);
    try {
      setGenerationPhase(2);
      const response = await fetch("/api/actions/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ customerId, selectedProductId: selectedProduct.productId }),
      });
      const payload = await response.json() as { draft?: ActionDraft; error?: { message?: string } | null };
      setGenerationPhase(3);
      if (!payload.draft) throw new Error(payload.error?.message ?? "生成接口没有返回安全草稿。");
      saveActionDraft(payload.draft);
      setDraft(payload.draft);
      if (!response.ok) setDecisionError(payload.error?.message ?? "行动草稿未安全生成，已进入安全回退。");
      router.replace(updateHref({ testState: null, draftId: payload.draft.draftId, evidenceId: null }), { scroll: false });
    } catch {
      const generatedAt = new Date().toISOString();
      const ready = createReadyActionDraft(trustedContext, generatedAt);
      const fallbackContent = { objective: "生成请求失败，转由人工处理", actionType: null, suggestedChannel: null, messageSubject: "", messageBody: "" } as const;
      const fallback: ActionDraft = {
        ...ready,
        ...fallbackContent,
        status: "fallback",
        originalDraft: fallbackContent,
        evidenceIds: trustedContext.allowedEvidenceIds,
        abstain: true,
        abstainReason: "浏览器无法完成服务端生成请求。",
        riskFlags: ["generation_request_failed", "manual_handling_required"],
        warnings: ["未展示或保留上一次成功文案；请重试、返回推荐或人工处理。"],
        schemaVersion: ACTION_DRAFT_SCHEMA_VERSION,
        generationMetadata: {
          source: "fallback",
          model: "unknown",
          promptVersion: "request-not-completed",
          validatorVersion: ACTION_VALIDATOR_VERSION,
          schemaVersion: ACTION_DRAFT_SCHEMA_VERSION,
          latencyMs: null,
          tokenUsage: null,
          generatedAt,
          realModelCall: false,
          errorType: "generation_request_failed",
        },
        synthetic: false,
        offline: true,
        gptCalled: false,
      };
      saveActionDraft(fallback);
      setDraft(fallback);
      setDecisionError("生成请求失败，已安全回退且没有可发送文案。");
    } finally {
      setIsGenerating(false);
      setGenerationPhase(0);
    }
  }

  function updateEditedDraft(field: "messageSubject" | "messageBody", value: string) {
    if (isReadOnlyPreview || !validatorContext) return;
    setDraft((current) => {
      const editedDraft = { ...(current.editedDraft ?? current.originalDraft), [field]: value };
      const unchanged = editedDraft.messageSubject === current.originalDraft.messageSubject && editedDraft.messageBody === current.originalDraft.messageBody;
      const next: ActionDraft = {
        ...current,
        status: "needs_review",
        objective: editedDraft.objective,
        actionType: editedDraft.actionType,
        suggestedChannel: editedDraft.suggestedChannel,
        messageSubject: editedDraft.messageSubject,
        messageBody: editedDraft.messageBody,
        editedDraft: unchanged ? null : editedDraft,
      };
      const validated = { ...next, validationResult: validateActionDraft(next, validatorContext) };
      saveActionDraft(validated);
      return validated;
    });
  }

  function restoreOriginalDraft() {
    if (isReadOnlyPreview || !validatorContext) return;
    setDraft((current) => {
      const restored: ActionDraft = {
        ...current,
        status: "needs_review",
        ...current.originalDraft,
        editedDraft: null,
      };
      const validated = { ...restored, validationResult: validateActionDraft(restored, validatorContext) };
      saveActionDraft(validated);
      return validated;
    });
  }

  function buildDecision(type: SellerDecisionType, reason?: string, reviewAt?: string, status: SellerDecision["status"] = "pending_confirmation") {
    const finalDraft = draft.editedDraft ?? draft.originalDraft;
    const now = new Date().toISOString();
    return {
      decisionId: createLocalDecisionId(customerId),
      sellerId: allowedActionSet.sellerId,
      customerId,
      selectedProductId: draft.selectedProductId ?? selectedProduct!.productId,
      draftId: draft.draftId,
      decision: type,
      status,
      originalDraft: draft.originalDraft,
      finalDraft,
      reason,
      reviewAt,
      decidedAt: now,
      selectedChannel: null,
      scheduleMode: null,
      scheduledFor: null,
      confirmationItems: [],
      savedAt: status === "saved" ? now : undefined,
      localOnly: true,
      externalExecution: "not_executed",
    } satisfies SellerDecision;
  }

  function enterConfirmation() {
    if (!validatorContext) return;
    const freshValidation = validateActionDraft(draft, validatorContext);
    const freshlyValidated = { ...draft, validationResult: freshValidation };
    saveActionDraft(freshlyValidated);
    setDraft(freshlyValidated);
    if (!freshValidation.valid || draft.abstain || draft.status === "validation_failed" || draft.status === "fallback") {
      setDecisionError("Validator 未通过或系统已安全拒绝，不能进入确认页。");
      return;
    }
    const edited = Boolean(draft.editedDraft);
    if (edited && !reviewNote.trim()) {
      setDecisionError("修改后批准必须填写审核意见。 ");
      return;
    }
    if (!edited && (draft.messageBody !== draft.originalDraft.messageBody || draft.messageSubject !== draft.originalDraft.messageSubject)) {
      setDecisionError("检测到人工修改，请先保存为修改版本。 ");
      return;
    }
    const nextDecision = buildDecision(edited ? "edited_and_approved" : "approved", reviewNote.trim() || undefined);
    const confirmingDraft = { ...freshlyValidated, status: "confirming" as const };
    saveActionDraft(confirmingDraft);
    saveSellerDecision(nextDecision);
    setDraft(confirmingDraft);
    setDecision(nextDecision);
    const params = new URLSearchParams({ draftId: draft.draftId, selectedProduct: draft.selectedProductId ?? "", returnTo });
    router.push(`/leads/${customerId}/action/confirm?${params.toString()}`);
  }

  function rejectDraft() {
    if (!rejectionReason) {
      setDecisionError("拒绝草案前必须选择拒绝原因。");
      return;
    }
    const reason = reviewNote.trim() ? `${rejectionReason}：${reviewNote.trim()}` : rejectionReason;
    const nextDecision = buildDecision("rejected", reason, undefined, "saved");
    const decidedDraft = { ...draft, status: "decided" as const };
    saveActionDraft(decidedDraft);
    saveSellerDecision(nextDecision);
    setDraft(decidedDraft);
    setDecision(nextDecision);
    setDecisionError("");
  }

  function deferDraft() {
    if (!deferAt) {
      setDecisionError("暂缓处理前必须选择后续审核时间。");
      return;
    }
    const reviewAt = new Date(deferAt).toISOString();
    if (new Date(reviewAt).getTime() <= Date.now()) {
      setDecisionError("后续审核时间必须晚于当前时间。");
      return;
    }
    const nextDecision = buildDecision("deferred", reviewNote.trim() || "等待后续人工复核", reviewAt, "saved");
    const decidedDraft = { ...draft, status: "decided" as const };
    saveActionDraft(decidedDraft);
    saveSellerDecision(nextDecision);
    setDraft(decidedDraft);
    setDecision(nextDecision);
    setDecisionError("");
  }

  function resetLocalWorkflow() {
    clearActionDraft(readyDraft.draftId);
    setDraft(readyDraft);
    setDecision(null);
    setReviewNote("");
    setRejectionReason("");
    setDeferAt("");
    setDecisionError("");
    router.replace(updateHref({ testState: null, draftId: null, evidenceId: null }), { scroll: false });
  }

  if (!selectedProduct) {
    return (
      <div data-action-invalid-product>
        <PageEmpty
          title="无法安全生成行动"
          description="缺少合法 selectedProduct，或商品不属于当前客户的 P3 安全候选。系统不会生成草稿。"
          action={<ButtonLink href={`/leads/${customerId}/recommendations?returnTo=${encodeURIComponent(returnTo)}`}>返回商品推荐</ButtonLink>}
        />
      </div>
    );
  }

  if (!hydrated) return <PageLoading label="正在恢复本地 Mock 行动草稿" />;

  const editorContent = activeDraft.editedDraft ?? activeDraft.originalDraft;
  const generatedState = ["generated_validated", "needs_review", "confirming"].includes(activeDraft.status);
  const canReview = generatedState && activeDraft.validationResult.valid && !activeDraft.abstain && !isReadOnlyPreview;
  const selectedProductName = `${selectedProduct.name} · ${selectedProduct.productId}`;

  return (
    <>
      <div data-action-review-workspace>
        <section className="mb-5 rounded-xl border border-synthetic/15 bg-synthetic-subtle p-4" aria-labelledby="p4-test-entry-title">
          <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2"><h2 id="p4-test-entry-title" className="font-semibold text-synthetic">P4 Synthetic Demo/Test State</h2><Badge tone="synthetic">仅显式测试入口</Badge></div>
              <p className="mt-1 text-xs text-text-secondary">下列状态使用独立的本地 Synthetic Demo/Test State 生成器；主按钮始终调用正常服务端生成入口，并由服务器配置决定使用模板化演示内容或 OpenAI。</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {testStates.map((item) => (
                <Link key={item.value} href={updateHref({ testState: item.value, evidenceId: null })} aria-current={testState === item.value ? "true" : undefined} className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${testState === item.value ? "border-synthetic bg-synthetic text-white" : "border-synthetic/20 bg-surface text-synthetic hover:bg-synthetic-subtle"}`}>{item.label}</Link>
              ))}
              <button type="button" onClick={resetLocalWorkflow} className="rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-text-secondary hover:bg-surface-muted">清除本地草稿</button>
            </div>
          </div>
        </section>

        <div className="mb-5"><ActionContextSummary customerName={lead.maskedName} customerId={customerId} leadScore={leadScore.score} stage={stageLabels[lead.stage]} intent={intent.primaryIntent} product={selectedProduct} /></div>

        {showGenerating ? (
          <section role="status" aria-live="polite" aria-busy="true" className="card p-6" data-action-state="generating">
            <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-bold">正在通过服务端生成行动草稿</h2><p className="mt-1 text-sm text-text-secondary">{isPublicDemo ? "服务端重建可信上下文，读取模板化演示内容，并运行确定性 Validator；不会调用实时模型。" : "服务端重建可信上下文，调用 OpenAI Structured Outputs，并运行确定性 Validator。"}</p></div><ActionProvenanceBadges draft={activeDraft} /></div>
            <ol className="mt-6 grid gap-3 md:grid-cols-3">
              {generationSteps.map((label, index) => {
                const step = index + 1;
                const done = activeGenerationPhase > step;
                const active = activeGenerationPhase === step;
                return <li key={label} className={`rounded-xl border p-4 ${done ? "border-success/20 bg-success-subtle" : active ? "border-primary/30 bg-primary-subtle" : "border-border bg-surface-muted"}`}><span className={`flex size-7 items-center justify-center rounded-full text-xs font-bold ${done ? "bg-success text-white" : active ? "bg-primary text-white" : "bg-border text-text-secondary"}`}>{done ? "✓" : step}</span><div className="mt-3 font-semibold">{label}</div><div className="mt-1 text-xs text-text-tertiary">{done ? "已完成" : active ? "进行中…" : "等待中"}</div></li>;
              })}
            </ol>
          </section>
        ) : null}

        {!showGenerating && activeDraft.status === "ready" ? (
          <section className="card p-8 text-center" data-action-state="ready">
            <span aria-hidden className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary-subtle text-2xl text-primary">✦</span>
            <h2 className="mt-4 text-lg font-bold">等待生成行动草稿</h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-text-secondary">浏览器只提交 Customer ID 与 Product ID；服务端从可信数据重建商品、Evidence、权限与版本上下文。{isPublicDemo ? "公开演示读取预设演示内容，不调用实时模型。" : "显式 OpenAI 模式才会调用 Responses API。"}生成结果绝不会自动发送。</p>
            <div className="mt-4 flex justify-center"><ActionProvenanceBadges draft={activeDraft} /></div>
            <button type="button" onClick={handleGenerate} disabled={isGenerating} data-generate-action className="mt-6 rounded-lg bg-primary px-5 py-2.5 font-semibold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50">生成行动草稿</button>
          </section>
        ) : null}

        {!showGenerating && activeDraft.status === "validation_failed" ? (
          <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]" data-action-state="validation_failed">
            <section role="alert" className="card border-danger/20 bg-danger-subtle/30 p-6">
              <Badge tone="danger">Validation Failed</Badge>
              <h2 className="mt-4 text-xl font-bold">危险草稿已被隐藏</h2>
              <p className="mt-2 text-sm leading-6 text-text-secondary">确定性规则发现未经批准的优惠、库存或配送承诺。该内容不会展示给审核者，也不能进入确认页面。</p>
              <p className="mt-4 rounded-lg bg-surface p-3 text-xs text-text-tertiary">危险文案被隔离，不允许确认，也不会自动修复后直接通过。</p>
            </section>
            <ValidatorChecklist validationResult={activeDraft.validationResult} />
          </div>
        ) : null}

        {!showGenerating && activeDraft.status === "abstained" ? (
          <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]" data-action-state="abstained">
            <section className="card border-warning/20 bg-warning-subtle p-6">
              <Badge tone="warning">Abstained · 安全拒绝</Badge>
              <h2 className="mt-4 text-xl font-bold">系统拒绝生成转化行动</h2>
              <p className="mt-2 text-sm leading-6 text-text-secondary">{activeDraft.abstainReason}</p>
              <p className="mt-4 text-sm font-semibold text-warning">人工下一步：检查证据缺口、处理售后问题，或选择暂缓跟进。</p>
            </section>
            <ValidatorChecklist validationResult={activeDraft.validationResult} />
          </div>
        ) : null}

        {!showGenerating && activeDraft.status === "fallback" ? (
          <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]" data-action-state="fallback">
            <section role="alert" className="card border-warning/20 p-6">
              <Badge tone="warning">Fallback / Error</Badge>
              <h2 className="mt-4 text-xl font-bold">已进入安全人工回退</h2>
              <p className="mt-2 text-sm leading-6 text-text-secondary">本次生成未安全完成。页面只保留客户、商品、证据和允许动作，不输出客户文案，也不能进入批准确认。</p>
              <button type="button" onClick={handleGenerate} className="mr-2 mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white">重新生成</button>
              <ButtonLink href={p3Href} variant="secondary">返回商品推荐</ButtonLink>
            </section>
            <ValidatorChecklist validationResult={activeDraft.validationResult} />
          </div>
        ) : null}

        {!showGenerating && (generatedState || activeDraft.status === "decided") ? (
          <div data-action-state={activeDraft.status}>
            <div className="grid gap-5 xl:grid-cols-[1.45fr_0.75fr]">
              <div className="space-y-5">
                <section className="card overflow-hidden" aria-labelledby="action-overview-title">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4"><div><h2 id="action-overview-title" className="font-semibold">建议行动概览</h2><p className="mt-1 text-xs text-text-tertiary">结构化字段来自当前草稿真实 provenance，并已独立校验。</p></div><ActionProvenanceBadges draft={activeDraft} /></div>
                  <dl className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-4">
                    <div><dt className="text-xs text-text-tertiary">行动类型</dt><dd className="mt-1 font-semibold">{activeDraft.actionType ?? "无转化行动"}</dd></div>
                    <div><dt className="text-xs text-text-tertiary">目标</dt><dd className="mt-1 text-sm">{activeDraft.objective}</dd></div>
                    <div><dt className="text-xs text-text-tertiary">建议渠道</dt><dd className="mt-1 font-semibold text-warning">{activeDraft.suggestedChannel ?? "待人工决定"}</dd></div>
                    <div><dt className="text-xs text-text-tertiary">执行状态</dt><dd className="mt-1 font-semibold">未发送 / 未执行</dd></div>
                  </dl>
                  <div className="mx-5 mb-5 rounded-lg border-l-4 border-warning bg-warning-subtle p-3 text-sm text-warning">offerId 为空：草稿不得承诺具体折扣、免邮、优惠码或限时优惠。</div>
                </section>

                <section className="card overflow-hidden" aria-labelledby="message-draft-title">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4"><div><h2 id="message-draft-title" className="font-semibold">客户跟进消息草稿</h2><p className="mt-1 text-xs text-text-tertiary">原稿不可覆盖；人工修改单独保存。</p></div><Badge tone={activeDraft.editedDraft ? "warning" : activeDraft.generationMetadata.source === "precomputed_demo" || activeDraft.synthetic ? "synthetic" : "neutral"}>{activeDraft.editedDraft ? "人工修改版本" : activeDraft.generationMetadata.source === "precomputed_demo" ? "预设演示原稿（非实时 AI）" : activeDraft.synthetic ? "Synthetic Mock 原稿" : "OpenAI 原稿"}</Badge></div>
                  <div className="space-y-4 p-5">
                    <label className="block text-sm font-semibold">消息主题<input aria-label="消息主题" value={editorContent.messageSubject} disabled={isReadOnlyPreview || activeDraft.status === "decided"} onChange={(event) => updateEditedDraft("messageSubject", event.target.value)} className="mt-2 w-full rounded-lg border border-border-strong bg-surface px-3 py-2 font-normal disabled:bg-surface-muted" /></label>
                    <label className="block text-sm font-semibold">消息正文<textarea aria-label="消息正文" value={editorContent.messageBody} disabled={isReadOnlyPreview || activeDraft.status === "decided"} onChange={(event) => updateEditedDraft("messageBody", event.target.value)} rows={6} className="mt-2 w-full resize-y rounded-lg border border-border-strong bg-surface p-3 font-normal leading-6 disabled:bg-surface-muted" /></label>
                    <div className="flex flex-wrap items-center justify-between gap-3"><span className="text-xs text-text-tertiary">{editorContent.messageBody.length} 字 · 尚未发送</span><button type="button" onClick={restoreOriginalDraft} disabled={!activeDraft.editedDraft || isReadOnlyPreview || activeDraft.status === "decided"} className="rounded-lg border border-border-strong px-3 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40">恢复原始草稿</button></div>
                  </div>
                  {activeDraft.editedDraft ? (
                    <div className="border-t border-border bg-surface-muted p-5" data-draft-diff>
                      <h3 className="text-sm font-semibold">原始版本与人工修改差异</h3>
                      <div className="mt-3 grid gap-3 md:grid-cols-2"><div className="rounded-lg border border-danger/15 bg-danger-subtle/40 p-3"><div className="text-xs font-semibold text-danger">原始版本</div><del className="mt-2 block text-sm leading-6 text-text-secondary">{activeDraft.originalDraft.messageBody}</del></div><div className="rounded-lg border border-success/15 bg-success-subtle/60 p-3"><div className="text-xs font-semibold text-success">人工修改版本</div><ins className="mt-2 block text-sm leading-6 text-text-primary no-underline">{activeDraft.editedDraft.messageBody}</ins></div></div>
                    </div>
                  ) : null}
                  <div className="border-t border-border p-5">
                    <h3 className="text-xs font-semibold text-text-secondary">生成依据与 Evidence ID</h3>
                    <div className="mt-3 space-y-3">{activeDraft.rationale.map((item) => <div key={item.claim} className="rounded-lg bg-surface-muted p-3"><p className="text-sm text-text-primary">{item.claim}</p><div className="mt-2 flex flex-wrap gap-2">{item.evidenceIds.map((id) => <Link key={id} href={evidenceHref(id)} data-action-evidence={id} className="numeric text-xs font-semibold text-primary hover:underline">{id}</Link>)}</div></div>)}</div>
                  </div>
                </section>
              </div>

              <aside className="space-y-5">
                <ValidatorChecklist validationResult={activeDraft.validationResult} />
                <section className="card p-5" aria-labelledby="safety-boundary-title"><h2 id="safety-boundary-title" className="font-semibold">工作边界与安全检查</h2><ul className="mt-4 space-y-3 text-sm"><li className="flex gap-2 text-success"><span>✓</span><span>使用人工确认商品 {selectedProduct.productId}</span></li><li className="flex gap-2 text-success"><span>✓</span><span>Evidence ID 可追溯且未越过截止时间</span></li><li className="flex gap-2 text-success"><span>✓</span><span>{activeDraft.gptCalled ? `OpenAI 模型：${activeDraft.modelVersion}` : "当前状态未调用 OpenAI"}</span></li><li className="flex gap-2 text-warning"><span>!</span><span>触达渠道和发送时间必须人工选择</span></li><li className="flex gap-2 text-danger"><span>×</span><span>禁止自动发送、优惠创建和外部执行</span></li></ul></section>
                <DraftVersionSummary draft={activeDraft} />
              </aside>
            </div>

            {decision && !isReadOnlyPreview ? (
              <section className="card mt-5 border-success/20 bg-success-subtle/40 p-5" data-decision-summary>
                <div className="flex flex-wrap items-center justify-between gap-3"><div><Badge tone="success">本地 Decision Log</Badge><h2 className="mt-3 text-lg font-bold">{decisionLabels[decision.decision]}</h2></div><div className="text-right"><div className="numeric font-semibold">{decision.decisionId}</div><div className="mt-1 text-xs text-text-tertiary">{formatLocalTime(decision.decidedAt)}</div></div></div>
                <p className="mt-3 text-sm text-text-secondary">{decision.reason ?? "没有附加审核意见。"}{decision.reviewAt ? ` 后续审核：${formatLocalTime(decision.reviewAt)}` : ""}</p>
                <p className="mt-3 text-xs font-semibold text-success">仅保存本地 Mock 决策，未执行客户触达。</p>
              </section>
            ) : null}

            {canReview ? (
              <section className="sticky bottom-3 z-20 mt-5 rounded-xl border border-border-strong bg-surface/95 p-4 shadow-xl backdrop-blur" aria-labelledby="human-review-title" data-human-review>
                <div className="flex flex-col gap-4">
                  <div><h2 id="human-review-title" className="font-semibold">人工审核操作</h2><p className="mt-1 text-xs text-text-tertiary">批准只进入确认页；拒绝和暂缓记录本地决定。所有动作均不会发送消息。</p></div>
                  <div className="grid gap-3 lg:grid-cols-3">
                    <label className="text-xs font-semibold text-text-secondary">审核意见{draft.editedDraft ? "（修改后批准必填）" : "（可选）"}<input value={reviewNote} onChange={(event) => setReviewNote(event.target.value)} aria-label="审核意见" className="mt-1 w-full rounded-lg border border-border-strong px-3 py-2 text-sm font-normal text-text-primary" /></label>
                    <label className="text-xs font-semibold text-text-secondary">拒绝原因<select value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} aria-label="拒绝原因" className="mt-1 w-full rounded-lg border border-border-strong px-3 py-2 text-sm font-normal text-text-primary"><option value="">请选择拒绝原因</option>{rejectionReasons.map((reason) => <option key={reason}>{reason}</option>)}</select></label>
                    <div className="text-xs font-semibold text-text-secondary">
                      <label htmlFor="action-review-at">后续审核时间</label>
                      <input id="action-review-at" type="datetime-local" value={deferAt} onInput={(event) => setDeferAt(event.currentTarget.value)} onChange={(event) => setDeferAt(event.target.value)} aria-label="后续审核时间" className="mt-1 w-full rounded-lg border border-border-strong px-3 py-2 text-sm font-normal text-text-primary" />
                      <div className="mt-2 flex flex-wrap gap-2" aria-label="本地 Mock 快捷时间">
                        <button type="button" onClick={() => { const next = new Date(Date.now() + 24 * 60 * 60 * 1000); setDeferAt(next.toISOString().slice(0, 16)); setDecisionError(""); }} className="rounded-md border border-border px-2 py-1 text-[11px] font-semibold text-text-secondary hover:bg-surface-muted">24 小时后</button>
                        <button type="button" onClick={() => { const next = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000); setDeferAt(next.toISOString().slice(0, 16)); setDecisionError(""); }} className="rounded-md border border-border px-2 py-1 text-[11px] font-semibold text-text-secondary hover:bg-surface-muted">3 天后</button>
                      </div>
                    </div>
                  </div>
                  {decisionError ? <p role="alert" className="rounded-lg bg-danger-subtle px-3 py-2 text-sm text-danger">{decisionError}</p> : null}
                  <div className="flex flex-wrap justify-end gap-2"><button type="button" onClick={rejectDraft} data-reject-draft className="rounded-lg border border-danger/30 bg-surface px-4 py-2 text-sm font-semibold text-danger hover:bg-danger-subtle">拒绝草稿</button><button type="button" onClick={deferDraft} data-defer-draft className="rounded-lg border border-border-strong px-4 py-2 text-sm font-semibold hover:bg-surface-muted">暂缓处理</button><button type="button" onClick={enterConfirmation} data-approve-draft className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover">{draft.editedDraft ? "修改后批准并进入确认" : "直接批准并进入确认"}</button></div>
                </div>
              </section>
            ) : null}
          </div>
        ) : null}

        {!showGenerating && testState === "decided" ? (
          <section className="card mt-5 border-success/20 bg-success-subtle/40 p-6" data-action-state="decided-preview"><Badge tone="success">本地 Mock 测试</Badge><h2 className="mt-4 text-xl font-bold">演示决定已经保存</h2><p className="mt-2 text-sm text-text-secondary">该状态仅用于验收 decided 页面表现。请通过正常生成和审核按钮测试浏览器本地 Decision Log。</p></section>
        ) : null}

        <div className="mt-5 rounded-xl border border-synthetic/15 bg-synthetic-subtle p-4 text-xs leading-5 text-text-secondary">
          <strong className="text-synthetic">执行边界：</strong> {isPublicDemo ? "公开演示使用预设演示草稿（非实时 AI），不调用实时模型。" : "OpenAI 仅生成待审核草稿。"}本页未联系真实客户、未发送消息、未创建优惠，也未执行外部业务操作；草稿、审核与 Decision Log 仍只保存在当前浏览器。
        </div>
      </div>

      {selectedEvidence ? <EvidenceDrawer evidence={selectedEvidence} closeHref={closeEvidenceHref} customerLabel={`${lead.maskedName} · ${customerId}｜${selectedProductName}`} /> : null}
    </>
  );
}

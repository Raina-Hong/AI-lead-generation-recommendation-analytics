import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ActionReviewWorkspace } from "@/components/action-review-workspace";
import { PageLoading } from "@/components/page-states";
import { Breadcrumbs, ButtonLink, PageHeader, ScopeBanner, TaskFlow } from "@/components/ui";
import { actionDrafts, allowedActionSets, evidence, intentResults, leadScores, leadTasks, recommendationSets } from "@/data/mock-data";
import { createReadyActionDraft } from "@/domain/mock-action-generator";
import { resolveActionGenerationMode } from "@/server/action-generation-mode";
import { buildTrustedActionContext } from "@/server/trusted-action-context";

export const metadata: Metadata = { title: "AI 行动审核" };

export function generateStaticParams() {
  return recommendationSets.map((item) => ({ customerId: item.customerId }));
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

export default async function ActionPage({ params, searchParams }: PageProps<"/leads/[customerId]/action">) {
  const [{ customerId }, query] = await Promise.all([params, searchParams]);
  const lead = leadTasks.find((item) => item.customerId === customerId);
  const intent = intentResults.find((item) => item.customerId === customerId);
  const leadScore = leadScores.find((item) => item.customerId === customerId);
  const recommendationSet = recommendationSets.find((item) => item.customerId === customerId);
  const allowedActionSet = allowedActionSets.find((item) => item.customerId === customerId);
  const readyDraft = actionDrafts.find((item) => item.customerId === customerId);
  if (!lead || !intent || !leadScore || !recommendationSet || !allowedActionSet || !readyDraft) notFound();

  const returnTo = safeReturnPath(query.returnTo);
  const selectedProductId = typeof query.selectedProduct === "string" ? query.selectedProduct : null;
  const redundantCustomerId = typeof query.customerId === "string" ? query.customerId : null;
  const customerStateMatches = redundantCustomerId === null || redundantCustomerId === customerId;
  const selectedProduct = customerStateMatches ? recommendationSet.candidates.find((item) => item.productId === selectedProductId) ?? null : null;
  const trustedContext = selectedProduct ? buildTrustedActionContext(lead.customerId, selectedProduct.productId) : null;
  const initialDraft = trustedContext ? createReadyActionDraft(trustedContext) : readyDraft;
  const generationMode = resolveActionGenerationMode();
  const p3Params = new URLSearchParams({ returnTo });
  if (selectedProduct) p3Params.set("selectedProduct", selectedProduct.productId);
  const p3Href = `/leads/${customerId}/recommendations?${p3Params.toString()}`;

  return (
    <div data-route="action-review" className="mx-auto max-w-[1320px]">
      <Breadcrumbs items={[{ label: "今日线索", href: returnTo }, { label: "客户线索详情", href: `/leads/${customerId}?returnTo=${encodeURIComponent(returnTo)}` }, { label: "推荐商品与解释", href: p3Href }, { label: "AI 行动审核" }]} />
      <PageHeader
        title="人工智能行动草案"
        description="在已确认商品、截止时间前证据和允许动作范围内生成结构化草稿；通过确定性校验和人工审核前，不会联系客户或执行任何业务动作。"
        actions={<ButtonLink href={p3Href} variant="secondary">← 返回商品推荐</ButtonLink>}
      />
      <TaskFlow customerId={customerId} current={3} lockConfirmation />
      <ScopeBanner>
        <strong className="text-text-primary">{generationMode === "precomputed_demo" ? "公开演示模式：" : "本地 OpenAI 模式："}</strong>{" "}
        {generationMode === "precomputed_demo"
          ? "数据类型：Synthetic Mock Data；草稿来源：预设演示草稿（非实时 AI）。实时模型调用：否；未联系真实客户、未发送消息、未创建优惠、未执行外部业务操作。"
          : "本页面使用合成数据并通过服务端 OpenAI 生成草稿；结果仍需确定性校验和人工审核，不会自动触达客户。"}
      </ScopeBanner>

      <Suspense fallback={<PageLoading label="正在恢复本地 Mock 行动草稿" />}>
        <ActionReviewWorkspace
          customerId={lead.customerId}
          lead={lead}
          intent={intent}
          leadScore={leadScore}
          selectedProduct={selectedProduct}
          recommendationSet={recommendationSet}
          allowedActionSet={allowedActionSet}
          evidence={evidence}
          returnTo={returnTo}
          readyDraft={initialDraft}
          trustedContext={trustedContext}
          generationMode={generationMode}
        />
      </Suspense>
    </div>
  );
}

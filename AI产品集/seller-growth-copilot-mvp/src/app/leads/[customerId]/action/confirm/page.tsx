import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ActionConfirmWorkspace } from "@/components/action-confirm-workspace";
import { PageLoading } from "@/components/page-states";
import { Breadcrumbs, ButtonLink, PageHeader, ScopeBanner, TaskFlow } from "@/components/ui";
import { actionDrafts, allowedActionSets, evidence, intentResults, leadScores, leadTasks, recommendationSets } from "@/data/mock-data";
import type { DraftId } from "@/domain/contracts";
import { resolveActionGenerationMode } from "@/server/action-generation-mode";

export const metadata: Metadata = { title: "行动确认" };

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

export default async function ActionConfirmPage({ params, searchParams }: PageProps<"/leads/[customerId]/action/confirm">) {
  const [{ customerId }, query] = await Promise.all([params, searchParams]);
  const lead = leadTasks.find((item) => item.customerId === customerId);
  const intent = intentResults.find((item) => item.customerId === customerId);
  const leadScore = leadScores.find((item) => item.customerId === customerId);
  const recommendationSet = recommendationSets.find((item) => item.customerId === customerId);
  const allowedActionSet = allowedActionSets.find((item) => item.customerId === customerId);
  const fixtureDraft = actionDrafts.find((item) => item.customerId === customerId);
  if (!lead || !intent || !leadScore || !recommendationSet || !allowedActionSet || !fixtureDraft) notFound();

  const returnTo = safeReturnPath(query.returnTo);
  const requestedDraftId = typeof query.draftId === "string" && query.draftId.startsWith("DRAFT-") ? query.draftId as DraftId : fixtureDraft.draftId;
  const requestedProductId = typeof query.selectedProduct === "string" ? query.selectedProduct : fixtureDraft.selectedProductId;
  const product = recommendationSet.candidates.find((item) => item.productId === requestedProductId);
  if (!product) notFound();
  const actionParams = new URLSearchParams({ selectedProduct: product.productId, returnTo, draftId: requestedDraftId });
  const actionHref = `/leads/${customerId}/action?${actionParams.toString()}`;
  const generationMode = resolveActionGenerationMode();

  return (
    <div data-route="action-confirm" className="mx-auto max-w-[1320px]">
      <Breadcrumbs items={[{ label: "今日线索", href: returnTo }, { label: "客户线索详情", href: `/leads/${customerId}?returnTo=${encodeURIComponent(returnTo)}` }, { label: "推荐商品与解释", href: `/leads/${customerId}/recommendations?selectedProduct=${product.productId}&returnTo=${encodeURIComponent(returnTo)}` }, { label: "人工智能行动草案", href: actionHref }, { label: "行动确认" }]} />
      <PageHeader
        title="行动决策确认"
        description="完成触达渠道、发送时间、Validator 结果核对和最终人工确认后，只在当前浏览器保存 SellerDecision。"
        actions={<ButtonLink href={actionHref} variant="secondary">← 返回行动草稿</ButtonLink>}
      />
      <TaskFlow customerId={customerId} current={4} />
      <ScopeBanner>
        <strong className="text-text-primary">{generationMode === "precomputed_demo" ? "公开演示模式：" : "当前尚未联系客户："}</strong>{" "}
        {generationMode === "precomputed_demo"
          ? "数据类型：Synthetic Mock Data；草稿来源：预设演示草稿（非实时 AI）。实时模型调用：否；未联系真实客户、未发送消息、未创建优惠、未执行外部业务操作。演示决定仅保存在当前浏览器。"
          : "保存只写入浏览器本地 Mock Repository，不发送消息、不创建优惠、不执行外部业务动作。"}
      </ScopeBanner>

      <Suspense fallback={<PageLoading label="正在恢复本地 Mock 审核决定" />}>
        <ActionConfirmWorkspace
          customerId={lead.customerId}
          draftId={requestedDraftId}
          lead={lead}
          intent={intent}
          leadScore={leadScore}
          product={product}
          recommendationSet={recommendationSet}
          allowedActionSet={allowedActionSet}
          evidence={evidence}
          returnTo={returnTo}
        />
      </Suspense>
    </div>
  );
}

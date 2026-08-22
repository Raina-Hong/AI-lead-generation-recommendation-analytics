import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageLoading } from "@/components/page-states";
import { RecommendationWorkspace } from "@/components/recommendation-workspace";
import { Breadcrumbs, ButtonLink, PageHeader, ScopeBanner, TaskFlow } from "@/components/ui";
import { evidence, intentResults, leadScores, leadTasks, recommendationSets } from "@/data/mock-data";

export const metadata: Metadata = { title: "推荐商品与解释" };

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

export default async function RecommendationsPage({ params, searchParams }: PageProps<"/leads/[customerId]/recommendations">) {
  const [{ customerId }, query] = await Promise.all([params, searchParams]);
  const lead = leadTasks.find((item) => item.customerId === customerId);
  const intent = intentResults.find((item) => item.customerId === customerId);
  const leadScore = leadScores.find((item) => item.customerId === customerId);
  const recommendationSet = recommendationSets.find((item) => item.customerId === customerId);
  if (!lead || !intent || !leadScore || !recommendationSet) notFound();

  const returnTo = safeReturnPath(query.returnTo);
  const detailHref = `/leads/${customerId}?returnTo=${encodeURIComponent(returnTo)}`;

  return (
    <div data-route="recommendations" className="mx-auto max-w-[1320px]">
      <Breadcrumbs items={[{ label: "今日线索", href: returnTo }, { label: "客户线索详情", href: detailHref }, { label: "推荐商品与解释" }]} />
      <PageHeader
        title="推荐商品与解释"
        description="从通过商品资格、风险和基础多样性护栏的候选中进行人工选择；原始排名、证据解释和人工决定彼此独立。"
        actions={<ButtonLink href={detailHref} variant="secondary">← 返回客户详情</ButtonLink>}
      />
      <TaskFlow customerId={customerId} current={2} />
      <ScopeBanner>
        <strong className="text-text-primary">MVP Batch 3 范围：</strong> 本页全部推荐、解释、得分与商品数据均为 Mock / Synthetic / Offline 固定样本；未接 GPT、推荐模型、真实数据库或外部业务系统。
      </ScopeBanner>

      <Suspense fallback={<PageLoading label="正在载入 Synthetic Mock 推荐候选" />}>
        <RecommendationWorkspace
          customerId={lead.customerId}
          lead={lead}
          intent={intent}
          leadScore={leadScore}
          recommendationSet={recommendationSet}
          evidence={evidence}
          returnTo={returnTo}
        />
      </Suspense>
    </div>
  );
}

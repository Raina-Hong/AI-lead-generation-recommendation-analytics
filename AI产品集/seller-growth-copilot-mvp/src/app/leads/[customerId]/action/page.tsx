import type { Metadata } from "next";
import { Badge, Breadcrumbs, ButtonLink, PageHeader, RoutePlaceholder, ScopeBanner, TaskFlow } from "@/components/ui";
import { actionDrafts, allowedActionSets } from "@/data/mock-data";

export const metadata: Metadata = { title: "AI 行动审核" };

export function generateStaticParams() {
  return [{ customerId: "C-1048" }];
}

export default async function ActionPage({ params, searchParams }: PageProps<"/leads/[customerId]/action">) {
  const { customerId } = await params;
  const query = await searchParams;
  const selectedProduct = typeof query.selectedProduct === "string" ? query.selectedProduct : "SKU-2841";
  const draft = actionDrafts[0];
  const allowed = allowedActionSets[0];

  return (
    <div data-route="action-review">
      <Breadcrumbs items={[{ label: "今日线索", href: "/leads" }, { label: customerId, href: `/leads/${customerId}` }, { label: "AI 行动审核" }]} />
      <PageHeader
        title="AI 行动审核"
        description="在受控数据、允许动作和安全规则内准备建议，并保留商家最终决定权。"
        actions={<ButtonLink href={`/leads/${customerId}/recommendations?selectedProduct=${selectedProduct}`} variant="secondary">更改商品</ButtonLink>}
      />
      <TaskFlow customerId={customerId} current={3} />
      <ScopeBanner>
        <strong className="text-text-primary">GPT 尚未接入：</strong> 本页只展示 ActionDraft 契约的 Ready 骨架，不生成话术、不调用后端，也不会联系客户、发送消息或发放优惠。
      </ScopeBanner>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-5">
          <RoutePlaceholder title="已确认行动上下文" description="客户、商品、证据与允许动作来自同一 Mock 契约。">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-surface-muted p-4"><div className="text-xs text-text-tertiary">客户</div><div className="mt-1 font-semibold">林澄 · {customerId}</div></div>
              <div className="rounded-xl bg-surface-muted p-4"><div className="text-xs text-text-tertiary">已选商品</div><div className="mt-1 font-semibold">{selectedProduct}</div></div>
              <div className="rounded-xl bg-surface-muted p-4"><div className="text-xs text-text-tertiary">草稿状态</div><div className="mt-1 font-semibold text-warning">{draft.status}</div></div>
            </div>
          </RoutePlaceholder>

          <RoutePlaceholder title="结构化行动草稿" description="后续 GPT 垂直切片必须输出固定 Schema 并通过程序化 Validator。">
            <div className="rounded-xl border border-dashed border-border-strong bg-surface-muted p-8 text-center">
              <span className="inline-flex size-12 items-center justify-center rounded-full bg-primary-subtle text-xl font-bold text-primary">✦</span>
              <h3 className="mt-4 font-semibold">尚未生成行动建议</h3>
              <p className="mx-auto mt-1 max-w-lg text-sm text-text-secondary">批次 1 不连接模型。这里预留生成进度、结构化草稿、证据引用、编辑与四类审核动作的位置。</p>
              <button type="button" disabled className="mt-4 cursor-not-allowed rounded-lg bg-border-strong px-4 py-2 font-semibold text-white">生成建议（后续批次）</button>
            </div>
          </RoutePlaceholder>
        </div>

        <div className="space-y-5">
          <RoutePlaceholder title="工作边界与安全检查" description="确定性规则必须在模型之外执行。">
            <ul className="space-y-3 text-sm">
              <li className="flex gap-2 text-success"><span>✓</span><span>必须人工审核</span></li>
              <li className="flex gap-2 text-success"><span>✓</span><span>唯一渠道：in_app_draft</span></li>
              <li className="flex gap-2 text-warning"><span>!</span><span>可用优惠：0 个</span></li>
              <li className="flex gap-2 text-danger"><span>×</span><span>禁止自动发送或执行</span></li>
            </ul>
          </RoutePlaceholder>
          <RoutePlaceholder title="允许动作集合" description="LLM 后续只能从该子集中选择。">
            <div className="flex flex-wrap gap-2">{allowed.actions.map((action) => <Badge key={action} tone="primary">{action}</Badge>)}</div>
          </RoutePlaceholder>
          <ButtonLink href={`/leads/${customerId}/action/confirm?draftId=${draft.id}`}>
            查看确认路由骨架 →
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}

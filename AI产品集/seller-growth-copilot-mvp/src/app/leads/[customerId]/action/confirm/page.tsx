import type { Metadata } from "next";
import { Badge, Breadcrumbs, ButtonLink, PageHeader, RoutePlaceholder, ScopeBanner, TaskFlow } from "@/components/ui";

export const metadata: Metadata = { title: "行动确认" };

export function generateStaticParams() {
  return [{ customerId: "C-1048" }];
}

export default async function ActionConfirmPage({ params, searchParams }: PageProps<"/leads/[customerId]/action/confirm">) {
  const { customerId } = await params;
  const query = await searchParams;
  const draftId = typeof query.draftId === "string" ? query.draftId : "DRAFT-C1048-001";

  return (
    <div data-route="action-confirm">
      <Breadcrumbs items={[{ label: "今日线索", href: "/leads" }, { label: customerId, href: `/leads/${customerId}` }, { label: "AI 行动", href: `/leads/${customerId}/action` }, { label: "行动确认" }]} />
      <PageHeader
        title="行动决策确认"
        description="最终保存前核对渠道、时间、系统校验与人工确认项。"
        actions={<ButtonLink href={`/leads/${customerId}/action`} variant="secondary">返回行动草稿</ButtonLink>}
      />
      <TaskFlow customerId={customerId} current={4} />
      <ScopeBanner>该子路由支持刷新和浏览器返回，但批次 1 不保存 Decision、不创建优惠，也不执行任何外部业务动作。</ScopeBanner>

      <div className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-5">
          <RoutePlaceholder title="已批准行动上下文" description={`Draft ID：${draftId}`}>
            <dl className="grid gap-4 text-sm sm:grid-cols-3">
              <div><dt className="text-text-tertiary">客户</dt><dd className="mt-1 font-semibold">林澄 · {customerId}</dd></div>
              <div><dt className="text-text-tertiary">商品</dt><dd className="mt-1 font-semibold">便携榨汁杯 · SKU-2841</dd></div>
              <div><dt className="text-text-tertiary">当前状态</dt><dd className="mt-1"><Badge tone="warning">待保存</Badge></dd></div>
            </dl>
          </RoutePlaceholder>
          <RoutePlaceholder title="最终发送内容预览" description="真实草稿将在批次 3 的人工审核闭环中提供。">
            <div className="rounded-xl border border-dashed border-border-strong bg-surface-muted p-6 text-sm text-text-secondary">暂无可保存草稿。批次 1 仅验证确认页的独立路由、布局与返回路径。</div>
          </RoutePlaceholder>
          <RoutePlaceholder title="执行设置" description="触达渠道与发送时间必须由人工明确选择。">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border p-4"><div className="text-xs text-text-tertiary">触达渠道</div><div className="mt-1 font-semibold text-warning">待人工选择</div></div>
              <div className="rounded-xl border border-border p-4"><div className="text-xs text-text-tertiary">发送时间</div><div className="mt-1 font-semibold text-warning">待人工决定</div></div>
            </div>
          </RoutePlaceholder>
        </div>
        <div className="space-y-5">
          <RoutePlaceholder title="决策保存前检查" description="所有项目通过后才允许保存决定。">
            <ul className="space-y-3 text-sm">
              {["草案必须经过人工审核", "商品与人工选择结果一致", "没有虚假优惠或资格承诺", "当前未执行任何客户触达"].map((item) => <li key={item} className="flex gap-2 text-success"><span>✓</span><span>{item}</span></li>)}
              <li className="flex gap-2 text-warning"><span>!</span><span>渠道与时间尚未选择</span></li>
            </ul>
          </RoutePlaceholder>
          <div className="rounded-xl border border-danger/15 bg-danger-subtle p-4 text-sm text-danger">保存按钮在批次 1 中保持禁用，避免误解为已具备真实执行能力。</div>
          <button type="button" disabled className="w-full cursor-not-allowed rounded-lg bg-border-strong px-4 py-3 font-semibold text-white">确认并保存决定（后续批次）</button>
          <div className="rounded-xl border border-synthetic/15 bg-synthetic-subtle p-4">
            <div className="text-sm font-semibold text-synthetic">仅验证路由</div>
            <p className="mt-1 text-xs leading-5 text-text-secondary">以下链接只检查 P5 默认 Tab 跳转，不代表草稿已保存、决策已完成或行动已执行。</p>
            <div className="mt-3">
              <ButtonLink href="/evaluation?tab=adoption" variant="secondary">仅验证路由：前往产品采用</ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

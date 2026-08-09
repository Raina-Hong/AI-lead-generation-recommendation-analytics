"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { FormEvent, KeyboardEvent, MouseEvent } from "react";
import { Badge } from "@/components/ui";
import { EvidenceDrawer } from "@/components/evidence-drawer";
import { PageEmpty } from "@/components/page-states";
import { StatePreview } from "@/components/state-preview";
import type { Evidence, LeadStage, LeadTask, LeadTaskStatus, PriorityBand } from "@/domain/contracts";

type SortOrder = "priority_desc" | "priority_asc";

const PAGE_SIZE = 6;
const priorityLabel: Record<PriorityBand, string> = { high: "高", medium: "中", low: "低" };
const stageLabel: Record<LeadStage, string> = { view: "浏览", click: "点击", cart: "加购", inquiry: "咨询" };
const statusLabel: Record<LeadTaskStatus, string> = {
  to_review: "待审核",
  in_review: "审核中",
  draft_generated: "草稿已生成",
  approved: "已批准",
  edited_and_approved: "编辑后批准",
  rejected: "已拒绝",
  deferred: "已暂缓",
};
const confidenceLabel = { high: "高置信度", medium: "中置信度", low: "低置信度" } as const;

function isPriority(value: string | null): value is PriorityBand {
  return value === "high" || value === "medium" || value === "low";
}

function isStage(value: string | null): value is LeadStage {
  return value === "view" || value === "click" || value === "cart" || value === "inquiry";
}

function isStatus(value: string | null): value is LeadTaskStatus {
  return value !== null && value in statusLabel;
}

function scoreColor(priority: PriorityBand) {
  if (priority === "high") return "text-danger";
  if (priority === "medium") return "text-warning";
  return "text-text-secondary";
}

function scoreBarColor(priority: PriorityBand) {
  if (priority === "high") return "bg-danger";
  if (priority === "medium") return "bg-warning";
  return "bg-text-tertiary";
}

export function LeadWorkbench({ leads, evidenceRecords }: { leads: LeadTask[]; evidenceRecords: Evidence[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const searchQuery = (searchParams.get("q") ?? "").trim();
  const rawStatus = searchParams.get("status");
  const status: LeadTaskStatus | "all" = rawStatus === "all" ? "all" : isStatus(rawStatus) ? rawStatus : "to_review";
  const rawPriority = searchParams.get("priority");
  const priority: PriorityBand | "all" = isPriority(rawPriority) ? rawPriority : "all";
  const intent = searchParams.get("intent") ?? "all";
  const rawStage = searchParams.get("stage");
  const stage: LeadStage | "all" = isStage(rawStage) ? rawStage : "all";
  const sort: SortOrder = searchParams.get("sort") === "priority_asc" ? "priority_asc" : "priority_desc";
  const rawPage = Number.parseInt(searchParams.get("page") ?? "1", 10);

  const intentOptions = Array.from(new Set(leads.map((lead) => lead.primaryIntent))).sort((a, b) => a.localeCompare(b, "zh-CN"));
  const normalizedSearch = searchQuery.toLocaleLowerCase("zh-CN");
  const filteredLeads = leads.filter((lead) => {
    const matchesSearch =
      !normalizedSearch ||
      lead.maskedName.toLocaleLowerCase("zh-CN").includes(normalizedSearch) ||
      lead.customerId.toLocaleLowerCase("zh-CN").includes(normalizedSearch);
    const matchesStatus = status === "all" || lead.status === status;
    const matchesPriority = priority === "all" || lead.priority === priority;
    const matchesIntent = intent === "all" || lead.primaryIntent === intent;
    const matchesStage = stage === "all" || lead.stage === stage;
    return matchesSearch && matchesStatus && matchesPriority && matchesIntent && matchesStage;
  });
  const sortedLeads = [...filteredLeads].sort((a, b) =>
    sort === "priority_desc" ? b.priorityScore - a.priorityScore : a.priorityScore - b.priorityScore,
  );
  const pageCount = Math.max(1, Math.ceil(sortedLeads.length / PAGE_SIZE));
  const currentPage = Number.isFinite(rawPage) ? Math.min(Math.max(rawPage, 1), pageCount) : 1;
  const visibleLeads = sortedLeads.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const evidenceId = searchParams.get("evidenceId");
  const selectedEvidence = evidenceRecords.find((item) => item.id === evidenceId);
  const selectedLead = selectedEvidence?.customerId ? leads.find((lead) => lead.customerId === selectedEvidence.customerId) : undefined;

  function hrefWith(updates: Record<string, string | null>, source = searchParams) {
    const next = new URLSearchParams(source.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
    });
    const query = next.toString();
    return query ? `${pathname}?${query}` : pathname;
  }

  function updateFilter(key: string, value: string, defaultValue = "all") {
    const normalized = value === defaultValue ? null : value;
    router.push(hrefWith({ [key]: normalized, page: null, evidenceId: null }));
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    updateFilter("q", String(formData.get("q") ?? "").trim(), "");
  }

  function clearFilters() {
    router.push("/leads");
  }

  const listParams = new URLSearchParams(searchParams.toString());
  listParams.delete("evidenceId");
  const listHref = listParams.toString() ? `/leads?${listParams.toString()}` : "/leads";
  const activeFilterCount = [
    Boolean(searchQuery),
    status !== "to_review",
    priority !== "all",
    intent !== "all",
    stage !== "all",
    sort !== "priority_desc",
  ].filter(Boolean).length;

  function detailHref(customerId: string) {
    return `/leads/${customerId}?returnTo=${encodeURIComponent(listHref)}`;
  }

  function handleRowClick(event: MouseEvent<HTMLTableRowElement>, customerId: string) {
    if ((event.target as HTMLElement).closest("a, button, input, select")) return;
    router.push(detailHref(customerId));
  }

  function handleRowKeyDown(event: KeyboardEvent<HTMLTableRowElement>, customerId: string) {
    if (event.key === "Enter") router.push(detailHref(customerId));
  }

  return (
    <>
      <section className="card mt-5 overflow-hidden shadow-sm" aria-labelledby="lead-table-title" data-lead-workbench>
        <div className="border-b border-border-strong bg-surface-muted p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2 id="lead-table-title" className="text-base font-bold text-text-primary">待审核线索</h2>
              <p className="mt-0.5 text-xs text-text-tertiary">筛选、排序与分页状态均保存在 URL；所有数据均为 Synthetic Mock。</p>
            </div>
            <span className="rounded-full bg-primary-subtle px-3 py-1 text-xs font-semibold text-primary-subtle-text">
              {activeFilterCount > 0 ? `${activeFilterCount} 个已修改条件` : "默认待审核视图"}
            </span>
          </div>

          <div className="grid gap-2 xl:grid-cols-[minmax(210px,1.2fr)_repeat(4,minmax(135px,0.7fr))_minmax(170px,0.9fr)_auto]">
            <form onSubmit={submitSearch} className="flex min-w-0" role="search">
              <input
                key={searchQuery}
                name="q"
                defaultValue={searchQuery}
                aria-label="搜索客户名或脱敏ID"
                placeholder="搜索客户或脱敏 ID"
                className="h-10 min-w-0 flex-1 rounded-l-lg border border-r-0 border-border-strong bg-surface px-3 text-sm text-text-primary placeholder:text-text-tertiary"
              />
              <button type="submit" className="h-10 rounded-r-lg border border-primary bg-primary px-3 text-sm font-semibold text-white hover:bg-primary-hover">搜索</button>
            </form>

            <select aria-label="任务状态" value={status} onChange={(event) => updateFilter("status", event.target.value, "to_review")} className="h-10 rounded-lg border border-border-strong bg-surface px-3 text-sm text-text-primary">
              <option value="to_review">状态：待审核</option>
              <option value="all">全部任务状态</option>
              <option value="in_review">审核中</option>
              <option value="draft_generated">草稿已生成</option>
              <option value="approved">已批准</option>
              <option value="deferred">已暂缓</option>
            </select>
            <select aria-label="优先级" value={priority} onChange={(event) => updateFilter("priority", event.target.value)} className="h-10 rounded-lg border border-border-strong bg-surface px-3 text-sm text-text-primary">
              <option value="all">全部优先级</option>
              <option value="high">高优先级</option>
              <option value="medium">中优先级</option>
              <option value="low">低优先级</option>
            </select>
            <select aria-label="主要意图" value={intent} onChange={(event) => updateFilter("intent", event.target.value)} className="h-10 rounded-lg border border-border-strong bg-surface px-3 text-sm text-text-primary">
              <option value="all">全部意图</option>
              {intentOptions.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <select aria-label="购买阶段" value={stage} onChange={(event) => updateFilter("stage", event.target.value)} className="h-10 rounded-lg border border-border-strong bg-surface px-3 text-sm text-text-primary">
              <option value="all">全部阶段</option>
              <option value="view">浏览</option>
              <option value="click">点击</option>
              <option value="cart">加购</option>
              <option value="inquiry">咨询</option>
            </select>
            <select aria-label="优先级排序" value={sort} onChange={(event) => updateFilter("sort", event.target.value, "priority_desc")} className="h-10 rounded-lg border border-border-strong bg-surface px-3 text-sm text-text-primary">
              <option value="priority_desc">优先级从高到低</option>
              <option value="priority_asc">优先级从低到高</option>
            </select>
            <button type="button" onClick={clearFilters} className="h-10 whitespace-nowrap rounded-lg px-3 text-sm font-semibold text-text-secondary hover:bg-primary-subtle hover:text-primary">清除筛选</button>
          </div>
        </div>

        {visibleLeads.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1180px] border-collapse text-left">
                <thead className="border-b border-border-strong bg-surface-muted text-xs font-semibold text-text-secondary">
                  <tr>
                    <th className="w-24 px-4 py-3">优先级</th>
                    <th className="w-28 px-4 py-3">客户</th>
                    <th className="w-32 px-4 py-3">线索评分 ⓘ</th>
                    <th className="w-36 px-4 py-3">主要意图</th>
                    <th className="w-24 px-4 py-3">购买阶段</th>
                    <th className="min-w-64 px-4 py-3">关键证据</th>
                    <th className="w-44 px-4 py-3">建议动作</th>
                    <th className="w-24 px-4 py-3">处理状态</th>
                    <th className="w-24 px-4 py-3">最后活跃</th>
                    <th className="w-10 px-3 py-3"><span className="sr-only">进入详情</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {visibleLeads.map((lead) => {
                    const rank = sortedLeads.findIndex((item) => item.id === lead.id) + 1;
                    const rowHref = detailHref(lead.customerId);
                    return (
                      <tr
                        key={lead.id}
                        data-customer-row={lead.customerId}
                        tabIndex={0}
                        onClick={(event) => handleRowClick(event, lead.customerId)}
                        onKeyDown={(event) => handleRowKeyDown(event, lead.customerId)}
                        className={`h-20 cursor-pointer bg-surface transition-colors hover:bg-primary-subtle/45 focus:bg-primary-subtle/45 ${lead.serviceRisk ? "border-l-4 border-l-danger" : ""}`}
                      >
                        <td className="px-4 py-3"><span className={`numeric font-bold ${scoreColor(lead.priority)}`}>{String(rank).padStart(2, "0")} · {priorityLabel[lead.priority]}</span></td>
                        <td className="px-4 py-3">
                          <Link href={rowHref} className="font-bold text-text-primary hover:text-primary hover:underline">
                            {lead.maskedName}{lead.serviceRisk ? <span className="ml-1 text-danger" aria-label="服务风险">△</span> : null}
                          </Link>
                          <div className="numeric mt-0.5 text-xs text-text-tertiary">{lead.customerId}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className={`numeric text-base font-bold ${scoreColor(lead.priority)}`}>{lead.priorityScore}</div>
                          <div className="mt-1 h-1.5 w-20 overflow-hidden rounded-full bg-border"><div className={`h-full ${scoreBarColor(lead.priority)}`} style={{ width: `${lead.priorityScore}%` }} /></div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-text-primary">{lead.primaryIntent}</div>
                          <div className="mt-1"><Badge tone={lead.confidence === "high" ? "success" : lead.confidence === "medium" ? "primary" : "neutral"}>{confidenceLabel[lead.confidence]}</Badge></div>
                        </td>
                        <td className="px-4 py-3 text-text-primary">{stageLabel[lead.stage]}</td>
                        <td className="px-4 py-3">
                          <div className="text-sm font-medium text-text-primary">{lead.evidenceSummary}</div>
                          <Link href={hrefWith({ evidenceId: lead.evidenceIds[0] })} className={`numeric mt-1 inline-block text-xs font-semibold hover:underline ${lead.serviceRisk ? "text-danger" : "text-primary"}`}>
                            {lead.evidenceIds[0]} · {lead.evidenceDetail}
                          </Link>
                        </td>
                        <td className="px-4 py-3"><span className="inline-flex rounded-full bg-synthetic-subtle px-2.5 py-1 text-xs font-semibold text-synthetic">{lead.suggestedAction}</span></td>
                        <td className="px-4 py-3"><Badge tone="warning">{statusLabel[lead.status]}</Badge></td>
                        <td className="px-4 py-3 text-sm text-text-tertiary">{lead.lastActiveLabel}</td>
                        <td className="px-3 py-3 text-right"><Link href={rowHref} aria-label={`查看${lead.maskedName}的客户线索详情`} className="text-xl text-text-tertiary hover:text-primary">›</Link></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col items-center justify-between gap-3 border-t border-border-strong bg-surface px-4 py-3 sm:flex-row">
              <span className="text-sm text-text-secondary">共 {sortedLeads.length} 条匹配线索 · 第 {currentPage} / {pageCount} 页</span>
              <nav aria-label="线索分页" className="flex items-center gap-1">
                <Link aria-disabled={currentPage === 1} tabIndex={currentPage === 1 ? -1 : undefined} href={hrefWith({ page: currentPage > 2 ? String(currentPage - 1) : null, evidenceId: null })} className={`flex size-8 items-center justify-center rounded border border-border-strong ${currentPage === 1 ? "pointer-events-none text-border-strong" : "text-text-secondary hover:bg-surface-muted"}`}>‹</Link>
                {Array.from({ length: pageCount }, (_, index) => index + 1).map((page) => (
                  <Link key={page} href={hrefWith({ page: page === 1 ? null : String(page), evidenceId: null })} aria-current={page === currentPage ? "page" : undefined} className={`flex size-8 items-center justify-center rounded border text-sm font-semibold ${page === currentPage ? "border-primary bg-primary text-white" : "border-border-strong text-text-primary hover:bg-surface-muted"}`}>{page}</Link>
                ))}
                <Link aria-disabled={currentPage === pageCount} tabIndex={currentPage === pageCount ? -1 : undefined} href={hrefWith({ page: String(currentPage + 1), evidenceId: null })} className={`flex size-8 items-center justify-center rounded border border-border-strong ${currentPage === pageCount ? "pointer-events-none text-border-strong" : "text-text-secondary hover:bg-surface-muted"}`}>›</Link>
              </nav>
            </div>
          </>
        ) : (
          <div className="p-5">
            <PageEmpty
              title="当前筛选没有匹配线索"
              description="没有找到符合搜索词与筛选条件的 Synthetic Mock 线索。可以清除筛选，或返回默认待审核列表。"
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <button type="button" onClick={clearFilters} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover">清除筛选</button>
                  <Link href="/leads" className="rounded-lg border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-text-primary hover:bg-surface-muted">返回列表</Link>
                </div>
              }
            />
          </div>
        )}
      </section>

      <StatePreview />

      {selectedEvidence ? (
        <EvidenceDrawer
          evidence={selectedEvidence}
          closeHref={listHref}
          customerLabel={selectedLead ? `${selectedLead.maskedName} · ${selectedLead.customerId}` : selectedEvidence.customerId}
        />
      ) : null}
    </>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { PageEmpty, PageError, PageLoading } from "@/components/page-states";

type PreviewState = "loading" | "empty" | "error";

export function StatePreview() {
  const [active, setActive] = useState<PreviewState>("loading");
  const labels: Record<PreviewState, string> = {
    loading: "Loading",
    empty: "Empty",
    error: "Error",
  };

  return (
    <section className="mt-8" aria-labelledby="state-preview-title">
      <div className="mb-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 id="state-preview-title" className="text-xl font-semibold text-text-primary">共用页面状态</h2>
          <p className="mt-1 text-sm text-text-secondary">点击切换检查 Loading、Empty 与 Error 组件。</p>
        </div>
        <div className="inline-flex w-fit rounded-lg border border-border bg-surface p-1" role="tablist" aria-label="状态预览">
          {(Object.keys(labels) as PreviewState[]).map((state) => (
            <button
              key={state}
              type="button"
              role="tab"
              aria-selected={active === state}
              aria-controls={`state-preview-panel-${state}`}
              id={`state-preview-tab-${state}`}
              onClick={() => setActive(state)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                active === state ? "bg-primary text-white" : "text-text-secondary hover:bg-surface-muted"
              }`}
            >
              {labels[state]}
            </button>
          ))}
        </div>
      </div>
      <div
        id={`state-preview-panel-${active}`}
        role="tabpanel"
        aria-labelledby={`state-preview-tab-${active}`}
        aria-live="polite"
        className="min-h-64"
      >
        {active === "loading" ? <PageLoading label="正在载入线索列表 Skeleton" /> : null}
        {active === "empty" ? (
          <PageEmpty
            title="今日没有待审核线索"
            description="当前筛选条件没有匹配结果；可以清除筛选，或返回完整线索列表。"
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setActive("loading")}
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
                >
                  清除筛选
                </button>
                <Link href="/leads" className="rounded-lg border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-text-primary hover:bg-surface-muted">
                  返回列表
                </Link>
              </div>
            }
          />
        ) : null}
        {active === "error" ? (
          <PageError
            title="线索列表刷新失败"
            description="暂时无法取得最新 Mock 列表；已加载的产品壳层与导航仍然可用。"
            action={
              <button
                type="button"
                onClick={() => setActive("loading")}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
              >
                重新加载
              </button>
            }
          />
        ) : null}
      </div>
    </section>
  );
}

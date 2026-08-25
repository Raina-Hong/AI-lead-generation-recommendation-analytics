"use client";

import { PageError } from "@/components/page-states";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <PageError
      title="页面暂时无法载入"
      description="产品壳层与已成功加载的导航仍然可用。"
      action={<button type="button" onClick={reset} className="rounded-lg bg-primary px-4 py-2 font-semibold text-white hover:bg-primary-hover">重新加载</button>}
    />
  );
}

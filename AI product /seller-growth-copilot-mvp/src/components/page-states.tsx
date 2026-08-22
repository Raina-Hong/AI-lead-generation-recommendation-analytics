import type { ReactNode } from "react";

export function PageLoading({ label = "正在载入页面数据" }: { label?: string }) {
  return (
    <section role="status" aria-live="polite" aria-busy="true" aria-label={label} className="card min-h-64 p-6">
      <div className="skeleton-shimmer h-5 w-40 rounded-md" />
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="skeleton-shimmer h-24 rounded-xl" />
        ))}
      </div>
      <div className="mt-4 space-y-3">
        <div className="skeleton-shimmer h-12 rounded-lg" />
        <div className="skeleton-shimmer h-12 rounded-lg" />
      </div>
      <span className="sr-only">{label}</span>
    </section>
  );
}

export function PageEmpty({
  title = "暂无数据",
  description = "当前条件下没有可展示的内容。",
  action,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <section role="status" aria-live="polite" className="card flex min-h-64 flex-col items-center justify-center px-6 py-10 text-center">
      <span aria-hidden className="flex size-12 items-center justify-center rounded-full bg-primary-subtle text-2xl font-bold text-primary">⌕</span>
      <h2 className="mt-4 text-base font-semibold text-text-primary">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-text-secondary">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </section>
  );
}

export function PageError({
  title = "暂时无法载入",
  description = "已成功载入的内容会被保留，请稍后重试。",
  action,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <section role="alert" aria-live="assertive" className="card flex min-h-64 flex-col items-center justify-center border-danger/20 bg-danger-subtle/40 px-6 py-10 text-center">
      <span aria-hidden className="flex size-12 items-center justify-center rounded-full bg-danger-subtle text-xl font-bold text-danger">!</span>
      <h2 className="mt-4 text-base font-semibold text-text-primary">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-text-secondary">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </section>
  );
}

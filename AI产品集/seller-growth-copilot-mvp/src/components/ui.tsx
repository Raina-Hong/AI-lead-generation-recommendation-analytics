import Link from "next/link";
import type { ReactNode } from "react";

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "primary" | "success" | "warning" | "danger" | "synthetic";
}) {
  const tones = {
    neutral: "bg-surface-muted text-text-secondary border-border",
    primary: "bg-primary-subtle text-primary-subtle-text border-primary/10",
    success: "bg-success-subtle text-success border-success/10",
    warning: "bg-warning-subtle text-warning border-warning/10",
    danger: "bg-danger-subtle text-danger border-danger/10",
    synthetic: "bg-synthetic-subtle text-synthetic border-synthetic/10",
  };

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
}) {
  const variants = {
    primary: "border-primary bg-primary text-white hover:bg-primary-hover",
    secondary: "border-border-strong bg-surface text-text-primary hover:bg-surface-muted",
    ghost: "border-transparent bg-transparent text-primary hover:bg-primary-subtle",
  };

  return (
    <Link
      href={href}
      className={`inline-flex min-h-10 items-center justify-center rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${variants[variant]}`}
    >
      {children}
    </Link>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: ReactNode;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-start">
      <div>
        {eyebrow ? <div className="mb-2 text-sm text-text-secondary">{eyebrow}</div> : null}
        <h1 className="text-[28px] font-bold leading-9 tracking-[-0.01em] text-text-primary">{title}</h1>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-text-secondary">{description}</p>
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

export function ScopeBanner({ children }: { children: ReactNode }) {
  return (
    <div className="mb-6 flex items-start gap-3 rounded-xl border border-synthetic/15 bg-synthetic-subtle px-4 py-3 text-sm text-text-secondary">
      <span aria-hidden className="mt-0.5 font-bold text-synthetic">i</span>
      <div>{children}</div>
    </div>
  );
}

export function Breadcrumbs({ items }: { items: Array<{ label: string; href?: string }> }) {
  return (
    <nav aria-label="面包屑" className="mb-3 flex flex-wrap items-center gap-2 text-sm text-text-secondary">
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className="flex items-center gap-2">
          {index > 0 ? <span aria-hidden>›</span> : null}
          {item.href ? (
            <Link href={item.href} className="hover:text-primary hover:underline">{item.label}</Link>
          ) : (
            <span aria-current="page" className="text-text-primary">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function TaskFlow({ customerId, current, lockConfirmation = false }: { customerId: string; current: 1 | 2 | 3 | 4; lockConfirmation?: boolean }) {
  const steps = [
    { label: "线索详情", href: `/leads/${customerId}` },
    { label: "商品推荐", href: `/leads/${customerId}/recommendations` },
    { label: "AI 行动", href: `/leads/${customerId}/action` },
    { label: "行动确认", href: `/leads/${customerId}/action/confirm?draftId=DRAFT-C1048-001` },
  ];

  return (
    <ol aria-label="任务步骤" className="mb-6 grid gap-2 rounded-xl border border-border bg-surface p-2 sm:grid-cols-4">
      {steps.map((step, index) => {
        const stepNo = index + 1;
        const active = stepNo === current;
        const done = stepNo < current;
        const locked = lockConfirmation && stepNo === 4;
        const content = (
          <>
            <span className={`flex size-6 items-center justify-center rounded-full text-xs ${active ? "bg-primary text-white" : done ? "bg-success text-white" : "bg-surface-muted text-text-secondary"}`}>
              {done ? "✓" : stepNo}
            </span>
            {step.label}
          </>
        );
        const className = `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
          active
            ? "bg-primary-subtle text-primary-subtle-text"
            : done
              ? "text-success hover:bg-success-subtle"
              : locked
                ? "cursor-not-allowed text-text-tertiary"
                : "text-text-secondary hover:bg-surface-muted"
        }`;
        return (
          <li key={step.label}>
            {locked ? (
              <span aria-disabled="true" title="完成 Validator 与人工批准后进入" className={className}>{content}</span>
            ) : (
              <Link href={step.href} aria-current={active ? "step" : undefined} className={className}>{content}</Link>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function KpiCard({ label, value, hint, tone = "default" }: { label: string; value: ReactNode; hint: string; tone?: "default" | "danger" | "success" }) {
  const valueColor = tone === "danger" ? "text-danger" : tone === "success" ? "text-success" : "text-text-primary";
  return (
    <div className="card p-4">
      <div className="text-sm font-semibold text-text-secondary">{label}</div>
      <div className={`numeric mt-2 text-3xl font-bold ${valueColor}`}>{value}</div>
      <div className="mt-1 text-xs text-text-tertiary">{hint}</div>
    </div>
  );
}

export function RoutePlaceholder({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <section className="card overflow-hidden">
      <div className="border-b border-border bg-surface-muted px-5 py-4">
        <h2 className="text-base font-semibold text-text-primary">{title}</h2>
        <p className="mt-1 text-sm text-text-secondary">{description}</p>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

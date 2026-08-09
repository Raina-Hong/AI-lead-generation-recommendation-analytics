"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const navigation = [
  { href: "/leads", label: "今日线索", symbol: "▣", match: "/leads" },
  { href: "/evaluation?tab=adoption", label: "效果与评测", symbol: "▥", match: "/evaluation" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[220px] flex-col border-r border-border bg-surface px-4 py-6 lg:flex">
        <Link href="/leads" className="mb-8 flex items-center gap-3 rounded-lg px-1 py-1">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-sm font-bold tracking-tight text-white">
            SG
          </span>
          <span>
            <span className="block text-[17px] font-bold leading-5 text-primary">Seller Growth</span>
            <span className="block text-[17px] font-bold leading-5 text-primary">Copilot</span>
          </span>
        </Link>

        <nav aria-label="一级导航" className="space-y-2">
          {navigation.map((item) => {
            const active = pathname.startsWith(item.match);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-10 items-center gap-3 rounded-lg px-3 font-semibold transition-colors ${
                  active
                    ? "bg-primary-subtle text-primary-subtle-text"
                    : "text-text-secondary hover:bg-surface-muted hover:text-text-primary"
                }`}
              >
                <span aria-hidden className="text-base">{item.symbol}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-1 border-t border-border pt-4 text-xs text-text-tertiary">
          <div className="rounded-lg px-3 py-2">使用帮助</div>
          <div className="rounded-lg px-3 py-2">产品说明 · MVP 批次 3（P1 / P2 / P3）</div>
        </div>
      </aside>

      <div className="min-h-screen lg:ml-[220px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface/95 px-4 backdrop-blur md:px-6">
          <div className="flex items-center gap-3">
            <Link href="/leads" className="flex items-center gap-2 font-bold text-primary lg:hidden">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-xs text-white">SG</span>
              <span>Seller Growth Copilot</span>
            </Link>
            <div className="hidden items-center gap-3 lg:flex">
              <span className="font-semibold text-text-primary">星河生活馆</span>
              <span className="h-4 w-px bg-border-strong" />
              <span className="text-text-secondary">商家运营</span>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="hidden text-xs text-text-secondary sm:inline">数据截至 2026-08-05 09:00 AEST</span>
            <span className="inline-flex items-center rounded-full bg-synthetic-subtle px-3 py-1 text-xs font-semibold text-synthetic">
              ✦ 合成演示
            </span>
            <span aria-label="演示用户" className="flex size-8 items-center justify-center rounded-full border border-border bg-primary-subtle text-xs font-bold text-primary">
              RH
            </span>
          </div>
        </header>

        <div className="border-b border-border bg-surface px-4 py-2 lg:hidden">
          <nav aria-label="移动端一级导航" className="flex gap-2">
            {navigation.map((item) => {
              const active = pathname.startsWith(item.match);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                    active ? "bg-primary-subtle text-primary" : "text-text-secondary"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <main className="mx-auto w-full max-w-[1480px] px-4 py-6 md:px-6 md:py-8">{children}</main>
      </div>
    </div>
  );
}

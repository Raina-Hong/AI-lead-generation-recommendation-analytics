# Seller Growth Copilot 设计规范（批次 1）

设计目标：可信、证据优先、桌面任务优先，并明确区分 AI 建议与人工最终决定。

## 颜色

| 语义 | 色值 |
|---|---|
| Primary | `#4F46E5` |
| Primary hover | `#4338CA` |
| Primary subtle | `#EEF2FF` |
| Background | `#F7F8FA` |
| Surface | `#FFFFFF` |
| Text primary | `#111827` |
| Text secondary | `#475467` |
| Border | `#E5E7EB` |
| Success | `#15803D` |
| Warning | `#B54708` |
| Danger | `#B42318` |
| Synthetic demo | `#6941C6` |

关键状态不得只依赖颜色，必须同时提供文字、图形符号或标签。

## 字体

字体栈：`Noto Sans SC, Inter, system-ui, sans-serif`。

- 页面标题：28 / 36，700；
- 区块标题：20 / 28，600；
- 卡片标题：16 / 24，600；
- 正文：14 / 20，400；
- 辅助说明：12 / 16，400；
- 数字使用 tabular numbers。

## 间距与圆角

- 间距：4、8、12、16、24、32、48px；
- 圆角：4、6、8、10、12px；pill 为 999px；
- 侧栏宽度：220px；
- 顶栏高度：64px；
- 桌面设计基准：1440px。

## 基础组件

- 一级导航：默认、hover、selected；
- Button：primary、secondary、ghost、disabled；
- Badge：neutral、primary、success、warning、danger、synthetic；
- Card / KPI Card / Route Placeholder；
- Page Header、Breadcrumbs、Task Flow；
- PageLoading、PageEmpty、PageError。

CSS 令牌位于 `src/app/globals.css`，TypeScript 镜像位于 `src/design/tokens.ts`。

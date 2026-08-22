---
version: "alpha"
name: Seller Growth Copilot
description: A trustworthy, evidence-first enterprise SaaS design system for an AI-assisted e-commerce lead review and seller action workflow.
colors:
  primary: "#4F46E5"
  on-primary: "#FFFFFF"
  primary-hover: "#4338CA"
  primary-subtle: "#EEF2FF"
  primary-subtle-text: "#3730A3"
  background: "#F7F8FA"
  surface: "#FFFFFF"
  surface-muted: "#F9FAFB"
  text-primary: "#111827"
  text-secondary: "#475467"
  text-tertiary: "#667085"
  border: "#E5E7EB"
  border-strong: "#D0D5DD"
  focus: "#4F46E5"
  success: "#15803D"
  success-subtle: "#ECFDF3"
  warning: "#B54708"
  warning-subtle: "#FFFAEB"
  danger: "#B42318"
  danger-subtle: "#FEF3F2"
  priority-high: "#B42318"
  priority-high-subtle: "#FFF1F0"
  priority-medium: "#B54708"
  priority-medium-subtle: "#FFFAEB"
  priority-low: "#475467"
  priority-low-subtle: "#F2F4F7"
  synthetic: "#6941C6"
  synthetic-subtle: "#F4F3FF"
  disabled: "#667085"
typography:
  page-title:
    fontFamily: "Noto Sans SC, Inter, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: "36px"
    letterSpacing: "-0.01em"
  section-title:
    fontFamily: "Noto Sans SC, Inter, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: "28px"
  card-title:
    fontFamily: "Noto Sans SC, Inter, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: "24px"
  body-lg:
    fontFamily: "Noto Sans SC, Inter, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "24px"
  body-md:
    fontFamily: "Noto Sans SC, Inter, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
  body-sm:
    fontFamily: "Noto Sans SC, Inter, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "18px"
  label-md:
    fontFamily: "Noto Sans SC, Inter, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: "20px"
  label-sm:
    fontFamily: "Noto Sans SC, Inter, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: "16px"
  caption:
    fontFamily: "Noto Sans SC, Inter, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "16px"
  numeric:
    fontFamily: "Inter, Noto Sans SC, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: "20px"
    fontFeature: "tnum"
rounded:
  none: "0px"
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "12px"
  pill: "999px"
spacing:
  none: "0px"
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "32px"
  3xl: "48px"
components:
  app-canvas:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text-primary}"
    typography: "{typography.body-md}"
    width: "1440px"
  app-sidebar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-secondary}"
    width: "220px"
  app-topbar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    height: "64px"
  nav-item:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "10px 12px"
  nav-item-selected:
    backgroundColor: "{colors.primary-subtle}"
    textColor: "{colors.primary-subtle-text}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "10px 12px"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "10px 16px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "10px 16px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "10px 16px"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "10px 16px"
  button-disabled:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.disabled}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "10px 16px"
  input-default:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "10px 12px"
  input-focus:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "10px 12px"
  card-default:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: "20px"
  card-muted:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: "16px"
  table-header:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.label-sm}"
    height: "44px"
    padding: "12px 16px"
  table-row:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    typography: "{typography.body-md}"
    height: "72px"
    padding: "12px 16px"
  table-row-selected:
    backgroundColor: "{colors.primary-subtle}"
    textColor: "{colors.text-primary}"
    typography: "{typography.body-md}"
    height: "72px"
    padding: "12px 16px"
  badge-high:
    backgroundColor: "{colors.priority-high-subtle}"
    textColor: "{colors.priority-high}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.pill}"
    padding: "4px 8px"
  badge-medium:
    backgroundColor: "{colors.priority-medium-subtle}"
    textColor: "{colors.priority-medium}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.pill}"
    padding: "4px 8px"
  badge-low:
    backgroundColor: "{colors.priority-low-subtle}"
    textColor: "{colors.priority-low}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.pill}"
    padding: "4px 8px"
  badge-success:
    backgroundColor: "{colors.success-subtle}"
    textColor: "{colors.success}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.pill}"
    padding: "4px 8px"
  badge-synthetic:
    backgroundColor: "{colors.synthetic-subtle}"
    textColor: "{colors.synthetic}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.pill}"
    padding: "4px 8px"
  alert-warning:
    backgroundColor: "{colors.warning-subtle}"
    textColor: "{colors.warning}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
  alert-error:
    backgroundColor: "{colors.danger-subtle}"
    textColor: "{colors.danger}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
  ai-draft-panel:
    backgroundColor: "{colors.primary-subtle}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: "20px"
  merchant-decision-panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: "20px"
  evidence-link:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.xs}"
    padding: "2px 4px"
  evidence-drawer:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    width: "420px"
    padding: "24px"
  sticky-action-bar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    height: "72px"
    padding: "16px 24px"
  focus-ring:
    backgroundColor: "{colors.focus}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    size: "2px"
  divider:
    backgroundColor: "{colors.border}"
    height: "1px"
  border-reference:
    backgroundColor: "{colors.border-strong}"
    height: "1px"
  metadata:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-tertiary}"
    typography: "{typography.caption}"
---

## Overview

Seller Growth Copilot is an evidence-first AI growth workspace for small and medium-sized e-commerce merchants. It helps a merchant move through a controlled task flow:

**Lead → Evidence → Recommendation → AI Action → Human Decision → Evaluation**

The visual identity must feel professional, trustworthy, calm, modern, and operational. It should resemble a mature B2B SaaS product used for daily decisions, not a marketing website, generic CRM, BI dashboard, or open-ended chatbot.

The interface follows seven principles:

1. **Desktop first:** Design for a 1440px-wide operational workspace.
2. **One task per page:** Each screen answers one primary user question.
3. **Evidence first:** Scores and AI conclusions always provide a visible path to supporting evidence.
4. **Progressive disclosure:** Show decisive information by default; place source detail, field definitions, and version metadata in drawers, tooltips, or expandable sections.
5. **State clarity:** Loading, validated, needs review, saved, failed, stale, and synthetic states must be visually distinct.
6. **Human–AI boundary:** AI suggestions and final merchant decisions must occupy separate, labelled visual regions.
7. **Calibrated confidence:** Never imply certainty through unsupported precision. Pair numeric values with plain-language labels and reasons.

All visible product copy is Simplified Chinese except the product name “Seller Growth Copilot”, “Lead Score”, necessary model or Prompt version strings, and standard IDs. Use direct, non-technical language for merchant-facing errors and risk notices.

## Colors

The palette uses cool neutrals and restrained indigo to create a trustworthy enterprise workspace. Colour communicates status but never replaces text, icons, or labels.

- **Primary indigo:** Use `primary` for the single dominant action, selected navigation, links, focus emphasis, and limited AI identity cues. Avoid flooding whole screens with purple.
- **Neutral foundation:** Use `background` for the application canvas, `surface` for task containers, and `surface-muted` for secondary areas and table headers.
- **Text:** Use `text-primary` for titles and decisions, `text-secondary` for supporting content, and `text-tertiary` only for low-priority metadata. Do not use light grey for essential instructions.
- **Success:** Use green only for verified evidence, completed validation, and successfully saved decisions. AI-generated content is not automatically a success state.
- **Warning:** Use amber for uncertainty, conflicting evidence, low confidence, stale data, and mandatory review.
- **Danger:** Use red for prohibited actions, failed safety checks, destructive decisions, and critical errors. Never use large red page backgrounds.
- **Priority:** High, medium, and low priority always combine colour with explicit labels. High priority does not imply approval or safety.
- **Synthetic demo:** Use purple `synthetic` styling consistently for synthetic behaviour, demo data, and simulated offline experiment results. Never style simulated results as verified live business outcomes.
- **AI versus human:** AI draft surfaces use `primary-subtle`; the merchant’s final editable content stays on a white `surface` with a clear label.

Ensure all normal-sized text/background combinations meet WCAG AA contrast. Do not convey priority, risk, validation, or selection through colour alone.

## Typography

Use **Noto Sans SC** as the primary Simplified Chinese typeface, with **Inter** and system sans-serif fallbacks. The product should feel dense but easy to scan.

- Page titles use `page-title`; reserve this size for one title per page.
- Section titles and card titles establish hierarchy without oversized marketing typography.
- Primary interface copy uses `body-md`; secondary evidence detail may use `body-sm`.
- Buttons, filters, tabs, badges, and table headers use label tokens.
- Counts, scores, timestamps, percentages, and evaluation metrics use `numeric` with tabular numerals.
- Use sentence case in English labels. Avoid all-caps labels except short technical IDs.
- Keep merchant-facing paragraphs short. Prefer one idea per sentence and no more than three lines in default cards.
- Truncate long table content with an ellipsis only when a tooltip, drawer, or detail page exposes the full value.

## Layout

### Application shell

- Base canvas: 1440 × 1024px for high-fidelity Stitch screens; do not include browser chrome.
- Left navigation: fixed 220px width, white surface, subtle right divider.
- Top application bar: fixed 64px height, white surface, subtle bottom divider.
- Main content: 32px outer padding, 12-column grid, 24px gutters.
- Standard vertical rhythm: 24px between major sections, 16px inside task groups, and 8–12px between tightly related items.
- Right evidence drawer: 420px width. It overlays or compresses the main content without becoming a separate page.
- P3 and P4 may use a 72px sticky bottom action bar so the next step and review controls remain visible.

### Navigation and task flow

- Primary navigation contains only “今日线索” and “效果与评测”.
- P2–P4 are entered through the lead task flow and should not appear as extra primary navigation items.
- The top bar persistently shows the current merchant, synthetic demo label, data cutoff time, role, help, notification, and user identity.
- Detail pages preserve customer context and provide a clear route back to the lead queue.
- Use a compact progress indicator for the P2–P4 sequence when it improves orientation. Do not turn the task flow into a wizard that hides evidence.

### Information density

- Keep the primary task and decision controls above the fold.
- Use cards to group meaning, not to wrap every individual field.
- Tables are appropriate for the lead queue and failure-case lists; use cards for recommendation comparison and structured action review.
- Use a maximum of four compact task KPI cards in one row. These report workload status, not vanity metrics.
- Avoid excessive whitespace, oversized hero sections, decorative illustrations, and repeated summary cards.
- Page content may scroll; the sidebar and top bar remain stable. Returning to a list preserves filters, sorting, and scroll position.

### Responsive intent

V1 is desktop-first. At widths below 1200px, preserve the task hierarchy by collapsing secondary metadata and moving comparisons into stacked regions. Do not convert the core workflow into a mobile-first layout or horizontal carousel.

## Elevation & Depth

Use restrained depth. Structure should come primarily from background changes, borders, spacing, and typography.

- Default cards, tables, top bar, sidebar, and sticky action bar use a 1px neutral border with either no shadow or a very subtle shadow.
- Drawers and modal confirmations may use a soft shadow to clarify layering.
- Selected rows and cards use a light indigo surface plus border or side marker, not strong elevation.
- Hover states may increase border contrast or add a minimal shadow. Avoid floating cards that appear detached from the workflow.
- Do not use glassmorphism, translucent blur, neon glow, bevels, or heavy drop shadows.

Suggested shadow values for implementation:

- Card: `0 1px 2px rgba(16, 24, 40, 0.05)`
- Drawer or modal: `0 12px 32px rgba(16, 24, 40, 0.12)`
- Sticky action bar: `0 -4px 12px rgba(16, 24, 40, 0.06)`

## Shapes

- Use 8–12px radii for cards, inputs, drawers, alerts, and buttons.
- Use pill shapes only for compact badges, filters, and statuses.
- Primary buttons and form controls use an 8px radius and 40px height.
- Icons are simple 1.5–2px outline icons at 16–20px. Pair unfamiliar icons with text labels.
- Customer avatars use simple initials or restrained generated placeholders; never imply a real person in synthetic demo data.
- Dividers are 1px neutral lines. Avoid thick separators and decorative geometric shapes.
- Use small professional empty-state line illustrations only when they improve comprehension; keep them secondary to the next action.

## Components

### Application shell

- **Sidebar:** Product name and a simple abstract growth or spark mark at the top. Selected navigation uses a light indigo background and clear text. Secondary help links sit at the bottom.
- **Top bar:** Shows current merchant, `合成演示`, data cutoff time, role selector, help, notification, and avatar. The synthetic label and timestamp must remain readable but not dominate the page.
- **Page header:** Contains one page title, a concise task-oriented subtitle, current status or timestamp, and no more than two actions.

### Buttons and actions

- Each task region has one dominant primary action. Place secondary and tertiary actions after it in decreasing visual weight.
- Primary buttons trigger the next safe step, generation, or confirmed save. They never imply that a customer message will be sent automatically.
- Secondary buttons use a white surface and visible border. Text buttons are reserved for low-risk utilities such as “清除筛选” or “关闭”.
- Destructive or rejection actions require explicit wording and, when needed, a reason. Do not style “驳回” as the page’s default primary action.
- Disabled controls include explanatory text or a tooltip. Do not rely on reduced opacity alone.
- Do not include “自动联系”, “一键群发”, “立即发送”, or other autonomous outreach controls in V1.

### Inputs, filters, and tabs

- Inputs and select controls are 40px high with visible labels or meaningful placeholders.
- Active filters remain visible as chips and are never silently reset.
- Focus states use a 2px indigo ring plus the normal border.
- Search, filter, and sort controls should fit on one desktop toolbar when possible; wrap intentionally rather than compress labels.
- P5 uses four tabs within one page. Active tabs combine a label, stronger text, and a bottom or container indicator.

### Cards and task summaries

- Default cards have a white surface, subtle border, 10px radius, and 16–20px internal padding.
- Task KPI cards show a label, one value, and one short supporting line. Do not add trend charts unless the page is P5.
- Recommendation cards make product rank, product identity, price snapshot, fit evidence, quality, fulfilment, and risk comparable. The first-ranked product is not selected by default.
- A selected recommendation uses border, check icon, and subtle surface change. Selection must not overwrite or hide the original model rank.

### Tables

- Use sticky or clearly persistent headers for long tables. Keep the primary identity column stable when horizontal scrolling is unavoidable.
- Table headers are compact, neutral, and left-aligned except numeric columns.
- Rows use at least 64px height; allow 72–88px when two evidence lines are necessary.
- Make clickable rows visibly interactive with hover state and a trailing chevron. Do not add checkboxes when no batch action exists.
- Top-ranked items may use `01`, `02`, `03` markers or a thin high-priority side border. Avoid full red row fills.
- Show no more than two short evidence statements in a queue row. Open full evidence in a drawer.
- Every score, timestamp, status, and synthetic result retains enough metadata to identify its cutoff or version through visible copy, tooltip, or detail.

### Badges and statuses

- Status badges contain both text and colour. Keep them compact and sentence case.
- Distinguish workflow states such as `待审核`, `审核中`, `AI 草稿`, `已校验`, `需人工审核`, `已批准`, `编辑后批准`, `已驳回`, and `已暂缓`.
- “AI 草稿” never uses the same green verified styling as “已批准”.
- Confidence appears as `高置信度`, `中置信度`, or `低置信度`, optionally paired with a score and reason. Avoid unsupported decimal certainty.
- “合成演示” and “Simulated Offline Experiment” use the dedicated synthetic style everywhere.

### Evidence and explanation

- Evidence links use concise claim text plus, where space permits, an Evidence ID, source, and timestamp.
- Verified evidence uses a green check and explicit label. Uncertainty or contradiction uses an amber icon and reason.
- Evidence drawers show source, event time, claim, cutoff status, and version metadata. They do not include execution or approval buttons.
- Scores, intent labels, recommendation explanations, and AI rationales always expose a path to evidence.
- Tooltips explain models, versions, formulas, or fields; they do not hide information required to make the decision.

### AI draft and merchant decision

- AI-generated summaries, explanations, actions, and messages appear in a light indigo panel labelled `AI 建议` or `AI 草稿`.
- Merchant-editable final content appears in a separate white panel labelled `商家最终版本`.
- Preserve the original AI output when the merchant edits. Show differences or edit status when relevant.
- Generation progress uses three plain-language stages: retrieving evidence, generating, and validating.
- Validated output still displays `需要人工确认`; validation never implies automatic permission to send.
- Low confidence, conflict, after-sales risk, or prohibited marketing uses an amber or red review notice and may replace conversion actions with support, defer, or abstain.

### Alerts and system states

- **Loading:** Use skeletons that match the final layout. Do not show blank pages or fake data.
- **Empty:** Explain why no data is present and offer one safe next action.
- **Error:** State the failed part, retain data that loaded successfully, and offer retry when possible.
- **Stale:** Show the last successful update and an explicit refresh action. Never present stale data as live.
- **No permission:** Use a generic message without revealing whether another merchant or customer exists.
- **Fallback or abstention:** Explain why AI could not safely generate and provide a human next step. Do not expose rejected unsafe drafts.
- **Save failure:** Keep the current draft and show retry. Never display a false success state.

### P5 metrics and charts

- Keep product adoption, AI quality, failure cases, and simulated experiments in clearly separate tabs or regions.
- Every percentage shows a denominator or sample size nearby.
- Pair charts with exact values and plain-language labels. Use indigo as the main series, green for passed/verified, amber for caution, and red for failures.
- Do not combine live usability events, human evaluation, offline AI evaluation, and simulated A/B results into one undifferentiated KPI.
- Aggregate metrics must support drill-down to failure examples; chart decoration is secondary to inspectability.

### Accessibility and interaction

- Support keyboard navigation for tables, drawers, tabs, filters, recommendation selection, and review controls.
- Use a visible focus ring and logical tab order.
- Provide text alternatives for icons and clear accessible names for Evidence links.
- Do not use colour as the sole signal for priority, state, validation, or risk.
- Maintain at least 4.5:1 contrast for normal text and 3:1 for large text and essential UI boundaries.
- Respect reduced-motion preferences. Use 150–200ms transitions only for hover, drawer, or selection feedback.

## Do's and Don'ts

### Do

- Design a high-information-density B2B task workspace that helps the user act, not merely observe.
- Keep the hierarchy consistent: priority or context → evidence → recommendation → suggested action → human decision.
- Make the current merchant, data cutoff, synthetic/demo status, and task state easy to verify.
- Surface uncertainty, conflicts, missing data, risk, and version information at the point where they affect a decision.
- Keep AI outputs grounded, constrained, reviewable, and visually separate from human decisions.
- Preserve list filters, sorting, selection, and scroll position when users move through the workflow.
- Use real-looking but clearly synthetic names, masked IDs, and timestamps in high-fidelity demos.
- Use concise Chinese labels and familiar enterprise interaction patterns.

### Don't

- Do not create a landing page, marketing hero, consumer shopping assistant, generic CRM, or open-ended AI chat screen.
- Do not use gradients, glassmorphism, neon colours, oversized illustrations, large empty areas, or heavy shadows.
- Do not turn P1–P4 into a BI dashboard filled with GMV, revenue, ARPU, conversion trends, or unrelated charts.
- Do not let colour, Lead Score, or model confidence visually imply that an AI suggestion is approved.
- Do not invent products, discounts, inventory, delivery dates, quality guarantees, customer attributes, or real-time claims.
- Do not use completed purchases, reviews, returns, or delivery outcomes as evidence for a pre-purchase lead decision.
- Do not show post-cutoff events as supporting evidence.
- Do not hide contradictory evidence or unknown reliability.
- Do not auto-select the first recommended product or overwrite the model’s original rank after merchant selection.
- Do not provide automatic sending, bulk outreach, one-click campaigns, or any path that bypasses merchant review.
- Do not claim simulated offline A/B results prove live revenue or causal uplift.
- Do not expose real contact details, cross-merchant data, internal prompts, tool implementation details, or sensitive identifiers.

This file defines the persistent design system for every Seller Growth Copilot screen. Page-specific content, demo records, exact table columns, state variants, and interaction acceptance criteria belong in separate page prompts derived from the PRD.

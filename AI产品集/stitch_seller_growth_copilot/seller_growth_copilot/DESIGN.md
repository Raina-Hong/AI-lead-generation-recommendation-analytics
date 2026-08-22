---
version: alpha
name: Seller Growth Copilot
description: A trustworthy, evidence-first enterprise SaaS design system for an AI-assisted
  e-commerce lead review and seller action workflow.
colors:
  primary: '#4F46E5'
  on-primary: '#FFFFFF'
  primary-hover: '#4338CA'
  primary-subtle: '#EEF2FF'
  primary-subtle-text: '#3730A3'
  background: '#F7F8FA'
  surface: '#FFFFFF'
  surface-muted: '#F9FAFB'
  text-primary: '#111827'
  text-secondary: '#475467'
  text-tertiary: '#667085'
  border: '#E5E7EB'
  border-strong: '#D0D5DD'
  focus: '#4F46E5'
  success: '#15803D'
  success-subtle: '#ECFDF3'
  warning: '#B54708'
  warning-subtle: '#FFFAEB'
  danger: '#B42318'
  danger-subtle: '#FEF3F2'
  priority-high: '#B42318'
  priority-high-subtle: '#FFF1F0'
  priority-medium: '#B54708'
  priority-medium-subtle: '#FFFAEB'
  priority-low: '#475467'
  priority-low-subtle: '#F2F4F7'
  synthetic: '#6941C6'
  synthetic-subtle: '#F4F3FF'
  disabled: '#667085'
  surface-dim: '#dcd8e5'
  surface-bright: '#fcf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f2ff'
  surface-container: '#f0ecf9'
  surface-container-high: '#eae6f4'
  surface-container-highest: '#e4e1ee'
  on-surface: '#1b1b24'
  on-surface-variant: '#464555'
  inverse-surface: '#302f39'
  inverse-on-surface: '#f3effc'
  outline: '#777587'
  outline-variant: '#c7c4d8'
  surface-tint: '#4d44e3'
  primary-container: '#4f46e5'
  on-primary-container: '#dad7ff'
  inverse-primary: '#c3c0ff'
  secondary: '#6b43c8'
  on-secondary: '#ffffff'
  secondary-container: '#9e79ff'
  on-secondary-container: '#330081'
  tertiary: '#7e3000'
  on-tertiary: '#ffffff'
  tertiary-container: '#a44100'
  on-tertiary-container: '#ffd2be'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e2dfff'
  primary-fixed-dim: '#c3c0ff'
  on-primary-fixed: '#0f0069'
  on-primary-fixed-variant: '#3323cc'
  secondary-fixed: '#e9ddff'
  secondary-fixed-dim: '#d0bcff'
  on-secondary-fixed: '#22005c'
  on-secondary-fixed-variant: '#5225af'
  tertiary-fixed: '#ffdbcc'
  tertiary-fixed-dim: '#ffb695'
  on-tertiary-fixed: '#351000'
  on-tertiary-fixed-variant: '#7b2f00'
  on-background: '#1b1b24'
  surface-variant: '#e4e1ee'
typography:
  page-title:
    fontFamily: Noto Sans SC, Inter, system-ui, sans-serif
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.01em
  section-title:
    fontFamily: Noto Sans SC, Inter, system-ui, sans-serif
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
  card-title:
    fontFamily: Noto Sans SC, Inter, system-ui, sans-serif
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
  body-lg:
    fontFamily: Noto Sans SC, Inter, system-ui, sans-serif
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
  body-md:
    fontFamily: Noto Sans SC, Inter, system-ui, sans-serif
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
  body-sm:
    fontFamily: Noto Sans SC, Inter, system-ui, sans-serif
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
  label-md:
    fontFamily: Noto Sans SC, Inter, system-ui, sans-serif
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
  label-sm:
    fontFamily: Noto Sans SC, Inter, system-ui, sans-serif
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
  caption:
    fontFamily: Noto Sans SC, Inter, system-ui, sans-serif
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
  numeric:
    fontFamily: Inter, Noto Sans SC, system-ui, sans-serif
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    fontFeature: tnum
rounded:
  none: 0px
  xs: 4px
  sm: 6px
  md: 8px
  lg: 10px
  xl: 12px
  pill: 999px
  DEFAULT: 0.5rem
  full: 9999px
spacing:
  none: 0px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 48px
  gutter: 24px
  margin: 32px
components:
  app-canvas:
    backgroundColor: '{colors.background}'
    textColor: '{colors.text-primary}'
    typography: '{typography.body-md}'
    width: 1440px
  app-sidebar:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text-secondary}'
    width: 220px
  app-topbar:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text-primary}'
    height: 64px
  nav-item:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text-secondary}'
    typography: '{typography.label-md}'
    rounded: '{rounded.md}'
    height: 40px
    padding: 10px 12px
  nav-item-selected:
    backgroundColor: '{colors.primary-subtle}'
    textColor: '{colors.primary-subtle-text}'
    typography: '{typography.label-md}'
    rounded: '{rounded.md}'
    height: 40px
    padding: 10px 12px
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.on-primary}'
    typography: '{typography.label-md}'
    rounded: '{rounded.md}'
    height: 40px
    padding: 10px 16px
  button-secondary:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text-primary}'
    typography: '{typography.label-md}'
    rounded: '{rounded.md}'
    height: 40px
    padding: 10px 16px
  card-default:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text-primary}'
    rounded: '{rounded.lg}'
    padding: 20px
  table-header:
    backgroundColor: '{colors.surface-muted}'
    textColor: '{colors.text-secondary}'
    typography: '{typography.label-sm}'
    height: 44px
    padding: 12px 16px
  table-row:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text-primary}'
    typography: '{typography.body-md}'
    height: 72px
    padding: 12px 16px
---


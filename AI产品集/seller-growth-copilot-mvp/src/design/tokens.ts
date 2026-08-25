export const designTokens = {
  colors: {
    primary: "#4F46E5",
    primaryHover: "#4338CA",
    primarySubtle: "#EEF2FF",
    background: "#F7F8FA",
    surface: "#FFFFFF",
    surfaceMuted: "#F9FAFB",
    textPrimary: "#111827",
    textSecondary: "#475467",
    textTertiary: "#667085",
    border: "#E5E7EB",
    borderStrong: "#D0D5DD",
    success: "#15803D",
    warning: "#B54708",
    danger: "#B42318",
    synthetic: "#6941C6",
  },
  typography: {
    family: "Noto Sans SC, Inter, system-ui, sans-serif",
    pageTitle: { size: 28, lineHeight: 36, weight: 700 },
    sectionTitle: { size: 20, lineHeight: 28, weight: 600 },
    cardTitle: { size: 16, lineHeight: 24, weight: 600 },
    body: { size: 14, lineHeight: 20, weight: 400 },
    caption: { size: 12, lineHeight: 16, weight: 400 },
  },
  spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 },
  radius: { xs: 4, sm: 6, md: 8, lg: 10, xl: 12, pill: 999 },
  layout: { sidebarWidth: 220, topbarHeight: 64, desktopCanvas: 1440 },
} as const;

export type DesignTokens = typeof designTokens;

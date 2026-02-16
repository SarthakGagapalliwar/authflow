export const COLORS = {
  // Primary — Rich violet
  primary: "#8B5CF6",
  primaryDark: "#7C3AED",
  primaryLight: "#A78BFA",
  primaryGlow: "rgba(139, 92, 246, 0.18)",

  // Backgrounds — Deep charcoal-navy
  background: "#080A12",
  surface: "#111427",
  surfaceAlt: "#191D33",
  surfaceElevated: "#1F2440",

  // Text
  textPrimary: "#E8ECF4",
  textSecondary: "#737B96",
  textTertiary: "#434A63",
  textInverse: "#FFFFFF",

  // Semantic
  success: "#10B981",
  successLight: "rgba(16, 185, 129, 0.12)",
  error: "#F43F5E",
  errorLight: "rgba(244, 63, 94, 0.12)",
  warning: "#F59E0B",
  warningLight: "rgba(245, 158, 11, 0.12)",

  // Borders
  border: "#1C2039",
  borderFocus: "#8B5CF6",

  // State
  disabled: "#262B45",
  overlay: "rgba(0, 0, 0, 0.75)",
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const RADIUS = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
} as const;

export const FONT_SIZE = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  display: 40,
} as const;

export const FONT_WEIGHT = {
  regular: "400",
  medium: "500",
  semiBold: "600",
  bold: "700",
} as const;

export const LINE_HEIGHT = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.75,
} as const;

export const SHADOWS = {
  sm: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  glow: {
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
} as const;

export const PRESETS = {
  screenContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.md,
  },
  centerContent: {
    justifyContent: "center" as const,
    alignItems: "center" as const,
  },
} as const;

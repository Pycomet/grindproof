/**
 * Design tokens, transcribed from src/app/globals.css (the GP TOKENS block,
 * which the design system calls the spec source of truth).
 *
 * Transcribed rather than imported: globals.css is CSS custom properties
 * consumed by Tailwind v4, and there is no build step that could turn those
 * into React Native styles. If a token changes on the web, change it here too.
 *
 * Dark-first — the app ships dark only, so the semantic names below map
 * straight to the canonical dark values with no light variants.
 */

/** Zinc is the entire structural system. */
const zinc = {
  50: "#fafafa",
  100: "#f4f4f5",
  200: "#e4e4e7",
  300: "#d4d4d8",
  400: "#a1a1aa",
  500: "#71717a",
  600: "#52525b",
  700: "#3f3f46",
  800: "#27272a",
  900: "#18181b",
  950: "#09090b",
} as const;

export const color = {
  bg: zinc[950],
  surface: zinc[900],
  surface2: zinc[800],

  border: zinc[800],
  borderStrong: zinc[700],
  inputBorder: zinc[700],

  fg: zinc[50], // primary text
  fg2: zinc[200], // body
  fg3: zinc[400], // muted
  fg4: zinc[500], // meta / labels

  /**
   * RATIONED. Amber is reserved for marketing/auth primary CTAs, the Stoic
   * quote's left border, and the active streak indicator — nothing else.
   *
   * In-app primary buttons are INVERTED ZINC: `color.fg` background with
   * `color.bg` text. If you are reaching for brand on a button inside the
   * app, that is the wrong token.
   */
  brand: "#fbbf24",
  brandFg: zinc[900],

  destructive: "#ef4444",
  success: "#22c55e",

  // Tier signals — the accountability ring only.
  tierRed: "#f87171",
  tierOrange: "#fb923c",
  tierAmber: "#fbbf24",
  tierGreen: "#4ade80",
  tierPurple: "#a78bfa",

  zinc,
} as const;

/** Strict ladder — the spec says "anything else is wrong". */
export const radius = {
  input: 6,
  card: 10,
  feature: 14,
  pill: 9999,
} as const;

/** Type scale in px. */
export const text = {
  xs: 12,
  sm: 13,
  base: 15,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
} as const;

export const leading = {
  tight: 1.1,
  snug: 1.25,
  normal: 1.5,
  relax: 1.625,
} as const;

export const tracking = {
  tight: -0.04,
  snug: -0.02,
  wide: 0.1,
  mega: 0.3,
} as const;

/** 4px base scale. */
export const space = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
} as const;

/**
 * Font families, loaded in app/_layout.tsx.
 *
 * React Native has no synthetic weights: each weight is its own family, and
 * setting `fontWeight` alongside a custom `fontFamily` is ignored (iOS) or
 * renders a fallback (Android). So pick the family, never the weight.
 *
 * Geist Mono is for NUMERALS ONLY — scores, streaks, percentages, dates.
 * Everything else is the sans stack.
 */
export const font = {
  regular: "Geist_400Regular",
  medium: "Geist_500Medium",
  semibold: "Geist_600SemiBold",
  bold: "Geist_700Bold",
  mono: "GeistMono_400Regular",
  monoMedium: "GeistMono_500Medium",
} as const;

/** Spread onto any numeric text: mono family plus tabular figures. */
export const numeric = {
  fontFamily: font.mono,
  fontVariant: ["tabular-nums" as const],
};

/** Lucide sizes are fixed to these four. Stroke is 1.5 for body, 2 for emphasis. */
export const icon = { xs: 14, sm: 16, md: 20, lg: 24 } as const;
export const ICON_STROKE = 1.5;

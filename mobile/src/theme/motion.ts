import { Easing } from "react-native";

/**
 * Motion, from src/app/globals.css:
 *   "direct ease-out only. NO bounce, NO overshoot, NO spring."
 *
 * Note what this module does NOT export: any spring helper. Reanimated's
 * `withSpring` is the reflex reach in React Native and it is exactly what the
 * design system forbids, so the theme gives you nothing to reach for. Use
 * `withTiming(value, { duration: DUR.base, easing: EASE })`.
 */
export const DUR = {
  fast: 150,
  base: 200,
  mid: 300,
  slow: 500,
} as const;

/** cubic-bezier(0.16, 1, 0.3, 1) */
export const EASE = Easing.bezier(0.16, 1, 0.3, 1);

/** cubic-bezier(0.22, 1, 0.36, 1) */
export const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);

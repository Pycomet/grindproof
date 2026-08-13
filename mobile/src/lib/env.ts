/**
 * Client environment for the Expo app.
 *
 * Deliberately NOT the web app's `@/lib/env` — that module is Next-specific:
 * it reads `NEXT_PUBLIC_*`, and its Proxy throws on any server-only key the
 * moment `typeof window === "undefined"`, which is always true under Hermes.
 *
 * Every read below is a literal `process.env.EXPO_PUBLIC_X` member access
 * because Metro inlines these statically at bundle time. Computed access
 * (`process.env[name]`) yields `undefined` in a release build — the values do
 * not exist at runtime, only at compile time.
 */

function required(value: string | undefined, name: string): string {
  if (!value) {
    throw new Error(
      `Missing ${name}. Copy mobile/.env.example to mobile/.env.local and fill it in.`
    );
  }
  return value;
}

export const env = {
  SUPABASE_URL: required(
    process.env.EXPO_PUBLIC_SUPABASE_URL,
    "EXPO_PUBLIC_SUPABASE_URL"
  ),
  SUPABASE_ANON_KEY: required(
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
    "EXPO_PUBLIC_SUPABASE_ANON_KEY"
  ),
  /**
   * Origin of the deployed Next.js app. Point this at the Vercel URL even in
   * development: a LAN address over plain HTTP is blocked by iOS App Transport
   * Security, and "localhost" on a physical device means the phone itself.
   */
  API_BASE_URL: required(
    process.env.EXPO_PUBLIC_API_BASE_URL,
    "EXPO_PUBLIC_API_BASE_URL"
  ),
} as const;

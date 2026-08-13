import "react-native-url-polyfill/auto";
import { AppState } from "react-native";
import { createClient } from "@supabase/supabase-js";
import { env } from "~/lib/env";
import { sessionStorage } from "~/lib/session-storage";

/**
 * Supabase client for the native app.
 *
 * Not `@/lib/supabase/client` — that uses `createBrowserClient` from
 * @supabase/ssr, which stores the session in cookies. There are no cookies
 * here, so the session lives in AsyncStorage and travels to the API as a
 * bearer token (see ~/lib/trpc).
 */
export const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
  auth: {
    storage: sessionStorage,
    persistSession: true,
    autoRefreshToken: true,
    // There is no browser URL to parse a session out of. Left on, GoTrue
    // inspects window.location and misbehaves under Hermes.
    detectSessionInUrl: false,
  },
});

/**
 * Refresh only while the app is in the foreground. Without this the timer keeps
 * firing in the background, burning battery and logging failures the user will
 * never see.
 */
AppState.addEventListener("change", (state) => {
  if (state === "active") {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});

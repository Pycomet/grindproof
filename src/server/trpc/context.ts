import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";
import { looksLikeMcpToken } from "@/lib/mcp/token";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

/** A resolved caller, or null when the credential was absent or invalid. */
type Resolved = { db: SupabaseClient<Database>; user: User } | null;

/**
 * Resolve a caller from an `Authorization: Bearer <token>` header.
 *
 * Native clients (the Expo app) hold a real GoTrue session but send no cookies,
 * so the cookie resolver below can never authenticate them. The access token
 * they carry is signed by the project, so PostgREST validates it natively —
 * we attach it as the `Authorization` header exactly like
 * `createUserScopedClient` does, and `auth.uid()` resolves to its owner, so
 * every existing RLS policy applies unchanged.
 *
 * Unlike the MCP path we do NOT mint a substitute JWT: the token *is* the
 * credential end to end, so there is no point at which a user id exists
 * without proof of it, and GoTrue's revocation and ban checks still run.
 */
async function contextFromBearer(token: string): Promise<Resolved> {
  // MCP personal access tokens are also bearers, but they are scope-limited and
  // are authorized by src/lib/mcp/auth.ts. Accepting one here would silently
  // upgrade a scoped token into unrestricted tRPC access.
  if (looksLikeMcpToken(token)) return null;

  try {
    // Plain createClient, not createServerClient — @supabase/ssr is
    // cookie-oriented and its session handling fights an explicit header.
    const supabase = createClient<Database>(
      env.NEXT_PUBLIC_SUPABASE_URL,
      env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        auth: { persistSession: false, autoRefreshToken: false },
        global: { headers: { Authorization: `Bearer ${token}` } },
      }
    );

    // Pass the token explicitly so validation never depends on stored session.
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser(token);

    if (error || !user) return null;
    return { db: supabase, user };
  } catch {
    return null;
  }
}

/**
 * Resolve a caller from the request's auth cookies. This is the browser path
 * and is unchanged: the anon-key client carries the user's session, so all
 * queries are subject to Row Level Security.
 */
async function contextFromCookies(req: Request): Promise<Resolved> {
  try {
    const supabase = createServerClient<Database>(
      env.NEXT_PUBLIC_SUPABASE_URL,
      env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        cookies: {
          getAll() {
            const cookieHeader = req.headers.get("cookie") || "";
            const cookies: { name: string; value: string }[] = [];

            cookieHeader.split(";").forEach((cookie) => {
              const [name, ...rest] = cookie.trim().split("=");
              if (name) {
                cookies.push({ name, value: rest.join("=") });
              }
            });

            return cookies;
          },
          setAll() {
            // Cookies are set via response headers in the route handler
            // This is a no-op here as we can't set cookies in the context
          },
        },
      }
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;
    return { db: supabase, user };
  } catch {
    // User not authenticated
    return null;
  }
}

/**
 * Context for tRPC procedures
 * Creates a user-scoped Supabase client that respects RLS policies.
 *
 * Bearer is checked first. The two paths cannot collide in practice — the web
 * never sends `Authorization` and native never sends cookies — but making
 * bearer win keeps the mobile path deterministic if a stray cookie appears.
 */
export async function createContext(opts?: { req?: Request }) {
  let resolved: Resolved = null;

  if (opts?.req) {
    const authorization = opts.req.headers.get("authorization");
    const bearer = authorization?.startsWith("Bearer ")
      ? authorization.slice("Bearer ".length).trim()
      : null;

    resolved = bearer
      ? await contextFromBearer(bearer)
      : await contextFromCookies(opts.req);
  }

  return {
    db: resolved?.db as SupabaseClient<Database>,
    user: resolved?.user ?? null,
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;

/**
 * Initialize tRPC
 */
const t = initTRPC.context<Context>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;

/**
 * Protected procedure - requires authentication
 */
export const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "You must be logged in to access this resource",
    });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user, // TypeScript now knows user is not null
    },
  });
});


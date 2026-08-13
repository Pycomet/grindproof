/**
 * Tests for the auth resolution in src/server/trpc/context.ts
 *
 * @vitest-environment node
 *
 * Two credential paths share this context: browsers send auth cookies, the
 * Expo app sends `Authorization: Bearer <supabase access token>`. The tests
 * that matter most are the negative ones — that the bearer path never falls
 * through to the cookie parser, that the cookie path is untouched (the web
 * regression guard), and that a scoped MCP token cannot buy unscoped tRPC
 * access.
 */
import superjson from "superjson";
import { MCP_TOKEN_PREFIX } from "@/lib/mcp/token";
import type { Context } from "@/server/trpc/context";

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  createServerClient: vi.fn(),
}));

vi.mock("@supabase/supabase-js", () => ({ createClient: mocks.createClient }));
vi.mock("@supabase/ssr", () => ({ createServerClient: mocks.createServerClient }));

const USER = { id: "user-123", email: "grinder@example.com" };

/** A stand-in Supabase client whose getUser resolves to `result`. */
function clientReturning(result: {
  data: { user: unknown };
  error?: unknown;
}) {
  return { auth: { getUser: vi.fn().mockResolvedValue(result) } };
}

function req(headers: Record<string, string>) {
  return new Request("https://grindproof.co/api/task.getAll", { headers });
}

async function importCreateContext() {
  return (await import("@/server/trpc/context")).createContext;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.resetModules();
});

describe("createContext — bearer path", () => {
  it("resolves the user and scopes the client with the caller's own token", async () => {
    mocks.createClient.mockReturnValue(
      clientReturning({ data: { user: USER }, error: null })
    );

    const createContext = await importCreateContext();
    const ctx = await createContext({
      req: req({ authorization: "Bearer real-access-token" }),
    });

    expect(ctx.user).toEqual(USER);

    // The token must reach PostgREST as a header — this is what makes
    // auth.uid() resolve to the caller, so RLS applies.
    const [, , options] = mocks.createClient.mock.calls[0];
    expect(options.global.headers.Authorization).toBe("Bearer real-access-token");
    expect(options.auth.persistSession).toBe(false);
    expect(options.auth.autoRefreshToken).toBe(false);
  });

  it("validates by passing the token explicitly, not from a stored session", async () => {
    const client = clientReturning({ data: { user: USER }, error: null });
    mocks.createClient.mockReturnValue(client);

    const createContext = await importCreateContext();
    await createContext({ req: req({ authorization: "Bearer real-access-token" }) });

    expect(client.auth.getUser).toHaveBeenCalledWith("real-access-token");
  });

  it("never touches the cookie client", async () => {
    mocks.createClient.mockReturnValue(
      clientReturning({ data: { user: USER }, error: null })
    );

    const createContext = await importCreateContext();
    await createContext({ req: req({ authorization: "Bearer real-access-token" }) });

    expect(mocks.createServerClient).not.toHaveBeenCalled();
  });

  it("returns a null user when the token is expired or invalid", async () => {
    mocks.createClient.mockReturnValue(
      clientReturning({ data: { user: null }, error: { message: "jwt expired" } })
    );

    const createContext = await importCreateContext();
    const ctx = await createContext({
      req: req({ authorization: "Bearer expired-token" }),
    });

    expect(ctx.user).toBeNull();
  });

  it("returns a null user when the auth call throws", async () => {
    mocks.createClient.mockReturnValue({
      auth: { getUser: vi.fn().mockRejectedValue(new Error("network down")) },
    });

    const createContext = await importCreateContext();
    const ctx = await createContext({
      req: req({ authorization: "Bearer real-access-token" }),
    });

    expect(ctx.user).toBeNull();
  });

  it("rejects an MCP personal access token without calling Supabase", async () => {
    const createContext = await importCreateContext();
    const ctx = await createContext({
      req: req({
        authorization: `Bearer ${MCP_TOKEN_PREFIX}${"a".repeat(43)}`,
      }),
    });

    // MCP tokens are scope-limited and belong to src/lib/mcp/auth.ts. Honouring
    // one here would silently promote it to unrestricted tRPC access.
    expect(ctx.user).toBeNull();
    expect(mocks.createClient).not.toHaveBeenCalled();
    expect(mocks.createServerClient).not.toHaveBeenCalled();
  });

  it("wins over cookies when both credentials are present", async () => {
    mocks.createClient.mockReturnValue(
      clientReturning({ data: { user: USER }, error: null })
    );

    const createContext = await importCreateContext();
    const ctx = await createContext({
      req: req({
        authorization: "Bearer real-access-token",
        cookie: "sb-project-auth-token=cookie-session",
      }),
    });

    expect(ctx.user).toEqual(USER);
    expect(mocks.createServerClient).not.toHaveBeenCalled();
  });

  it("ignores a non-Bearer Authorization scheme and falls back to cookies", async () => {
    mocks.createServerClient.mockReturnValue(
      clientReturning({ data: { user: USER } })
    );

    const createContext = await importCreateContext();
    const ctx = await createContext({
      req: req({ authorization: "Basic dXNlcjpwYXNz" }),
    });

    expect(ctx.user).toEqual(USER);
    expect(mocks.createClient).not.toHaveBeenCalled();
  });
});

describe("createContext — cookie path (web regression guard)", () => {
  it("still authenticates a browser request with no Authorization header", async () => {
    mocks.createServerClient.mockReturnValue(
      clientReturning({ data: { user: USER } })
    );

    const createContext = await importCreateContext();
    const ctx = await createContext({
      req: req({ cookie: "sb-project-auth-token=cookie-session" }),
    });

    expect(ctx.user).toEqual(USER);
    expect(mocks.createServerClient).toHaveBeenCalled();
    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it("parses cookies off the request header for the ssr client", async () => {
    mocks.createServerClient.mockReturnValue(
      clientReturning({ data: { user: USER } })
    );

    const createContext = await importCreateContext();
    await createContext({ req: req({ cookie: "a=1; b=two=with=equals" }) });

    const [, , options] = mocks.createServerClient.mock.calls[0];
    expect(options.cookies.getAll()).toEqual([
      { name: "a", value: "1" },
      { name: "b", value: "two=with=equals" },
    ]);
  });

  it("returns a null user when the ssr client throws", async () => {
    mocks.createServerClient.mockImplementation(() => {
      throw new Error("cookie parse blew up");
    });

    const createContext = await importCreateContext();
    const ctx = await createContext({ req: req({ cookie: "sb-x=broken" }) });

    // A thrown cookie client must degrade to unauthenticated, never propagate
    // — protectedProcedure turns that into UNAUTHORIZED rather than a 500.
    expect(ctx.user).toBeNull();
  });

  it("returns a null user when the session is absent", async () => {
    mocks.createServerClient.mockReturnValue(
      clientReturning({ data: { user: null } })
    );

    const createContext = await importCreateContext();
    const ctx = await createContext({ req: req({}) });

    expect(ctx.user).toBeNull();
  });

  it("returns a null user when no request is supplied at all", async () => {
    const createContext = await importCreateContext();
    const ctx = await createContext();

    expect(ctx.user).toBeNull();
    expect(mocks.createClient).not.toHaveBeenCalled();
    expect(mocks.createServerClient).not.toHaveBeenCalled();
  });
});

describe("protectedProcedure", () => {
  it("rejects an unauthenticated caller with UNAUTHORIZED", async () => {
    const { protectedProcedure, router } = await import("@/server/trpc/context");
    const { initTRPC } = await import("@trpc/server");

    const appRouter = router({
      whoami: protectedProcedure.query(({ ctx }) => ctx.user.id),
    });

    // The caller factory must be built from a `t` configured identically to the
    // app's (superjson), or the router and factory types won't line up.
    const caller = initTRPC
      .context<Context>()
      .create({ transformer: superjson })
      .createCallerFactory(appRouter)({ db: null, user: null } as never);

    await expect(caller.whoami()).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  it("passes a non-null user through to the procedure", async () => {
    const { protectedProcedure, router } = await import("@/server/trpc/context");
    const { initTRPC } = await import("@trpc/server");

    const appRouter = router({
      whoami: protectedProcedure.query(({ ctx }) => ctx.user.id),
    });

    // The caller factory must be built from a `t` configured identically to the
    // app's (superjson), or the router and factory types won't line up.
    const caller = initTRPC
      .context<Context>()
      .create({ transformer: superjson })
      .createCallerFactory(appRouter)({ db: {}, user: USER } as never);

    await expect(caller.whoami()).resolves.toBe("user-123");
  });
});

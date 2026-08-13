import { createTRPCReact } from "@trpc/react-query";
import { httpBatchLink, loggerLink } from "@trpc/client";
import superjson from "superjson";
import { env } from "~/lib/env";
import { supabase } from "~/lib/supabase";
// Type-only, and it must stay that way. Babel strips `import type` before
// Metro's resolver runs, so this reference across the repo boundary never
// needs to resolve at bundle time. A value import from `@/` would fail.
import type { AppRouter } from "@server/server/trpc/routers/_app";

export const trpc = createTRPCReact<AppRouter>();

export const trpcClient = trpc.createClient({
  links: [
    loggerLink({ enabled: () => __DEV__ }),
    httpBatchLink({
      // The tRPC handler mounts at "/api", not "/api/trpc" — procedures are
      // addressed as /api/task.getAll. See src/app/api/[trpc]/route.ts.
      url: `${env.API_BASE_URL}/api`,
      // Mandatory: the routers return real Date objects. Without this,
      // dueDate arrives as a string and every date comparison silently fails.
      transformer: superjson,
      /**
       * This runs per batched request, and it is the entire token-refresh
       * story: getSession() checks expiry and transparently refreshes before
       * handing back a session. Reading the access token once into a
       * module-level variable would work for an hour and then 401 forever.
       */
      async headers() {
        const { data } = await supabase.auth.getSession();
        return data.session
          ? { Authorization: `Bearer ${data.session.access_token}` }
          : {};
      },
    }),
  ],
});

# GrindProof mobile

Expo app for the daily loop: task CRUD plus the three ritual notifications.
Goals, stats, the coach, and the MCP endpoint stay on the web dashboard.

It shares the web app's backend — no separate API. `src/lib/trpc.ts` imports
`AppRouter` from the Next.js tree, so every procedure is typed end to end and a
server-side schema change surfaces here as a compile error.

## Setup

```bash
cp .env.example .env.local   # fill in from the repo root .env.local
npm install
npm start
```

All three env vars are required — `src/lib/env.ts` throws at startup otherwise.

Point `EXPO_PUBLIC_API_BASE_URL` at the **deployed** URL even in development.
A LAN address over plain HTTP is blocked by iOS App Transport Security, and
`localhost` on a physical device means the device itself.

## Scripts

| Command | What it does |
|---|---|
| `npm start` | Metro dev server |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest over the pure logic in `src/lib` |

## Things that will trip you up

**`npm run typecheck` needs the repo root installed.** The `AppRouter` type pulls
in the web tree, and TypeScript resolves `zod`, `@trpc/server` and `superjson`
for those files from the **root** `node_modules`. Run `npm install` at the repo
root once. `npm start` does not need this — the import is type-only and Babel
erases it before Metro ever sees it.

**Two path aliases, and they mean different things.** `~/` is this app's own
code. `@/` and `@server/` both point across the boundary into the Next.js tree
and must only ever be used with `import type`. A value import from `@/` compiles
but fails at bundle time.

**Custom fonts mean no `fontWeight`.** Each weight is its own family
(`Geist_600SemiBold`, not `fontWeight: "600"`). Use `font.*` from
`src/theme/tokens.ts`. Setting `fontWeight` alongside a custom `fontFamily` is
silently ignored on iOS.

**No spring animations.** `src/theme/motion.ts` deliberately exports no spring
helper — the design system forbids bounce and overshoot. Use
`withTiming(value, { duration: DUR.base, easing: EASE })`.

**Amber is rationed.** `color.brand` is for auth/marketing CTAs only. In-app
primary buttons are inverted zinc (`color.fg` background, dark text).

## Layout

```
app/            expo-router routes; (auth) and (app) are the two gates
src/lib/        env, supabase, trpc, task grouping
src/theme/      design tokens transcribed from src/app/globals.css
src/components/ UI
```

Design tokens are **transcribed**, not imported — `globals.css` is CSS custom
properties for Tailwind and there is no build step that could turn those into
React Native styles. If a token changes on the web, change it here too.

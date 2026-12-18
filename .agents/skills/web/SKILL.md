---
name: web
description: How the jobnai web app (apps/web, Next.js 16) is built. Use whenever adding or changing a page, layout, component, server action, data fetching or styles in apps/web. Server components first, plain fetch to the API, where files go, and the design system to stay consistent with.
---

# The jobnai web app

Keep it simple. Most pages are a server component that fetches and renders, plus one
client component where people interact. If a change needs a new wrapper, provider, hook or
library, stop and look for the plain version first.

## Where things go

```
apps/web/src/
  app/
    layout.tsx, not-found.tsx, *.css
    (signed-in)/                 every page that needs a signed-in person
      layout.tsx                 shows the sign-in form or the header + page
      error.tsx                  a page failed to load
      (jobs)/page.tsx            "/"   (route groups don't change the URL)
      (jobs)/_components/        used only by this page
      profile/page.tsx           "/profile"
      profile/actions.ts         this page's server actions
      profile/_components/
  components/                    used by more than one page
    auth/  forms/elements/  ui/ (shadcn)  site-header.tsx  submit-button.tsx  mascot.tsx
  lib/                           auth.ts (session), utils
packages/core/src/<area>/        schemas, types and logic shared with the API
packages/functions/src/          the API's Lambdas, the only code that reaches the database
```

- One component per file, named after it in kebab case (`InputElement` lives in
  `input-element.tsx`). Small private helpers can share the file with the component that uses them.
- A new page is a folder under `app/(signed-in)/`, with its own `_components/` and `actions.ts`.
- Move something to `components/` only when a second page needs it.
- Schemas and types that the API also uses live in `packages/core`, never in the web app.

## Server components first

- Pages and layouts are server components. Fetch on the server and pass plain data down as props.
- Add `"use client"` only to the smallest piece that needs the browser: a form, a toggle,
  `usePathname` (see `components/nav-link.tsx`, which keeps the header a server component).
- Never fetch in a client component or in `useEffect`. Client components get data as props
  and change it through server actions.

## Talking to the API

The web app never touches the database. Call the API with `fetch`, right where you need it,
in a server component or a server action. Don't build an API client or a wrapper module.

```tsx
// page.tsx
const user = await getUser();
if (!user) return null; // the layout already shows the sign-in form
const response = await fetch(`${Resource.Api.url}/profile`, {
  headers: { Authorization: `Bearer ${await getToken()}` },
});
if (!response.ok) throw new Error(`Loading the profile failed: ${response.status}`);
const profile: Profile = await response.json();
```

- Loading fails: `throw`, and `error.tsx` shows a retry screen. Never render an empty form
  that could be saved over someone's data.
- Saving fails: the action returns `{ error }` with a message people can act on
  (see `profile/actions.ts`).
- A new endpoint: add a route in `infra/api.ts` and a handler in `packages/functions/src/`
  that checks the token, then validates with the core schema.

## Next.js 16 in this repo

These are the only details that differ from older Next.js. Read
`node_modules/next/dist/docs/` before using any API that isn't shown here.

- **`cacheComponents` is on.** Reading `cookies()` or `searchParams` must happen under a
  `<Suspense>`. The `(signed-in)` layout provides one, so its pages can just `await`.
- **Pages render alongside the layout.** A page still runs when the layout shows the
  sign-in form, so pages that load people's data check `getUser()` first. `getUser` is
  wrapped in React's `cache`, so asking again is free.
- **`params` and `searchParams` are promises.** Type them with the global `PageProps<"/route">`
  and `LayoutProps<"/route">`.
- **`fetch` isn't cached by default.** Don't add `cache: "no-store"`.
- **Per-page titles:** `generateMetadata`. Screen readers announce the title when it changes.
- **Lint:** no `Date.now()` or `Math.random()` while rendering. Call them in a helper function.

## Design: stay consistent

Reuse these instead of inventing new ones. The shadcn components are in `components/ui`.

- **Page body:** `<main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 pt-10 pb-24">`.
  The job board is wider (`max-w-310`, like the header).
- **Headings:** h1 `text-3xl font-semibold tracking-tight`, h2 `text-xl font-semibold`.
  Supporting text uses `text-muted-foreground`.
- **Cards:** `rounded-2xl bg-white p-5 sm:p-6 shadow-[0_0_0_1px_var(--border)]`.
- **Form fields:** use the `…Element` components from `components/forms/elements`
  (see the `forms` skill). They already have the house input style (`h-11 bg-white`).
- **Buttons:** the main action is `size="xl"`; secondary ones are `variant="outline"` or
  `"ghost"` with `text-[15px]`. Icon-only buttons need an `aria-label`. Tap targets are
  at least 44px (`h-11`, `size-11`, `min-h-11`).
- **Empty states:** `rounded-xl border border-dashed px-5 py-8 text-center text-muted-foreground`,
  saying what to add and why.
- **Words:** plain and direct, with curly quotes (’ “ ”). Errors say what happened and what to do.
- **Every screen** has its loading, error, empty and phone-width states, and works with the keyboard.

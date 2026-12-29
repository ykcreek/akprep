# Vita Prep — v3

React + TypeScript + Vite + Tailwind CSS v4.

```bash
cp .env.example .env   # then fill in the values (same as v2's .env)
npm install
npm run dev        # http://localhost:5173  (style guide at /styleguide)
npm run lint       # also enforces the rules below
npm run build      # typecheck + production build
```

## Structure

```
src/
  styles/
    theme.css        design tokens → Tailwind classes (colors, fonts, type scale, widths, radii, shadows, breakpoints)
    utilities.css    shared classes used by many components: btn, btn-primary, card, eyebrow, control, list-arrow, section-md …
    base.css         page-wide defaults
  shared/
    components/      one component per HTML element or pattern — the only place raw tags are written
    layout/          SiteLayout (header/footer) and AdminLayout (sidebar) + AdminPage
    auth/            sign-in, session, ProtectedRoute, apiFetch + useApiQuery for backend calls
    assets/images.ts every image path (files live in public/images/)
    config/site.ts   site name, nav links, prices, legal settings, payment & embed links
    config/env.ts    typed access to .env values
    types/student.ts Student type + normalizer for backend records
    utils/classes.ts prop → class lookups (gap, padding, tone, …)
  pages/
    Home/            Home.tsx + sections/ (Hero, Admissions, Results, Process, Services)
    AboutUs/ FAQ/ InterestForm/ Login/ Legal/   public pages
    Client/          student dashboard (signed-in students)
    Admin/           Dashboard, Students (+ StudentDetail), SiteEditor (admins)
```

## Rules

1. **Pages use shared components only.** No `<div>`, `<p>`, `<img>` and no `style={…}` outside `src/shared` — ESLint fails on them.
2. **Only theme values.** Tailwind's default palette, radii, shadows and breakpoints are removed in `theme.css`, so `bg-primary`, `text-ink-secondary`, `rounded-sm` etc. are the only options. Change a token and the whole site follows.
3. **Repeated styling becomes a class in `utilities.css`** (like `btn-primary`, used by both `Button` and `Link`), not copy-pasted Tailwind strings.
4. **Pages are a list of `<Section>`s.** Section sets vertical spacing, background and content width, so every page lines up.
5. **Images go through `images.ts`.**
6. Breakpoints: `sm` = 640px, `md` = 900px (layouts go multi-column and the full nav appears).
7. Backend calls go through `useApiQuery` / `apiFetch` so tokens, expiry and errors are handled the same way everywhere.
8. Third-party iframes only through `<Embed>`, which allows Google Docs/Drive and Cal.com only.
9. New pattern? Add it to `src/shared/components` and show it on `/styleguide`.

## Deployment

v3 is hosted on Firebase Hosting (project `vitaprep-3cda2`). `firebase.json` sets the single-page-app rewrite, caching and security headers, including a Content-Security-Policy.

- **Staging.** Every PR that touches `v3/` is linted, built and published to https://vitaprep-staging.web.app, a second Hosting site in the same project. All PRs share it, so the most recent deploy wins. See `.github/workflows/firebase-hosting-pull-request.yml`.
- **Live.** Deploys are manual for now: GitHub → Actions → **v3 live deploy** → Run workflow (`.github/workflows/firebase-hosting-merge.yml`). The file explains how to switch to automatic deploys on merge.
- **Build settings.** `VITE_API_URL`, `VITE_FIREBASE_API_KEY` and `VITE_FIREBASE_PROJECT_ID` are GitHub repository variables, not secrets, because they are public client values. Deploys authenticate with the `FIREBASE_SERVICE_ACCOUNT_VITAPREP_3CDA2` secret.
- **New external service** (API host, iframe, script). Add its origin to the Content-Security-Policy in `firebase.json`, or the browser will block it. The policy lists the backend URL explicitly, so update it if `VITE_API_URL` changes.
- **Deploying by hand.** Run `npm run build && firebase deploy --only hosting` from `v3/`. You need a Firebase account with access to the project.

## Products

`src/shared/config/products.ts` holds each product's price, status and checkout link. `presale` shows a waitlist button; `live` with a real `url` shows checkout. Set `founding_open: false` once the founding copies have sold.

Not connected yet: the email list, essay intake and file delivery. Point each checkout's redirect at `/thank-you/<product id>`, and serve paid files from the backend, never from `public/`.

## Feature switches

`src/shared/config/features.ts` turns whole areas of the site on or off without deleting code.

- **`accounts`** (currently **off**) controls sign-in, the student portal (`/client`) and the admin area (`/admin`). While it is off:
  - those routes show the Not Found page
  - the header has no Login button
  - the Privacy Policy and Terms leave out accounts
  - the code is left out of the build

  To bring it back, set it to `true`. Then test sign-in against the backend before deploying.

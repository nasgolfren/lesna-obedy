# Lesná Lunches 🍽️

**Daily lunch menus of restaurants in Brno-Lesná in one place – plus who's going where.**

🌐 **https://nasgolfren.github.io/lesna-obedy/**

A web app that automatically scrapes the lunch menus of nearby restaurants every
hour, translates them into English and shows them as chalkboards in wooden frames.
Colleagues click "I'm going" on a restaurant and everyone else instantly sees who
is going where and when.

**Stack:** [React 19](https://react.dev) · TypeScript · [Vite](https://vite.dev) ·
[Tailwind CSS v4](https://tailwindcss.com) · [Firebase](https://firebase.google.com)
(Firestore + Auth) · [DeepL API](https://www.deepl.com/pro-api) · GitHub Actions ·
GitHub Pages · [Vitest](https://vitest.dev) + Testing Library · oxlint · Prettier

---

## Features

- **Today's and the whole week's menu** – 8 restaurants, 7 days, Today / Whole week toggle.
- **Automatic updates** – data is refreshed every hour with no manual work; the header
  shows how fresh it is ("Updated 3 Dec at 14:07 (12 min ago)").
- **Czech / English** – the whole UI including dish names (machine translation via DeepL).
- **"I'm going"** – live lunch coordination: name + time, visible to everyone
  instantly without reloading the page.
- **Walking directions** – the restaurant's address opens Google Maps navigation
  from your current location.
- **New restaurant discovery** – once a week, OpenStreetMap is searched for new
  restaurants in Lesná and their websites are scanned for a lunch menu page.

---

## Architecture

The site is **fully static** (GitHub Pages) – there is no custom server. Menus are
processed in GitHub Actions and baked into the site as `menus.json`; live data
("who's going where") goes straight from the browser to Firebase.

```mermaid
flowchart LR
  cron["cron-job.org<br/>hourly"] -->|workflow_dispatch| gha
  push["git push"] --> gha
  subgraph gha["GitHub Actions – deploy.yml"]
    direction TB
    check["lint · format · tests"] --> menus["npm run menus<br/>process + parse"]
    menus --> deepl["translate new dishes<br/>(DeepL + cache)"]
    deepl --> build["vite build"]
  end
  web1["lepsimenu.cz"] --> menus
  web2["restaurace-brno.cz"] --> menus
  web3["globus.cz"] --> menus
  web4["iCanteen<br/>obedy.smkbrno.cz"] --> menus
  build --> pages["GitHub Pages<br/>static site + menus.json"]
  pages --> browser["Browser"]
  browser <-->|"live (onSnapshot)"| fb["Firebase<br/>Firestore + anonymous Auth"]
```

Why this design:

- **Menus can't be fetched from the browser** – restaurant websites don't allow CORS.
  Processing therefore runs server-side (in GitHub Actions) and the browser gets ready-made JSON.
- **No custom backend** – nothing to run, pay for or patch. Every service used is on a free tier.
- **External scheduler** – GitHub Actions scheduled runs (`schedule`) are unreliable,
  so the workflow is triggered by cron-job.org through the GitHub API
  (`workflow_dispatch`). The cron in the workflow stays as a fallback.

---

## How it works

### React hooks

| Hook / component                                                        | What it demonstrates                                                                                                                                                                    |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`useMenus`](src/hooks/useMenus.ts)                                     | `useEffect` + `fetch` with `AbortController` – the cleanup cancels an in-flight request when the component unmounts.                                                                    |
| [`useLunchPlans`](src/hooks/useLunchPlans.ts)                           | Two chained effects: 1) anonymous sign-in → uid, 2) live Firestore subscription keyed by uid and date. Both return `unsubscribe` as cleanup. `useCallback` for stable `join` / `leave`. |
| [`useLocalStorage`](src/hooks/useLocalStorage.ts)                       | Custom hook composed of `useState` (lazy init) + `useEffect` – the value survives a page reload.                                                                                        |
| [`useNow`](src/hooks/useNow.ts)                                         | `setInterval` inside an effect – "12 min ago" updates itself and the day switches over at midnight.                                                                                     |
| [`I18nContext`](src/i18n/context.ts) + [`useI18n`](src/i18n/useI18n.ts) | Context API: the provider holds the language, the hook exposes it anywhere without prop drilling.                                                                                       |
| [`JoinDialog`](src/components/JoinDialog.tsx)                           | `createPortal` into `<body>` (a parent's `transform` breaks `position: fixed`), scroll lock and Esc handling via effects with cleanup, `useId` for accessibility.                       |
| [`SegmentedControl`](src/components/SegmentedControl.tsx)               | Generic component `<T extends string>` – a type-safe toggle reused for view and language.                                                                                               |

### Translation with a cache

[`translate.ts`](scripts/translate.ts) sends to DeepL **only dishes it has never seen
before** (in batches of 50). Translations are stored in `.cache/translations-en.json`,
which is carried between GitHub Actions runs via `actions/cache`. The result: hundreds
of dishes a week for a fraction of the free quota. If DeepL fails, the menu is saved
in Czech – a translation problem never takes the site down.

### Design and accessibility

- Tailwind v4 with a custom `@theme` (wood, chalk, brass), Caveat + Lora fonts.
- Toggles as `role="radiogroup"`, modal with `aria-modal`, visible `:focus-visible`.
- Animations respect `prefers-reduced-motion`.
- Flags as SVG (flag emoji don't render on Windows).

### Quality

- **End-to-end types:** the same types (`MenusFile`, `MenuDay`…) are used by the script
  that produces the data and by the app that reads it. Translations are typed – the
  English dictionary can't miss a key.
- **Tests (Vitest + Testing Library):** parsers against sample data, DeepL with a mocked
  `fetch`, Firebase mocked via `vi.mock` + `vi.hoisted`, UI tests from the user's point
  of view (roles, labels, clicks).
- **CI gate:** lint → format check → tests → build; if anything fails, nothing is deployed.

---

## Getting started

Requires **Node.js 22+** and npm.

```bash
git clone https://github.com/nasgolfren/lesna-obedy.git
cd lesna-obedy
npm install
npm run menus   # processes current menus into public/menus.json
npm run dev     # http://localhost:5173/lesna-obedy/
```

Dish translation locally (optional): copy `.env.example` to `.env` and fill in
`DEEPL_API_KEY` ([free key](https://www.deepl.com/pro-api); the _Translate text_
permission is enough). Without a key, new dishes stay in Czech.

### Scripts

| Command            | What it does                                                                 |
| ------------------ | ---------------------------------------------------------------------------- |
| `npm run dev`      | dev server with hot reload                                                   |
| `npm run menus`    | processes all menus (+ translation if a key is set) into `public/menus.json` |
| `npm run discover` | searches for new restaurants in Lesná and their lunch menus                  |
| `npm test`         | tests in watch mode                                                          |
| `npm run check`    | lint + format + tests + build – the same as CI                               |
| `npm run build`    | type check + production build into `dist/`                                   |
| `npm run preview`  | serves the finished build from `dist/`                                       |
| `npm run format`   | formats the code (Prettier)                                                  |

## Deployment (one-time setup)

1. **GitHub Pages:** Settings → Pages → Source: _GitHub Actions_.
2. **DeepL:** Settings → Secrets and variables → Actions → secret `DEEPL_API_KEY`.
3. **Scheduled runs:** a job on [cron-job.org](https://cron-job.org) running hourly:
   `POST https://api.github.com/repos/<owner>/lesna-obedy/actions/workflows/deploy.yml/dispatches`
   with body `{"ref":"main"}` and header `Authorization: Bearer <token>`
   (a fine-grained token for this repo only, permission _Actions: Read and write_).
4. **Firebase:** enable _Anonymous_ sign-in, add `<owner>.github.io` to
   _Authorized domains_, create Firestore and paste the rules from
   [`firestore.rules`](firestore.rules).

Every push to `main` then goes through the checks and gets deployed; progress is
visible in the **Actions** tab.

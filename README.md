# Lesná obědy

Web: https://nasgolfren.github.io/lesna-obedy/

**Stack:** [Vite](https://vite.dev) · [React 19](https://react.dev) · TypeScript · [Tailwind CSS v4](https://tailwindcss.com) · [Vitest](https://vitest.dev) · oxlint · Prettier

## Příkazy

| Příkaz            | Co dělá                                                                    |
| ----------------- | -------------------------------------------------------------------------- |
| `npm install`     | nainstaluje balíčky                                                        |
| `npm run dev`     | dev server s automatickým obnovováním (http://localhost:5173/lesna-obedy/) |
| `npm run build`   | typová kontrola + produkční build do `dist/`                               |
| `npm run preview` | lokálně servíruje hotový build z `dist/`                                   |
| `npm test`        | testy (Vitest) ve watch módu                                               |
| `npm run lint`    | kontrola kódu (oxlint)                                                     |
| `npm run format`  | zformátuje kód (Prettier)                                                  |
| `npm run check`   | vše najednou – to samé, co běží na GitHubu před nasazením                  |

## Nasazení

Každý push do `main` spustí GitHub Actions ([.github/workflows/deploy.yml](.github/workflows/deploy.yml)):
`npm ci` → `npm run check` (lint → kontrola formátování → testy → build) → nasazení na GitHub Pages.
Když některý krok selže, nic se nenasadí. Průběh je vidět v záložce **Actions**.

Jednorázové nastavení repozitáře: **Settings → Pages → Source: GitHub Actions**.

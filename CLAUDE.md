# فورة (Fowra)

Offline PWA that splits a PlayStation room check among friends in Egypt: each pays
for their own playing time plus their own orders.

Live: https://fowra.vercel.app (landing `/`, app `/app/`). Push to `main`
deploys through Vercel.

## Read first

| File | Holds |
|---|---|
| `PRODUCT.md` | users, purpose, what not to invent |
| `DESIGN.md` | visual system (football broadcast, night pitch green) |
| `docs/superpowers/specs/*-design.md` | behavior and money rules (source of truth) |
| `docs/TODO.md` | open items |

`docs/superpowers/plans/` is the first build plan: history, not current code.
The spec's look and dialog details predate the redesign; `DESIGN.md` and the code win.

## Commands

```bash
npm run dev
npm test            # money, periods, backup parsing
npm run lint        # oxlint + oxfmt check; `npm run fix` applies
npm run test:e2e    # builds, serves, runs Playwright
BASE_URL=https://fowra.vercel.app npm run test:e2e   # against live
SHOTS=/some/dir npm run test:e2e shots                      # every screen, two phone sizes
python scripts/og.py   # redraw og.png and PWA icons (needs Python Playwright)
SHOTS=/some/dir python scripts/mockups.py   # README mockups in docs/media, after `shots`
```

## Code

- `src/lib/`: pure logic, no React (`money`, `session`, `storage`, `share`)
- `src/lib/services/`: every change to saved data (`session`, `data`). Do not write updaters inline in UI
- `src/store.tsx`: all data, saved to `localStorage` key `ps-room`
- `api/transfer.js`: the only server code. Holds a session 5 minutes in Upstash Redis to move it to another phone (`src/lib/transfer.ts`, `components/Transfer.tsx`). Needs `KV_REST_API_URL` and `KV_REST_API_TOKEN` on Vercel
- `android/`: Capacitor shell built from `vite build --mode native` (`npm run apk`). Own Java: `TimerPlugin`, `ReminderReceiver`. Code only for the app sits behind `native` (`src/lib/native.ts`)
- `src/pages/`, `src/components/`: UI. `Dialog.tsx` wraps Radix Dialog
- `src/index.css`: app styles. Tailwind v4: tokens in `@theme`, shared shapes in `@layer components`, one-off layout as utilities on the 4px scale
- `index.html` + `src/landing.css` + `src/landing.ts`: static landing, no React. Tour screens in `public/guide`
- Landing FAQ, steps and install text repeat in its JSON-LD and `public/llms.txt`: change together
- `en/index.html` is the English landing (screens in `public/guide/en`): same sections, change both
- `hesab-elroom.vercel.app` (old address) still serves `/app`, where old data lives: do not redirect it
- `src/styles/theme.css`: color tokens shared by app and landing

## Rules

- App text lives in `src/i18n/ar.json` and `en.json` (same keys), read with `t()`: no literals in components or `lib`
- Arabic (Egyptian, RTL) is the default, English the switch in settings or `?lang=en`; Western digits, CSS logical properties
- Money: whole pounds; per player, both modes summed then rounded up once
- 1-2 players = Single, 3-4 = Multi; max 4 per period
- A session copies room prices and menu at start; edits never change old sessions
- Changing the saved data shape needs a `version` bump and a migration in `storage.ts`
- Staff alert must stay blocking (no outside tap or Escape)
- Long press (`useHold`) is a shortcut only, except إيقاف which needs it
- Used in dim rooms: no blue theme, no pure white surfaces
- Never invent testimonials or usage numbers; not affiliated with Sony

## Gotchas

- `AnimatePresence` page exit got stuck on the old page: use enter animation only,
  and never start content at `opacity: 0`
- e2e tests set time with `page.clock.setFixedTime`, which stalls fade animations
- `vite.config.ts` rewrite and `vercel.json` rewrite for `/app/*` must stay in step
- Repo is meant to become public: no emails, local paths, tokens or `.env` files

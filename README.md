<p align="center"><img src="docs/media/banner.png" alt="فورة: everyone pays for the time they played" width="100%"></p>

<h1 align="center"><img src="public/icon.svg" alt="" width="40" height="40" align="center">&nbsp;فورة (Fowra)</h1>

<p align="center"><b>Split the PlayStation room check by who actually played.</b><br>Each friend pays for their own playing time and their own orders.</p>

<p align="center">
<a href="https://fowra.vercel.app/app/"><img src="https://img.shields.io/badge/Open_the_app-f2c71b?style=for-the-badge" alt="Open the app"></a>
<a href="https://fowra.vercel.app"><img src="https://img.shields.io/badge/Landing_page-3d6650?style=for-the-badge" alt="Landing page"></a>
</p>

<p align="center">
<img src="https://img.shields.io/badge/offline-PWA-3d6650" alt="Offline PWA">
<img src="https://img.shields.io/badge/no-account-3d6650" alt="No account">
<img src="https://img.shields.io/badge/UI-Egyptian_Arabic-3d6650" alt="Egyptian Arabic UI">
<img src="https://img.shields.io/badge/React-TypeScript-3d6650" alt="React and TypeScript">
</p>

<p align="center"><a href="#how-to-use-it">How to use</a> · <a href="#how-the-money-is-split">The money</a> · <a href="#more-screens">Screens</a> · <a href="#install-on-your-phone">Install</a> · <a href="#development">Development</a></p>

<p align="center"><b>English</b> · <a href="README.ar.md">العربية</a></p>

![Match screen, check and receipt](docs/media/hero.png)

## What it does

<table>
<tr>
<td width="33%" valign="top"><b>A clock per player</b><br>Sit out, pay nothing for that time.</td>
<td width="33%" valign="top"><b>Single or Multi</b><br>1-2 players or 3-4, switched automatically.</td>
<td width="33%" valign="top"><b>Staff reminder</b><br>Says when the room meter has to change.</td>
</tr>
<tr>
<td width="33%" valign="top"><b>Orders by name</b><br>Whoever took it pays for it.</td>
<td width="33%" valign="top"><b>WhatsApp receipts</b><br>As an image or a message.</td>
<td width="33%" valign="top"><b>Who still owes</b><br>History of sessions, with backup and restore.</td>
</tr>
<tr>
<td width="33%" valign="top"><b>Draw (قرعة)</b><br>Picks who plays and who waits.</td>
<td width="33%" valign="top"><b>Match results</b><br>And who is الكوز: let in the most goals.</td>
<td width="33%" valign="top"><b>Works offline</b><br>Install it like any app.</td>
</tr>
</table>

## How to use it

<table>
<tr>
<td width="33%" valign="top"><img src="docs/media/room-form.png" alt="Room form"><br><b>1. Add the room</b><br>In <b>الرومات</b>: Single and Multi price per hour, and the menu. Once per room.</td>
<td width="33%" valign="top"><img src="docs/media/home.png" alt="Home"><br><b>2. Start a session</b><br>Tap the room, then <b>+ ضيف للروم</b> for everyone present. Being in the room costs nothing.</td>
<td width="33%" valign="top"><img src="docs/media/live-idle.png" alt="Players on the bench"><br><b>3. Pick who plays</b><br>Tap players on the bench, up to 4, then <b>ابدأ</b>. Can't agree? <b>قرعة</b> draws the teams and the queue.</td>
</tr>
<tr>
<td valign="top"><img src="docs/media/alert.png" alt="Staff alert"><br><b>4. Tell the staff</b><br>The app says when to start, stop or switch the meter.</td>
<td valign="top"><img src="docs/media/live-subs.png" alt="Substitution"><br><b>5. Substitute</b><br>Tap who comes in or goes out, then apply. Clocks and price follow.</td>
<td valign="top"><img src="docs/media/orders.png" alt="Orders"><br><b>6. Add orders</b><br>In <b>الطلبات</b>: tap the item, then who took it.</td>
</tr>
<tr>
<td valign="top"><img src="docs/media/result.png" alt="Match results"><br><b>7. Save results</b><br>Optional: <b>+ سجّل نتيجة</b> after a match.</td>
<td valign="top"><img src="docs/media/check.png" alt="Check"><br><b>8. Settle</b><br><b>الحساب</b> stops the clock. Fix times or the shop's total if needed, then <b>تم الدفع</b>.</td>
<td valign="top"><img src="docs/media/receipt.png" alt="Receipt"><br><b>9. Send receipts</b><br>Each player's share, as an image or a WhatsApp message.</td>
</tr>
</table>

Shortcuts: long press a player, a menu item, a room, a customer or a saved check (to delete it). **إيقاف** (stop) needs a long press,
so a stray tap never stops the clock.

## How the money is split

1. Every stretch with the same players is priced on its own: time × Single or Multi price.
2. That price is divided between the players on it.
3. Each player's stretches are added, rounded **up once** to a whole pound.
4. Their own orders are added.

**Example** at 100 EGP per hour. Ali and Omar play 15 minutes, then Ali plays 45 more alone:

| Stretch | On the pitch | Price | Ali | Omar |
|---|---|--:|--:|--:|
| 0 to 15 min | Ali, Omar | 25 | 12.5 | 12.5 |
| 15 to 60 min | Ali | 75 | 75 | |
| **Pays** (rounded up) | | | **88** | **13** |

## More screens

<table>
<tr>
<td width="20%"><img src="docs/media/landing.png" alt="Landing page"></td>
<td width="20%"><img src="docs/media/match.png" alt="Live match"></td>
<td width="20%"><img src="docs/media/draw.png" alt="Draw"></td>
<td width="20%"><img src="docs/media/history.png" alt="History"></td>
<td width="20%"><img src="docs/media/backup.png" alt="Backup"></td>
</tr>
</table>

## Install on your phone

Open [the app](https://fowra.vercel.app/app/), then:

- **Android:** browser menu, "Add to Home screen"
- **iPhone:** Share button, "Add to Home Screen"

## Your data

Everything stays in your browser on your phone. Clearing browser data deletes it,
so save a backup file from **الإعدادات** now and then.

## Development

React, TypeScript, Vite, Tailwind CSS, installable PWA. Hosted on Vercel.

```bash
npm install
npm run dev                      # local development
npm run lint                     # oxlint + oxfmt check, `npm run fix` applies
npm test                         # money, periods, backup parsing
npx playwright install chromium  # once
npm run test:e2e                 # browser tests
npm run build                    # production build
```

Redraw the images above (needs Python Playwright):

```bash
SHOTS=/some/dir npm run test:e2e shots
SHOTS=/some/dir python scripts/mockups.py
```

More: [product notes](PRODUCT.md) · [design system](DESIGN.md) ·
[behavior and money rules](docs/superpowers/specs/2026-12-27-playstation-room-design.md) ·
[open items](docs/TODO.md)

---

Independent project, not affiliated with Sony or PlayStation.

## Android app

The same app in a Capacitor shell, plus a live timer and a "did the players change?" reminder in the notification panel. iPhones keep using the website.

```bash
npm run apk   # needs JDK 21 and the Android SDK (platform 36)
```

The APK lands in `android/app/build/outputs/apk/debug/`.

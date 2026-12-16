# Family Apps

Small web apps made as Christmas gifts for one family. Each app is a single-page web app built for phones and installed to the home screen. There's no app store. One repo holds all the apps, and GitHub Pages serves them from one domain.

## Who works here
Anna owns the repo. She's a designer and consultant, not a full-time engineer. Explain changes in plain words, say what to test on a phone, and keep setup steps short.

## Layout
```
apps/
  block-quest/     Briar's Block Quest: retro platformer game (Android)
  garage/          Joe's Garage: car maintenance tracker
  morning-light/   Heather's morning ritual and journal
  bubble-report/   Elise's bubble forecast and recipe lab
  ride-out/        Zach's Ride Out: side-scrolling bike game
  easel/           Caed's Grand Theft Easel (working title): mission game
shared/            code more than one app uses (storage, backup/restore, PIN screen)
.github/workflows/ deploy to GitHub Pages
```
Each app is served at `/<folder>/`, for example `https://<domain>/block-quest/`. Apps are moved in from their Claude artifacts one at a time. Start with Block Quest.

## Rules for every app
- **Plain web tech.** HTML, CSS and vanilla JS. Add a build step (Vite) only if an app clearly needs it. No frameworks by default.
- **Data stays on the device.** Use localStorage, namespaced per app (for example `bbq-*` and `joesGarage.v1`), because all apps share one origin. Never rename an existing key without a migration: people already have data saved under it.
- **Installable web apps.** Each app has a `manifest.webmanifest` (name, short_name, icons 192 and 512 PNG plus a maskable icon, `display: standalone` or `fullscreen`, `start_url` and `scope` set to its own folder) and a service worker scoped to its folder. That gives offline support and the "Install app" prompt.
- **Service worker updates.** Cache with a version string and bump it on every change. Use a network-first strategy for the HTML so updates reach the phones.
- **Phone first.** Touch targets of 44px or more, safe-area insets, and no zooming on inputs (16px text). Test at 360px wide.
- **Nothing private in the repo.** The repo may be public (free GitHub Pages needs a public repo). No home addresses, VINs, phone numbers, API keys or real journal content. Placeholders and sample data only.
- **No accounts or backend yet.** Add them later, one app at a time, only when sync is clearly needed.

## Block Quest (first app to move)
- Source: the "Briar's Block Quest" Claude artifact. It's a single HTML file with a canvas game: six levels, touch buttons, Web Audio chiptune, and saving to localStorage (`bbq-save`, `bbq-mute`, `bbq-dev`).
- Player: Briar, age 12. **No accounts, no analytics, no data collection of any kind** (he's under 13, so COPPA applies).
- Target: **Android phone, installed from Chrome as an app (no Play Store).** iPhone should still work in the browser.
- Android goals:
  - manifest with `display: fullscreen`, `orientation: landscape`, theme/background color `#10183a`, and pixel-style icons
  - a service worker that caches the page, fonts and everything else, so the whole game plays offline
  - a custom "Install" button on the title screen using `beforeinstallprompt`, hidden once installed
  - the Android back button pauses the game instead of leaving it mid-level (use the history state plus the existing pause menu)
  - pause on `visibilitychange` (already in the game), and resume audio after the app returns from the background
  - check that multi-touch works: holding right and tapping Jump at the same time
- Keep the hidden level picker (tap the title 3 times, or add `#preview` to the URL), but it must stay off by default.

## Other apps (summaries; full plans live in Anna's Claude project)
- **Joe's Garage:** four cars, a "what's due" dashboard with schedules by date and mileage, one-tap service logging, costs per year, backup/restore in Setup, and a PIN screen (off).
- **Morning Light:** a calm morning flow with a quote of the day (231 quotes, no repeats for about 7.5 months), breathing, a mood check-in, a prompt, and look-back by week and month. No streaks or guilt.
- **Bubble Report:** a surf-report-style bubble forecast (Open-Meteo, no key), scored for giant and small wands, with her spots and a "Bubble Lab" recipe book plus a session log. Gothic girly styling.
- **Ride Out (Zach):** a side-scrolling bike game of his crew's weekly group ride, with tricks, recruiting riders, a weekly challenge and a scorecard made to screenshot. Portrait only. Saves best score, longest wheelie and biggest crew on the phone (`bsb-rideout-v1`). May be shared with his riding community, so keep it a static page with no accounts or data collection. A Tech Deck trick tracker is a parked second idea.
- **Grand Theft Easel (Caed, working title):** a GTA-inspired mission game. Anna plays the fixer who sends him missions, and finishing them earns studio cash he spends on painting time and other rewards. It has a map, wanted stars, ranks, a reward shop and a hidden "fixer mode" for Anna to write new missions. Like the others, there's no backend and data stays on his phone (`KEY` in the page; saved data has a version number, and changing it reseeds missions, so don't bump it after he's using it). Missions from Anna arrive as a link or a code; on iPhone the code is the reliable route, since links open in Safari, not the home-screen app.

## Deploy
- A GitHub Actions workflow publishes the repo to GitHub Pages on every push to `main`.
- A custom domain is set in Pages settings (a `CNAME` file). The QR codes point at that domain, so it must never change.
- After a deploy, test on a real phone: install it, turn on airplane mode, and confirm it still opens.

## Working style
- Make small changes, one app at a time. After each change, say what changed and what Anna should test on her phone.
- Don't change how an app looks unless asked. These are finished gifts.
- Once an app is in this repo, the repo is the only source of truth. The original Claude artifact is no longer edited.
- People already have the apps installed and have data saved. Every change must keep their saved data loading, and bump the service worker cache version so phones pick up the update.

# Ledger for iPhone

The iPhone edition of [Ledger](https://github.com/samncg/ledger-app): a private, local-first budget that tracks your daily allowance and banks what you don't spend.

<p align="center">
  <img src="ledger.png" alt="Ledger app icon" width="140" />
</p>

It's a web app you install from Safari, so there's no App Store, no Mac and no fees:

1. Open the site in **Safari** on your iPhone.
2. Tap **Share**, then **Add to Home Screen**.
3. Open Ledger from the home screen: it runs full screen and works offline.

## How it differs from the main app

- **iOS look** — system font, grouped light/dark backgrounds that follow the phone's appearance, large titles, iOS switches and segmented controls, Settings as a sheet that slides up.
- **Four tabs** — Today (allowance and Log a spend), Spending (breakdown, trend, insights), History, Savings (piggy banks, automations, backup).
- **Minimalist** — no 3D tilt, cursor cat, weather effects, wallpapers, custom fonts, colour themes, card reordering, command palette or keyboard shortcuts.
- **Installable** — web manifest, home-screen icon and an offline service worker (`public/sw.js`). An "Install Ledger" tip shows in Safari until dismissed.

The data format and backups are the same as the main app, so a JSON backup moves freely between this, the main web app and Android. Cloud sync uses the same Google sign-in.

## Develop

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run deploy     # build and publish to GitHub Pages
npm run smoke      # render checks
node scripts/check-split.mjs     # split-bill maths
node scripts/check-locales.cjs   # every language has every string
```

## iPhone limits

- No home-screen widgets.
- Safari may clear a website's saved data if it isn't opened for a few weeks — turn on cloud sync or keep a backup.

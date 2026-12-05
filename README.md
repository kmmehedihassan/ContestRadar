# IUT CP Scheduler

Every upcoming competitive programming contest in one place, shown in your own time zone.

**Live site:** https://kmmehedihassan.github.io/IUT-CP-Scheduler/

Supported platforms: **Codeforces · CodeChef · AtCoder · LeetCode · HackerRank · HackerEarth**

## Features

- **Next up** hero with a live countdown to the next contest
- **Live now** section with a progress bar for contests that are running
- Filter by platform (your choice is remembered), search by name, hide long (>24h) contests
- **Bookmarks** ⭐ saved in your browser, plus optional **browser notifications** 10 minutes before a bookmarked contest starts
- **Add to Google Calendar** or download an **.ics** file (Apple Calendar / Outlook) for one contest or the whole filtered list, with a 15-minute alarm
- Light / dark theme (follows your system by default), works on phones
- Auto-refreshes every 15 minutes

## How it works

There is no backend. A GitHub Actions workflow (`.github/workflows/deploy.yml`) runs every 3 hours:

1. `scripts/fetch-contests.mjs` pulls contest lists from each platform's API (AtCoder's contests page is parsed, since it has no API) and writes `public/contests.json`. If a platform is down, its contests from the previous run are kept.
2. The React app is built with Vite and deployed to **GitHub Pages** (free).

In the browser, the app loads `contests.json` and also fetches Codeforces live (its API allows cross-origin requests), so newly announced rounds appear right away.

## Run locally

```bash
npm install
npm run fetch:contests   # download fresh data into public/contests.json
npm run dev              # http://localhost:5173
```

Other scripts: `npm run build`, `npm run preview`, `npm test` (parser tests).

## Deploy your own copy (free)

1. Push to the `master` branch.
2. In the repo go to **Settings → Pages** and set **Source** to **GitHub Actions** (the workflow also tries to enable this itself).
3. The workflow builds and deploys on every push and every 3 hours. You can also run it by hand from the **Actions** tab.

The build output in `dist/` is a plain static site, so it also works on Netlify, Vercel or Cloudflare Pages with build command `npm run fetch:contests && npm run build` and output folder `dist`.

## Project structure

```
scripts/
  parsers.mjs          platform response → { id, platform, name, url, start, end }
  fetch-contests.mjs   fetches all platforms, writes public/contests.json
  parsers.test.mjs     node:test unit tests
src/
  App.jsx              filters, tabs, grouping by day, reminders
  components/          ContestCard, NextUp, PlatformBadge, Icons
  lib/                 time formatting, calendar export, data loading
  platforms.js         platform names and colours
```

To add a platform: write a parser in `scripts/parsers.mjs`, register it in `fetch-contests.mjs`, and add its name/colour to `src/platforms.js`.

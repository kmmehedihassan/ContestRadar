<div align="center">

<img src="public/favicon.svg" width="72" height="72" alt="Contest Radar logo" />

# Contest Radar

**Every upcoming competitive programming contest on one radar, in your own time zone.**

Codeforces · CodeChef · AtCoder · LeetCode · HackerRank · HackerEarth

[![Deploy](https://github.com/kmmehedihassan/ContestRadar/actions/workflows/deploy.yml/badge.svg)](https://github.com/kmmehedihassan/ContestRadar/actions/workflows/deploy.yml)
![React](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite&logoColor=white)
![Hosting](https://img.shields.io/badge/hosting-GitHub%20Pages-222?logo=github)
![Cost](https://img.shields.io/badge/cost-%240-2ea44f)

### [🚀 Open the live site →](https://kmmehedihassan.github.io/ContestRadar/)

<img src="docs/screenshots/overview-dark.png" alt="Contest Radar, dark theme" width="900" />

</div>

---

## Contents

- [Why](#why)
- [Features](#features)
- [Screenshots](#screenshots)
- [How it works](#how-it-works)
- [Run locally](#run-locally)
- [Deploying (free, GitHub Pages)](#deploying-free-github-pages)
- [Project structure](#project-structure)
- [Adding a platform](#adding-a-platform)
- [Contributing](#contributing)

## Why

Competitive programmers check five or six websites to know what's coming up, and each one shows times in a different time zone. **Contest Radar** collects them all into one fast schedule, shows every time in *your* local time (Asia/Dhaka for IUT), and helps you not miss a round: countdowns, bookmarks, reminders and one-click calendar export.

## Features

| | Feature | Details |
|---|---|---|
| ⏱️ | **Next-up countdown** | A large live countdown to the next contest, with quick *Open* and *Add to calendar* buttons. |
| 🔴 | **Live now** | Running contests are pinned to the top, with a progress bar and an "ends in" timer. |
| 📊 | **At-a-glance stats** | Live now · next 24 hours · next 7 days · bookmarked. Click any tile to filter. |
| 🗂️ | **List & calendar views** | A day-by-day list, or a month calendar (colored dots on phones). Click a day to see its contests. |
| 🎛️ | **Smart filters** | Platform chips with counts (remembered between visits), instant search (press <kbd>/</kbd>), and a switch to hide long contests (over 24 hours). |
| ⭐ | **Bookmarks** | Star contests to keep them in the *Bookmarked* tab. They're saved in your browser, no account needed. |
| 🔔 | **Reminders** | Browser notification 10 minutes before a bookmarked contest starts, while the site is open in a tab. |
| 📅 | **Calendar export** | *Add to Google Calendar*, or download an `.ics` file (Apple Calendar / Outlook) for one contest or the whole filtered list, with a 15-minute alarm. |
| 🌗 | **Light & dark themes** | Follows your system theme; you can switch it manually. |
| 📱 | **Mobile-first** | Built for phones; can be installed to the home screen. |
| 🔄 | **Always fresh** | Data refreshes every 3 hours on the server, and Codeforces also updates live in the browser. |

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/overview-light.png" alt="Light theme overview" /><p align="center"><b>Light theme</b></p></td>
    <td width="50%"><img src="docs/screenshots/calendar-dark.png" alt="Month calendar view" /><p align="center"><b>Calendar view</b></p></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/filters-light.png" alt="Platform filters and search" /><p align="center"><b>Platform filters + search</b></p></td>
  </tr>
</table>

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/mobile-dark.png" width="250" alt="Mobile, dark theme" /><br /><b>Mobile · dark</b></td>
    <td align="center"><img src="docs/screenshots/mobile-light.png" width="250" alt="Mobile, light theme" /><br /><b>Mobile · light</b></td>
    <td align="center"><img src="docs/screenshots/mobile-calendar.png" width="250" alt="Mobile calendar" /><br /><b>Mobile · calendar</b></td>
  </tr>
</table>

## How it works

```mermaid
flowchart LR
    subgraph Actions["GitHub Actions (every 3 hours + on push)"]
        F["scripts/fetch-contests.mjs"] --> J["public/contests.json"]
        J --> B["vite build"]
    end
    CF[Codeforces API] --> F
    CC[CodeChef API] --> F
    AC[AtCoder contests page] --> F
    LC[LeetCode GraphQL] --> F
    HR[HackerRank API] --> F
    HE[HackerEarth API] --> F
    B --> P[(GitHub Pages)]
    P --> U[Your browser]
    CF -. live refresh .-> U
```

- **No backend, no database, no cost.** A scheduled GitHub Actions workflow fetches every platform server-side (so browser CORS limits don't apply), normalizes the data into one `contests.json`, builds the site and publishes it to GitHub Pages.
- **Fault tolerant.** If a platform is down, its contests from the previous run are kept, so one broken API never empties the schedule.
- **Live top-up.** Codeforces allows cross-origin requests, so the browser also fetches it directly and newly announced rounds appear right away.

## Run locally

Requires **Node.js 18+** (20 or 22 recommended).

```bash
git clone https://github.com/kmmehedihassan/ContestRadar.git
```

```bash
cd ContestRadar
```

```bash
npm install
```

```bash
npm run fetch:contests
```

```bash
npm run dev
```

Then open http://localhost:5173.

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server with hot reload |
| `npm run fetch:contests` | Download fresh contest data into `public/contests.json` |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the parser unit tests |

## Deploying (free, GitHub Pages)

The site is built by GitHub Actions and published to GitHub Pages. You only set it up once.

### 1. Set Pages to use GitHub Actions (important)

1. Open the repo on GitHub → **Settings** → **Pages** (left sidebar, under "Code and automation").
2. Under **Build and deployment → Source**, pick **GitHub Actions**.
   - Do **not** use "Deploy from a branch". That publishes the raw source code, and the page will be blank.

### 2. Make `main` the default branch and allow it to deploy

1. **Settings** → **General** → **Default branch** → the ⇄ switch icon → pick `main` → **Update**.
2. **Settings** → **Environments** → **github-pages** → **Deployment branches and tags**: make sure `main` is listed (click **Add deployment branch or tag rule** → `main`), or choose **No restriction**.

### 3. Deploy

- **Automatic:** every push to `main` deploys, and the schedule refreshes data every 3 hours.
- **Manual:** **Actions** tab → **Deploy to GitHub Pages** → **Run workflow** → branch `main` → **Run workflow**.
- **Re-run a failed run:** open it → **Re-run all jobs**.

When both jobs (build, deploy) show a green ✔, the site is live at **https://kmmehedihassan.github.io/ContestRadar/**.

> ℹ️ GitHub runs scheduled workflows from the **default branch** only, and pauses them after 60 days with no repository activity. If that happens, re-enable the workflow from the Actions tab.

### Troubleshooting

| Symptom | Fix |
| --- | --- |
| Blank page, and *View source* shows `/src/main.jsx` | Pages is in "Deploy from a branch" mode. Switch the Source to **GitHub Actions** (step 1) and re-run the workflow. |
| `configure-pages` step fails: "Get Pages site failed" | Pages isn't enabled yet. Do step 1. |
| Deploy job fails: "Branch … is not allowed to deploy to github-pages" | Allow the branch in the environment (step 2). |
| Old version still showing | Hard-refresh (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>R</kbd>). The Pages CDN can take a few minutes. |

### Other free hosts

`dist/` is a plain static site. On **Netlify**, **Vercel** or **Cloudflare Pages**, import the repo and set:

- **Build command:** `npm run fetch:contests && npm run build`
- **Output directory:** `dist`

## Project structure

```
.
├── .github/workflows/deploy.yml   # fetch → test → build → deploy (push + every 3h)
├── scripts/
│   ├── parsers.mjs                # platform response → { id, platform, name, url, start, end }
│   ├── fetch-contests.mjs         # fetches all platforms, writes public/contests.json
│   └── parsers.test.mjs           # node:test unit tests
├── public/
│   ├── contests.json              # generated contest snapshot
│   ├── favicon.svg
│   └── manifest.webmanifest       # installable on phones
├── src/
│   ├── App.jsx                    # state, filters, tabs, views, reminders
│   ├── components/                # NextUp, StatsRow, ContestCard, CalendarView, Toast, Icons…
│   ├── hooks/                     # useNow (ticking clock), useLocalStorage
│   ├── lib/                       # time formatting, calendar export, data loading
│   ├── platforms.js               # platform names, short codes and colors
│   └── styles.css                 # design tokens + light/dark themes
├── docs/screenshots/              # images used in this README
└── index.html
```

## Adding a platform

1. Write a parser in `scripts/parsers.mjs` that returns `{ id, platform, name, url, start, end }` (times in milliseconds since the epoch).
2. Register the fetch in the `sources` object in `scripts/fetch-contests.mjs`.
3. Add its display name, short code and color to `src/platforms.js`.
4. Add a test in `scripts/parsers.test.mjs` and run `npm test`.

## Contributing

Issues and pull requests are welcome, whether it's a new judge, a bug, or a UI idea. Please run `npm test` and `npm run build` before opening a PR.

---

<div align="center">
Built with ☕ at <b>Islamic University of Technology (IUT)</b> for competitive programmers everywhere.<br/><sub>Formerly <i>IUT CP Scheduler</i>.</sub>
</div>

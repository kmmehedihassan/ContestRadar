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

## Deploying (free, GitHub Pages)

The site is built by GitHub Actions and published to GitHub Pages. You only set it up once.

### 1. Set Pages to use GitHub Actions (important)

1. Open the repo on GitHub → **Settings** → **Pages** (left sidebar, under "Code and automation").
2. Under **Build and deployment → Source**, pick **GitHub Actions**.
   - Do **not** use "Deploy from a branch". That publishes the raw source code, and the page will be blank.
3. Nothing else on that page needs to change. There's no need to pick a branch or folder.

### 2. Allow the branch you deploy from

GitHub only lets the default branch deploy to Pages until you allow others.

1. **Settings** → **Environments** → **github-pages**.
2. Under **Deployment branches and tags**, make sure your branch (`main` and/or `master`) is listed, or choose **No restriction**.

To make `main` the default branch: **Settings** → **General** → **Default branch** → the ⇄ switch icon → pick `main` → **Update**.

### 3. Run the deployment

- Any push to `main` or `master` deploys automatically.
- To deploy by hand: **Actions** tab → **Deploy to GitHub Pages** (left list) → **Run workflow** → choose the branch → **Run workflow**.
- To re-run a failed run: open it → **Re-run all jobs**.

After 1 or 2 minutes both jobs (build, deploy) show a green ✔. The URL is printed on the deploy job and shown at the top of **Settings → Pages**:
**https://kmmehedihassan.github.io/IUT-CP-Scheduler/**

Contest data refreshes on its own every 3 hours. GitHub runs scheduled workflows from the **default branch** only, and pauses them after 60 days with no repository activity. If that happens, re-enable the workflow from the Actions tab.

### Troubleshooting

| Symptom | Fix |
| --- | --- |
| Blank page, and *View source* shows `/src/main.jsx` | Pages is in "Deploy from a branch" mode. Switch the Source to **GitHub Actions** (step 1) and re-run the workflow. |
| `configure-pages` step fails: "Get Pages site failed" | Pages isn't enabled yet. Do step 1. |
| Deploy job fails: "Branch is not allowed to deploy to github-pages" | Do step 2. |
| Old version still showing | Hard-refresh (Ctrl+Shift+R). The Pages CDN can take a few minutes. |

### Other free hosts

`dist/` is a plain static site. On **Netlify**, **Vercel** or **Cloudflare Pages**: import the repo, set the build command to `npm run fetch:contests && npm run build` and the output directory to `dist`. Data then refreshes on each rebuild; add a scheduled deploy hook if you want it to refresh regularly.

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

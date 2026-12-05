// Fetches upcoming contests from every supported judge and writes public/contests.json.
// Runs in GitHub Actions on a schedule (no CORS limits there), and locally via
// `npm run fetch:contests`. A platform that fails keeps its contests from the previous file.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  parseAtCoder,
  parseCodeChef,
  parseCodeforces,
  parseHackerEarth,
  parseHackerRank,
  parseLeetCode,
  normalize,
} from './parsers.mjs';

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../public/contests.json');
const UA = 'Mozilla/5.0 (compatible; IUT-CP-Scheduler/2.0)';

async function get(url, init = {}, as = 'json') {
  const res = await fetch(url, {
    ...init,
    headers: { 'user-agent': UA, accept: '*/*', ...init.headers },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return as === 'json' ? res.json() : res.text();
}

const sources = {
  codeforces: async () => parseCodeforces(await get('https://codeforces.com/api/contest.list?gym=false')),
  codechef: async () =>
    parseCodeChef(
      await get('https://www.codechef.com/api/list/contests/all?sort_by=START&sorting_order=asc&offset=0&mode=all'),
    ),
  atcoder: async () => parseAtCoder(await get('https://atcoder.jp/contests/?lang=en', {}, 'text')),
  leetcode: async () =>
    parseLeetCode(
      await get('https://leetcode.com/graphql', {
        method: 'POST',
        headers: { 'content-type': 'application/json', referer: 'https://leetcode.com/contest/' },
        body: JSON.stringify({ query: '{ upcomingContests { title titleSlug startTime duration } }' }),
      }),
    ),
  hackerrank: async () => parseHackerRank(await get('https://www.hackerrank.com/rest/contests/upcoming?limit=100')),
  hackerearth: async () => parseHackerEarth(await get('https://www.hackerearth.com/chrome-extension/events/')),
};

let previous = { contests: [] };
try {
  previous = JSON.parse(await readFile(OUT, 'utf8'));
} catch {
  /* first run */
}

const results = await Promise.allSettled(Object.entries(sources).map(async ([k, fn]) => [k, await fn()]));
const all = [];
const status = {};
results.forEach((r, i) => {
  const key = Object.keys(sources)[i];
  if (r.status === 'fulfilled') {
    all.push(...r.value[1]);
    status[key] = { ok: true, count: r.value[1].length };
    console.log(`✔ ${key}: ${r.value[1].length}`);
  } else {
    const kept = (previous.contests ?? []).filter((c) => c.platform === key);
    all.push(...kept);
    status[key] = { ok: false, error: String(r.reason?.message ?? r.reason) };
    console.warn(`✖ ${key}: ${status[key].error} (kept ${kept.length} cached)`);
  }
});

const contests = normalize(all);
await mkdir(dirname(OUT), { recursive: true });
await writeFile(OUT, JSON.stringify({ updatedAt: Date.now(), status, contests }, null, 1) + '\n');
console.log(`Wrote ${contests.length} contests to ${OUT}`);

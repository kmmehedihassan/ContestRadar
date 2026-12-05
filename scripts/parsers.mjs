// Pure parsers: raw platform responses -> normalized contests.
// A contest is { id, platform, name, url, start, end } with start/end in ms since epoch.

const DAY = 86400000;

export function parseCodeforces(json) {
  if (json?.status !== 'OK') throw new Error('Codeforces API returned ' + json?.status);
  return json.result
    .filter((c) => c.phase === 'BEFORE' || c.phase === 'CODING')
    .map((c) => ({
      id: `codeforces-${c.id}`,
      platform: 'codeforces',
      name: c.name,
      url: `https://codeforces.com/contests/${c.id}`,
      start: c.startTimeSeconds * 1000,
      end: (c.startTimeSeconds + c.durationSeconds) * 1000,
    }));
}

export function parseCodeChef(json) {
  const list = [...(json?.present_contests ?? []), ...(json?.future_contests ?? [])];
  return list.map((c) => ({
    id: `codechef-${c.contest_code}`,
    platform: 'codechef',
    name: c.contest_name.trim(),
    url: `https://www.codechef.com/${c.contest_code}`,
    start: Date.parse(c.contest_start_date_iso),
    end: Date.parse(c.contest_end_date_iso),
  }));
}

export function parseLeetCode(json) {
  return (json?.data?.upcomingContests ?? []).map((c) => ({
    id: `leetcode-${c.titleSlug}`,
    platform: 'leetcode',
    name: c.title,
    url: `https://leetcode.com/contest/${c.titleSlug}`,
    start: c.startTime * 1000,
    end: (c.startTime + c.duration) * 1000,
  }));
}

export function parseHackerRank(json) {
  return (json?.models ?? []).map((c) => ({
    id: `hackerrank-${c.slug}`,
    platform: 'hackerrank',
    name: c.name,
    url: `https://www.hackerrank.com/contests/${c.slug}`,
    start: c.epoch_starttime * 1000,
    end: c.epoch_endtime * 1000,
  }));
}

export function parseHackerEarth(json) {
  return (json?.response ?? []).map((c) => ({
    id: `hackerearth-${c.url.replace(/\/+$/, '').split('/').pop()}`,
    platform: 'hackerearth',
    name: c.title.trim(),
    url: c.url,
    start: Date.parse(c.start_utc_tz.replace(' ', 'T')),
    end: Date.parse(c.end_utc_tz.replace(' ', 'T')),
  }));
}

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'");

// AtCoder has no public API; parse the "active" and "upcoming" tables of /contests.
export function parseAtCoder(html) {
  const out = [];
  for (const tableId of ['contest-table-action', 'contest-table-upcoming']) {
    const at = html.indexOf(`id="${tableId}"`);
    if (at < 0) continue;
    const endAt = html.indexOf('</table>', at);
    const section = html.slice(at, endAt);
    const rows = section.split('<tr').slice(1);
    for (const row of rows) {
      const time = row.match(/<time[^>]*>([^<]+)<\/time>/);
      const link = row.match(/<a href="\/contests\/([^"]+)">([^<]+)<\/a>/);
      const dur = row.match(/<td class="text-center">\s*(\d+):(\d{2})\s*<\/td>/);
      if (!time || !link || !dur) continue;
      // "2026-12-12 21:00:00+0900" -> ISO
      const iso = time[1].trim().replace(' ', 'T').replace(/([+-]\d{2})(\d{2})$/, '$1:$2');
      const start = Date.parse(iso);
      const end = start + (Number(dur[1]) * 60 + Number(dur[2])) * 60000;
      out.push({
        id: `atcoder-${link[1]}`,
        platform: 'atcoder',
        name: decode(link[2].trim()),
        url: `https://atcoder.jp/contests/${link[1]}`,
        start,
        end,
      });
    }
  }
  return out;
}

// Keep contests that haven't ended, drop malformed rows, de-duplicate and sort.
export function normalize(contests, now = Date.now(), horizonDays = 60) {
  const seen = new Set();
  return contests
    .filter(
      (c) =>
        Number.isFinite(c.start) &&
        Number.isFinite(c.end) &&
        c.end > c.start &&
        c.end > now &&
        c.start < now + horizonDays * DAY,
    )
    .filter((c) => (seen.has(c.id) ? false : seen.add(c.id)))
    .sort((a, b) => a.start - b.start || a.name.localeCompare(b.name));
}

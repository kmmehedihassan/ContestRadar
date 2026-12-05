import { parseCodeforces } from '../../scripts/parsers.mjs';

// contests.json is rebuilt by GitHub Actions every few hours. Codeforces allows CORS,
// so we also pull it live to catch freshly announced rounds between rebuilds.
export async function loadContests() {
  const [snapshot, live] = await Promise.allSettled([
    fetch(`${import.meta.env.BASE_URL}contests.json`, { cache: 'no-cache' }).then((r) => {
      if (!r.ok) throw new Error(`contests.json: ${r.status}`);
      return r.json();
    }),
    fetch('https://codeforces.com/api/contest.list?gym=false', { signal: AbortSignal.timeout(8000) })
      .then((r) => r.json())
      .then(parseCodeforces),
  ]);

  if (snapshot.status === 'rejected' && live.status === 'rejected') throw snapshot.reason;

  const base = snapshot.status === 'fulfilled' ? snapshot.value : { contests: [], status: {} };
  let contests = base.contests ?? [];
  if (live.status === 'fulfilled') {
    contests = [...contests.filter((c) => c.platform !== 'codeforces'), ...live.value];
  }
  const now = Date.now();
  contests = contests.filter((c) => c.end > now).sort((a, b) => a.start - b.start);
  return { contests, updatedAt: base.updatedAt ?? null, status: base.status ?? {}, liveCodeforces: live.status === 'fulfilled' };
}

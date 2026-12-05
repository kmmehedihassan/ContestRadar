import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseAtCoder, parseCodeChef, parseCodeforces, normalize } from './parsers.mjs';

test('codeforces keeps only upcoming/running contests', () => {
  const out = parseCodeforces({
    status: 'OK',
    result: [
      { id: 1, name: 'Round 1', phase: 'BEFORE', startTimeSeconds: 100, durationSeconds: 7200 },
      { id: 2, name: 'Old', phase: 'FINISHED', startTimeSeconds: 1, durationSeconds: 1 },
    ],
  });
  assert.equal(out.length, 1);
  assert.deepEqual(out[0], {
    id: 'codeforces-1',
    platform: 'codeforces',
    name: 'Round 1',
    url: 'https://codeforces.com/contests/1',
    start: 100000,
    end: 7300000,
  });
});

test('codechef parses ISO dates with offset', () => {
  const [c] = parseCodeChef({
    future_contests: [
      {
        contest_code: 'START1',
        contest_name: 'Starters 1 ',
        contest_start_date_iso: '2026-12-09T20:00:00+05:30',
        contest_end_date_iso: '2026-12-09T22:00:00+05:30',
      },
    ],
  });
  assert.equal(c.name, 'Starters 1');
  assert.equal(c.start, Date.parse('2026-12-09T14:30:00Z'));
  assert.equal(c.end - c.start, 2 * 3600000);
});

test('atcoder html table is parsed', () => {
  const html = `<div id="contest-table-upcoming"><table><tbody>
    <tr><td class="text-center"><a href='x'><time class='fixtime fixtime-full'>2026-12-12 21:00:00+0900</time></a></td>
    <td ><span>Ⓐ</span> <a href="/contests/abc488">AtCoder Beginner Contest 488 &amp; Co</a></td>
    <td class="text-center">01:40</td><td class="text-center"> - 1999</td></tr>
  </tbody></table></div>`;
  const [c] = parseAtCoder(html);
  assert.equal(c.id, 'atcoder-abc488');
  assert.equal(c.name, 'AtCoder Beginner Contest 488 & Co');
  assert.equal(c.start, Date.parse('2026-12-12T12:00:00Z'));
  assert.equal(c.end - c.start, 100 * 60000);
});

test('normalize drops ended, invalid and duplicate contests and sorts', () => {
  const now = 1000;
  const out = normalize(
    [
      { id: 'b', name: 'B', start: 3000, end: 4000 },
      { id: 'a', name: 'A', start: 2000, end: 4000 },
      { id: 'a', name: 'A dup', start: 2000, end: 4000 },
      { id: 'old', name: 'Old', start: 0, end: 500 },
      { id: 'bad', name: 'Bad', start: NaN, end: 4000 },
    ],
    now,
  );
  assert.deepEqual(
    out.map((c) => c.id),
    ['a', 'b'],
  );
});

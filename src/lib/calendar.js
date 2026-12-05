import { PLATFORMS } from '../platforms.js';

const icsDate = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const escape = (s) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');

export function googleCalendarUrl(c) {
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: c.name,
    dates: `${icsDate(c.start)}/${icsDate(c.end)}`,
    details: `${PLATFORMS[c.platform]?.name ?? c.platform} contest\n${c.url}`,
    location: c.url,
  });
  return `https://calendar.google.com/calendar/render?${p}`;
}

export function buildIcs(contests) {
  const stamp = icsDate(Date.now());
  const events = contests.map((c) =>
    [
      'BEGIN:VEVENT',
      `UID:${c.id}@iut-cp-scheduler`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${icsDate(c.start)}`,
      `DTEND:${icsDate(c.end)}`,
      `SUMMARY:${escape(c.name)}`,
      `DESCRIPTION:${escape(`${PLATFORMS[c.platform]?.name ?? c.platform} contest\n${c.url}`)}`,
      `URL:${c.url}`,
      'BEGIN:VALARM',
      'TRIGGER:-PT15M',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escape(c.name)} starts in 15 minutes`,
      'END:VALARM',
      'END:VEVENT',
    ].join('\r\n'),
  );
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//IUT CP Scheduler//EN', 'CALSCALE:GREGORIAN', ...events, 'END:VCALENDAR'].join('\r\n');
}

export function downloadIcs(contests, filename) {
  const blob = new Blob([buildIcs(contests)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

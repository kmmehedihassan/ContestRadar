const MIN = 60000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

export const TIME_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;

const timeFmt = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
const dayFmt = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
const shortDayFmt = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

export const formatTime = (ms) => timeFmt.format(ms);
export const formatShortDay = (ms) => shortDayFmt.format(ms);

export function startOfDay(ms) {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function dayLabel(dayStart, now) {
  const today = startOfDay(now);
  const diff = Math.round((dayStart - today) / DAY);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  return dayFmt.format(dayStart);
}

export function formatDuration(ms) {
  const d = Math.floor(ms / DAY);
  const h = Math.floor((ms % DAY) / HOUR);
  const m = Math.round((ms % HOUR) / MIN);
  if (d >= 2) return h ? `${d}d ${h}h` : `${d} days`;
  if (d === 1) return h ? `1d ${h}h` : '1 day';
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h} hr${h > 1 ? 's' : ''}`;
  return `${m} min`;
}

// "2d 04:12:09" / "04:12:09"
export function formatCountdown(ms) {
  if (ms < 0) ms = 0;
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const pad = (n) => String(n).padStart(2, '0');
  const hms = `${pad(Math.floor((s % 86400) / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
  return d ? `${d}d ${hms}` : hms;
}

export function relative(ms, now) {
  const diff = ms - now;
  const abs = Math.abs(diff);
  let text;
  if (abs < MIN) text = 'less than a minute';
  else if (abs < HOUR) text = `${Math.round(abs / MIN)} min`;
  else if (abs < DAY) text = `${Math.round(abs / HOUR)} hr`;
  else text = `${Math.round(abs / DAY)} day${Math.round(abs / DAY) > 1 ? 's' : ''}`;
  return diff >= 0 ? `in ${text}` : `${text} ago`;
}

export const LONG_CONTEST = DAY;

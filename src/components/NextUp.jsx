import { formatDuration, formatShortDay, formatTime } from '../lib/time.js';
import { googleCalendarUrl } from '../lib/calendar.js';
import { PLATFORMS } from '../platforms.js';
import PlatformBadge from './PlatformBadge.jsx';

function Segments({ ms }) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const parts = [
    ['days', Math.floor(s / 86400)],
    ['hrs', Math.floor((s % 86400) / 3600)],
    ['min', Math.floor((s % 3600) / 60)],
    ['sec', s % 60],
  ];
  return (
    <div className="segments" aria-live="off">
      {parts.map(([label, v]) => (
        <div key={label} className="segment">
          <span className="segment-value">{String(v).padStart(2, '0')}</span>
          <span className="segment-label">{label}</span>
        </div>
      ))}
    </div>
  );
}

export default function NextUp({ contest: c, liveCount, now }) {
  if (!c) return null;
  return (
    <section className="hero" style={{ '--pc': PLATFORMS[c.platform]?.color }} aria-label="Next contest">
      <div className="hero-info">
        <p className="eyebrow">
          Next up{liveCount > 0 && <span className="hero-live"> · {liveCount} running now</span>}
        </p>
        <h2 className="hero-title">
          <a href={c.url} target="_blank" rel="noreferrer">
            {c.name}
          </a>
        </h2>
        <p className="hero-sub">
          <PlatformBadge platform={c.platform} />
          <span>
            {formatShortDay(c.start)}, {formatTime(c.start)} · {formatDuration(c.end - c.start)}
          </span>
        </p>
        <div className="hero-actions">
          <a className="btn btn-primary" href={c.url} target="_blank" rel="noreferrer">
            Open contest
          </a>
          <a className="btn" href={googleCalendarUrl(c)} target="_blank" rel="noreferrer">
            Add to calendar
          </a>
        </div>
      </div>
      <Segments ms={c.start - now} />
    </section>
  );
}

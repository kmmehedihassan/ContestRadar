import { PLATFORMS } from '../platforms.js';
import { formatCountdown, formatDuration, formatShortDay, formatTime, relative } from '../lib/time.js';
import { downloadIcs, googleCalendarUrl } from '../lib/calendar.js';
import { CalendarIcon, DownloadIcon, ExternalIcon, StarIcon } from './Icons.jsx';
import PlatformBadge, { PlatformAvatar } from './PlatformBadge.jsx';

export default function ContestCard({ contest: c, now, starred, onToggleStar, onIcs }) {
  const live = c.start <= now && now < c.end;
  const soon = !live && c.start - now < 3 * 3600000;
  const progress = live ? ((now - c.start) / (c.end - c.start)) * 100 : 0;
  const sameDay = new Date(c.start).toDateString() === new Date(c.end).toDateString();
  const color = PLATFORMS[c.platform]?.color ?? '#888';

  return (
    <article className={`card${live ? ' is-live' : ''}`} style={{ '--pc': color }}>
      <PlatformAvatar platform={c.platform} />
      <div className="card-main">
        <div className="card-meta">
          <PlatformBadge platform={c.platform} />
          {live && <span className="pill pill-live">Live</span>}
          {soon && <span className="pill pill-soon">Starting soon</span>}
          {starred && <span className="pill pill-star">Bookmarked</span>}
        </div>
        <h3 className="card-title">
          <a href={c.url} target="_blank" rel="noreferrer">
            {c.name}
          </a>
        </h3>
        <p className="card-time">
          <time dateTime={new Date(c.start).toISOString()}>{formatTime(c.start)}</time>
          {' – '}
          <time dateTime={new Date(c.end).toISOString()}>
            {sameDay ? formatTime(c.end) : `${formatShortDay(c.end)}, ${formatTime(c.end)}`}
          </time>
          <span className="sep">·</span>
          {formatDuration(c.end - c.start)}
        </p>
        {live && (
          <div className="progress" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} aria-label="Contest progress">
            <span style={{ width: `${progress}%` }} />
          </div>
        )}
      </div>

      <div className="card-side">
        <div className="countdown" title={live ? `Ends ${relative(c.end, now)}` : `Starts ${relative(c.start, now)}`}>
          <span className="countdown-label">{live ? 'Ends in' : 'Starts in'}</span>
          <span className="countdown-value">{formatCountdown((live ? c.end : c.start) - now)}</span>
        </div>
        <div className="actions">
          <button
            className={`icon-btn${starred ? ' is-on' : ''}`}
            onClick={() => onToggleStar(c.id)}
            aria-pressed={starred}
            title={starred ? 'Remove bookmark' : 'Bookmark (enables reminders)'}
          >
            <StarIcon fill={starred ? 'currentColor' : 'none'} />
          </button>
          <a className="icon-btn" href={googleCalendarUrl(c)} target="_blank" rel="noreferrer" title="Add to Google Calendar">
            <CalendarIcon />
          </a>
          <button className="icon-btn" onClick={() => (downloadIcs([c], `${c.id}.ics`), onIcs?.(c))} title="Download .ics (Apple / Outlook)">
            <DownloadIcon />
          </button>
          <a className="icon-btn" href={c.url} target="_blank" rel="noreferrer" title="Open contest page">
            <ExternalIcon />
          </a>
        </div>
      </div>
    </article>
  );
}

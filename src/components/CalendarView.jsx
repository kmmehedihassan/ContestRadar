import { useMemo, useState } from 'react';
import { PLATFORMS } from '../platforms.js';
import { formatTime, startOfDay } from '../lib/time.js';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons.jsx';

const monthFmt = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' });
const weekdayFmt = new Intl.DateTimeFormat(undefined, { weekday: 'short' });
// 2023-01-01 was a Sunday: build localized weekday names from it.
const WEEKDAYS = Array.from({ length: 7 }, (_, i) => weekdayFmt.format(new Date(2023, 0, 1 + i)));

export default function CalendarView({ contests, now, selected, onSelect, starredSet }) {
  const [offset, setOffset] = useState(0);
  const today = startOfDay(now);
  const month = new Date(new Date(now).getFullYear(), new Date(now).getMonth() + offset, 1);

  const byDay = useMemo(() => {
    const m = new Map();
    for (const c of contests) {
      const k = startOfDay(Math.max(c.start, today));
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(c);
    }
    return m;
  }, [contests, today]);

  const first = new Date(month);
  first.setDate(1 - month.getDay());
  const cells = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(first);
    d.setDate(first.getDate() + i);
    return d.getTime();
  });
  // Drop a trailing week that is entirely in the next month.
  const weeks = new Date(cells[35]).getMonth() !== month.getMonth() ? 35 : 42;

  return (
    <section className="calendar" aria-label="Contest calendar">
      <div className="calendar-head">
        <h2>{monthFmt.format(month)}</h2>
        <div className="calendar-nav">
          <button className="icon-btn" onClick={() => setOffset((o) => o - 1)} disabled={offset <= 0} aria-label="Previous month">
            <ChevronLeftIcon />
          </button>
          <button className="btn btn-sm" onClick={() => { setOffset(0); onSelect(today); }} disabled={offset === 0 && selected === today}>
            Today
          </button>
          <button className="icon-btn" onClick={() => setOffset((o) => o + 1)} disabled={offset >= 2} aria-label="Next month">
            <ChevronRightIcon />
          </button>
        </div>
      </div>
      <div className="calendar-grid" role="grid">
        {WEEKDAYS.map((w) => (
          <div key={w} className="calendar-weekday" role="columnheader">
            {w}
          </div>
        ))}
        {cells.slice(0, weeks).map((day) => {
          const d = new Date(day);
          const items = byDay.get(day) ?? [];
          const outside = d.getMonth() !== month.getMonth();
          const cls = ['calendar-cell', outside && 'is-outside', day === today && 'is-today', day === selected && 'is-selected', day < today && 'is-past']
            .filter(Boolean)
            .join(' ');
          return (
            <button key={day} role="gridcell" className={cls} onClick={() => onSelect(day)} aria-label={`${d.toDateString()}: ${items.length} contests`} aria-pressed={day === selected}>
              <span className="calendar-date">{d.getDate()}</span>
              <span className="calendar-events">
                {items.slice(0, 3).map((c) => (
                  <span key={c.id} className={`calendar-event${starredSet.has(c.id) ? ' is-starred' : ''}`} style={{ '--pc': PLATFORMS[c.platform]?.color }} title={`${formatTime(c.start)} · ${c.name}`}>
                    <span className="calendar-event-time">{formatTime(c.start)}</span> {c.name}
                  </span>
                ))}
                {items.length > 3 && <span className="calendar-more">+{items.length - 3} more</span>}
              </span>
              {items.length > 0 && (
                <span className="calendar-dots" aria-hidden>
                  {items.slice(0, 4).map((c) => (
                    <span key={c.id} className="dot" style={{ '--pc': PLATFORMS[c.platform]?.color }} />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}

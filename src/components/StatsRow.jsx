import { ClockIcon, StarIcon, ZapIcon, CalendarIcon } from './Icons.jsx';

const DAY = 86400000;

export default function StatsRow({ contests, now, starredCount, onPick }) {
  const live = contests.filter((c) => c.start <= now).length;
  const day = contests.filter((c) => c.start > now && c.start - now <= DAY).length;
  const week = contests.filter((c) => c.start > now && c.start - now <= 7 * DAY).length;
  const tiles = [
    { key: 'live', label: 'Live now', value: live, Icon: ZapIcon, tone: 'live' },
    { key: 'day', label: 'Next 24 hours', value: day, Icon: ClockIcon, tone: 'accent' },
    { key: 'week', label: 'Next 7 days', value: week, Icon: CalendarIcon, tone: 'green' },
    { key: 'starred', label: 'Bookmarked', value: starredCount, Icon: StarIcon, tone: 'gold' },
  ];
  return (
    <div className="stats">
      {tiles.map(({ key, label, value, Icon, tone }) => (
        <button key={key} className={`stat tone-${tone}`} onClick={() => onPick(key)}>
          <span className="stat-icon">
            <Icon width={16} height={16} />
          </span>
          <span className="stat-value">{value}</span>
          <span className="stat-label">{label}</span>
        </button>
      ))}
    </div>
  );
}

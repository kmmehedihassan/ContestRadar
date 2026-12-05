import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PLATFORMS, PLATFORM_KEYS } from './platforms.js';
import { loadContests } from './lib/data.js';
import { downloadIcs } from './lib/calendar.js';
import { dayLabel, LONG_CONTEST, relative, startOfDay, TIME_ZONE } from './lib/time.js';
import { useLocalStorage } from './hooks/useLocalStorage.js';
import { useNow } from './hooks/useNow.js';
import ContestCard from './components/ContestCard.jsx';
import NextUp from './components/NextUp.jsx';
import StatsRow from './components/StatsRow.jsx';
import CalendarView from './components/CalendarView.jsx';
import Toast from './components/Toast.jsx';
import {
  BellIcon,
  DownloadIcon,
  GithubIcon,
  GridIcon,
  ListIcon,
  MoonIcon,
  RefreshIcon,
  SearchIcon,
  SunIcon,
  XIcon,
} from './components/Icons.jsx';

const REPO_URL = 'https://github.com/kmmehedihassan/IUT-CP-Scheduler';
const REMIND_BEFORE = 10 * 60000;
const DAY = 86400000;
const TABS = [
  ['upcoming', 'All'],
  ['live', 'Live now'],
  ['starred', 'Bookmarked'],
];

function groupByDay(list, now) {
  const groups = [];
  for (const c of list) {
    const key = c.start <= now ? 'live' : startOfDay(c.start);
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.items.push(c);
    else groups.push({ key, label: key === 'live' ? 'Happening now' : dayLabel(key, now), items: [c] });
  }
  return groups;
}

export default function App() {
  const now = useNow(1000);
  const [state, setState] = useState({ status: 'loading', contests: [], updatedAt: null, error: null });
  const [platforms, setPlatforms] = useLocalStorage('cps:platforms', PLATFORM_KEYS);
  const [starred, setStarred] = useLocalStorage('cps:starred', []);
  const [hideLong, setHideLong] = useLocalStorage('cps:hideLong', true);
  const [theme, setTheme] = useLocalStorage('cps:theme', null);
  const [reminders, setReminders] = useLocalStorage('cps:reminders', false);
  const [view, setView] = useLocalStorage('cps:view', 'list');
  const [tab, setTab] = useState('upcoming');
  const [window_, setWindow] = useState(null); // 'day' | 'week' quick filters from the stats row
  const [query, setQuery] = useState('');
  const [selectedDay, setSelectedDay] = useState(() => startOfDay(Date.now()));
  const [toast, setToast] = useState(null);
  const searchRef = useRef(null);
  const listRef = useRef(null);

  const notify = useCallback((text) => setToast({ text, id: Date.now() }), []);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(id);
  }, [toast]);

  const refresh = useCallback(async () => {
    setState((s) => ({ ...s, status: s.contests.length ? 'refreshing' : 'loading', error: null }));
    try {
      const data = await loadContests();
      setState({ status: 'ready', error: null, ...data });
    } catch (e) {
      setState((s) => ({ ...s, status: 'error', error: e.message || String(e) }));
    }
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 15 * 60000);
    return () => clearInterval(id);
  }, [refresh]);

  // "/" focuses search, Esc clears it.
  useEffect(() => {
    const onKey = (e) => {
      const typing = /input|textarea|select/i.test(document.activeElement?.tagName ?? '');
      if (e.key === '/' && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === 'Escape' && document.activeElement === searchRef.current) {
        setQuery('');
        searchRef.current.blur();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Theme: explicit choice wins, otherwise follow the OS.
  useEffect(() => {
    if (theme) document.documentElement.dataset.theme = theme;
    else delete document.documentElement.dataset.theme;
  }, [theme]);
  const systemDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const isDark = theme ? theme === 'dark' : systemDark;

  const starredSet = useMemo(() => new Set(starred), [starred]);
  const toggleStar = useCallback(
    (id) => {
      const on = starredSet.has(id);
      notify(on ? 'Removed from bookmarks' : 'Bookmarked. Turn on 🔔 for reminders');
      setStarred((list) => (on ? list.filter((x) => x !== id) : [...list, id]));
    },
    [starredSet, setStarred, notify],
  );
  const togglePlatform = (key) =>
    setPlatforms((list) => (list.includes(key) ? list.filter((k) => k !== key) : [...list, key]));

  const active = useMemo(() => state.contests.filter((c) => c.end > now), [state.contests, now]);
  const isLong = (c) => c.end - c.start > LONG_CONTEST;

  const counts = useMemo(() => {
    const m = Object.fromEntries(PLATFORM_KEYS.map((k) => [k, 0]));
    for (const c of active) if (!hideLong || !isLong(c)) m[c.platform] = (m[c.platform] ?? 0) + 1;
    return m;
  }, [active, hideLong]);

  // Platform + long-contest + search filters. Bookmarked contests are never hidden by the long filter.
  const base = useMemo(() => {
    const q = query.trim().toLowerCase();
    return active.filter(
      (c) =>
        platforms.includes(c.platform) &&
        (!hideLong || !isLong(c) || starredSet.has(c.id)) &&
        (!q || c.name.toLowerCase().includes(q) || PLATFORMS[c.platform]?.name.toLowerCase().includes(q)),
    );
  }, [active, platforms, hideLong, query, starredSet]);

  const longHidden = hideLong
    ? active.filter((c) => platforms.includes(c.platform) && isLong(c) && !starredSet.has(c.id)).length
    : 0;

  const liveList = base.filter((c) => c.start <= now);
  const starredList = base.filter((c) => starredSet.has(c.id));
  let visible = tab === 'live' ? liveList : tab === 'starred' ? starredList : base;
  if (window_) visible = visible.filter((c) => c.start > now && c.start - now <= (window_ === 'day' ? DAY : 7 * DAY));
  const next = base.find((c) => c.start > now);
  const groups = groupByDay(visible, now);

  const dayItems =
    view === 'calendar'
      ? visible.filter((c) => startOfDay(Math.max(c.start, startOfDay(now))) === selectedDay)
      : [];

  const pickStat = (key) => {
    setView('list');
    if (key === 'live' || key === 'starred') {
      setTab(key);
      setWindow(null);
    } else {
      setTab('upcoming');
      setWindow((w) => (w === key ? null : key));
    }
    listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Browser notifications for bookmarked contests while the page is open.
  useEffect(() => {
    if (!reminders || typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    const timers = state.contests
      .filter((c) => starredSet.has(c.id) && c.start - REMIND_BEFORE > Date.now() && c.start - Date.now() < 2 ** 31 - 1)
      .map((c) =>
        setTimeout(() => {
          new Notification(`${c.name} starts in 10 minutes`, {
            body: `${PLATFORMS[c.platform]?.name} · click to open`,
            icon: './favicon.svg',
            tag: c.id,
          }).onclick = () => window.open(c.url, '_blank');
        }, c.start - REMIND_BEFORE - Date.now()),
      );
    return () => timers.forEach(clearTimeout);
  }, [reminders, starredSet, state.contests]);

  const toggleReminders = async () => {
    if (reminders) {
      setReminders(false);
      return notify('Reminders turned off');
    }
    if (typeof Notification === 'undefined') return notify('This browser does not support notifications');
    const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
    if (perm === 'granted') {
      setReminders(true);
      notify('Reminders on: 10 min before bookmarked contests');
    } else notify('Notifications are blocked in your browser settings');
  };

  const allOn = platforms.length === PLATFORM_KEYS.length;
  const loading = state.status === 'loading';

  const emptyState = (
    <div className="empty">
      <p className="empty-title">
        {tab === 'starred' ? 'No bookmarked contests yet' : tab === 'live' ? 'Nothing is running right now' : 'No contests match your filters'}
      </p>
      <p className="muted">
        {tab === 'starred'
          ? 'Tap the star on any contest to keep it here and get reminders.'
          : 'Try another platform, clear the search, or show long contests.'}
      </p>
    </div>
  );

  const card = (c) => (
    <ContestCard key={c.id} contest={c} now={now} starred={starredSet.has(c.id)} onToggleStar={toggleStar} onIcs={() => notify('Calendar file downloaded')} />
  );

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="./">
          <img src="./favicon.svg" alt="" width="36" height="36" />
          <div>
            <h1>IUT CP Scheduler</h1>
            <p>Every upcoming programming contest, in your time zone</p>
          </div>
        </a>
        <div className="topbar-actions">
          <button
            className={`icon-btn${reminders ? ' is-on' : ''}`}
            onClick={toggleReminders}
            aria-pressed={reminders}
            title={reminders ? 'Reminders on: notifies 10 min before bookmarked contests' : 'Enable reminders for bookmarked contests'}
          >
            <BellIcon fill={reminders ? 'currentColor' : 'none'} />
          </button>
          <button className="icon-btn" onClick={() => setTheme(isDark ? 'light' : 'dark')} title={`Switch to ${isDark ? 'light' : 'dark'} theme`} aria-label="Toggle theme">
            {isDark ? <SunIcon /> : <MoonIcon />}
          </button>
          <a className="icon-btn" href={REPO_URL} target="_blank" rel="noreferrer" title="Source on GitHub">
            <GithubIcon />
          </a>
        </div>
      </header>

      <main>
        {loading ? <div className="hero skeleton" aria-busy="true" /> : <NextUp contest={next} liveCount={liveList.length} now={now} />}

        {!loading && <StatsRow contests={base} now={now} starredCount={starredList.length} onPick={pickStat} />}

        <section className="toolbar" aria-label="Filters" ref={listRef}>
          <div className="toolbar-row">
            <label className="search">
              <SearchIcon />
              <input
                ref={searchRef}
                type="search"
                placeholder="Search contests or platforms"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search contests"
              />
              {query ? (
                <button className="search-clear" onClick={() => setQuery('')} aria-label="Clear search">
                  <XIcon width={14} height={14} />
                </button>
              ) : (
                <kbd className="kbd">/</kbd>
              )}
            </label>
            <div className="toolbar-controls">
              <div className="tabs" role="tablist">
                {TABS.map(([key, label]) => (
                  <button
                    key={key}
                    role="tab"
                    aria-selected={tab === key}
                    className={`tab${tab === key ? ' is-active' : ''}`}
                    onClick={() => {
                      setTab(key);
                      setWindow(null);
                    }}
                  >
                    {label}
                    {key === 'live' && liveList.length > 0 && <span className="tab-count tone-live">{liveList.length}</span>}
                    {key === 'starred' && starredList.length > 0 && <span className="tab-count">{starredList.length}</span>}
                  </button>
                ))}
              </div>
              <div className="segmented" role="group" aria-label="View">
                <button className={view === 'list' ? 'is-active' : ''} onClick={() => setView('list')} aria-pressed={view === 'list'} title="List view">
                  <ListIcon />
                </button>
                <button className={view === 'calendar' ? 'is-active' : ''} onClick={() => setView('calendar')} aria-pressed={view === 'calendar'} title="Calendar view">
                  <GridIcon />
                </button>
              </div>
            </div>
          </div>

          <div className="chips" role="group" aria-label="Platforms">
            <button className={`chip chip-all${allOn ? ' is-on' : ''}`} onClick={() => setPlatforms(allOn ? [] : PLATFORM_KEYS)}>
              {allOn ? 'All platforms' : 'Select all'}
            </button>
            {PLATFORM_KEYS.map((key) => {
              const on = platforms.includes(key);
              return (
                <button key={key} className={`chip${on ? ' is-on' : ''}`} style={{ '--pc': PLATFORMS[key].color }} onClick={() => togglePlatform(key)} aria-pressed={on}>
                  <span className="dot" />
                  {PLATFORMS[key].name}
                  <span className="chip-count">{counts[key] ?? 0}</span>
                </button>
              );
            })}
          </div>

          <div className="toolbar-row toolbar-foot">
            <label className="switch">
              <input type="checkbox" checked={!hideLong} onChange={(e) => setHideLong(!e.target.checked)} />
              <span className="switch-track" />
              Show long contests (over 24h){longHidden > 0 && <span className="muted"> · {longHidden} hidden</span>}
            </label>
            <button
              className="btn btn-ghost"
              disabled={!visible.length}
              onClick={() => {
                downloadIcs(visible, 'cp-contests.ics');
                notify(`Exported ${visible.length} contests`);
              }}
            >
              <DownloadIcon /> Export {visible.length} to calendar
            </button>
          </div>
        </section>

        {window_ && (
          <div className="filter-note">
            Showing contests starting in the {window_ === 'day' ? 'next 24 hours' : 'next 7 days'}
            <button className="link" onClick={() => setWindow(null)}>
              Show all
            </button>
          </div>
        )}

        {state.status === 'error' && (
          <div className="notice notice-error" role="alert">
            Couldn't load contests: {state.error}.{' '}
            <button className="link" onClick={refresh}>
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="list">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="card skeleton" />
            ))}
          </div>
        ) : view === 'calendar' ? (
          <div className="list">
            <CalendarView contests={visible} now={now} selected={selectedDay} onSelect={setSelectedDay} starredSet={starredSet} />
            <section className="group">
              <h2 className="group-title">
                {dayLabel(selectedDay, now)}
                <span>{dayItems.length}</span>
              </h2>
              {dayItems.length ? dayItems.map(card) : <div className="empty empty-sm muted">No contests on this day.</div>}
            </section>
          </div>
        ) : groups.length ? (
          <div className="list">
            {groups.map((g) => (
              <section key={g.key} className="group">
                <h2 className={`group-title${g.key === 'live' ? ' is-live' : ''}`}>
                  {g.label}
                  <span>{g.items.length}</span>
                </h2>
                {g.items.map(card)}
              </section>
            ))}
          </div>
        ) : (
          state.status !== 'error' && emptyState
        )}
      </main>

      <footer className="footer">
        <span>
          Times shown in <strong>{TIME_ZONE}</strong>
        </span>
        <span className="footer-update">
          {state.updatedAt ? `Data updated ${relative(state.updatedAt, now)}` : 'Live data'}
          <button className="icon-btn icon-btn-sm" onClick={refresh} disabled={state.status === 'refreshing' || loading} title="Refresh now">
            <RefreshIcon className={state.status === 'refreshing' ? 'spin' : ''} width={15} height={15} />
          </button>
        </span>
        <span>
          Made for IUT competitive programmers · <a href={REPO_URL}>GitHub</a>
        </span>
      </footer>

      <Toast message={toast} />
    </div>
  );
}

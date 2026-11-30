'use client';
import { useMemo, useState } from 'react';
import { LEAGUES, LEAGUE_SHORT, fixtureDays, matchesOn, upcomingFixtures, matchStatus, dateKey } from '../../lib/engine';
import MatchCard from './match-card';
import { useNow, Skeleton } from './shared';

export default function MatchesTab() {
  const now = useNow();
  const [day, setDay] = useState('');
  const [lg, setLg] = useState('All');
  const [q, setQ] = useState('');

  const todayKey = now ? dateKey(now) : '';
  const days = useMemo(() => (now ? fixtureDays(now) : []), [todayKey]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!now) return <Skeleton />;

  const liveList = upcomingFixtures(now).filter(m => matchStatus(m, now).state === 'LIVE');
  const active = day || (days.some(d => d.key === todayKey) ? todayKey : days[0]?.key || 'live');
  const base = active === 'live' ? liveList : matchesOn(active);
  const activeLabel = days.find(d => d.key === active)?.label;
  const needle = q.trim().toLowerCase();
  const order = { LIVE: 0, NS: 1, FT: 2 };
  const list = base
    .filter(m => lg === 'All' || m.lg === lg)
    .filter(m => !needle || [m.home, m.away, m.lg].some(s => s.toLowerCase().includes(needle)))
    .sort((a, b) => order[matchStatus(a, now).state] - order[matchStatus(b, now).state] || a.kickoff - b.kickoff);

  return (
    <section aria-label="Matches">
      <div className="chips scroll" role="group" aria-label="Day filter">
        {days.map(d => (
          <button key={d.key} className={'chip' + (active === d.key ? ' on' : '')} aria-pressed={active === d.key} onClick={() => setDay(d.key)}>
            {d.label} <span className="mu">({d.count})</span>
          </button>
        ))}
        <button className={'chip' + (active === 'live' ? ' on' : '')} aria-pressed={active === 'live'} onClick={() => setDay('live')}>
          <span className="dot" aria-hidden="true" />Live ({liveList.length})
        </button>
      </div>
      <label className="sr-only" htmlFor="mq">Search team or league</label>
      <input id="mq" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search team or league" className="search" />
      <div className="chips scroll" role="group" aria-label="League filter">
        {['All', ...LEAGUES].map(l => (
          <button key={l} className={'chip sm' + (lg === l ? ' on' : '')} aria-pressed={lg === l} onClick={() => setLg(l)}>{l === 'All' ? 'All Leagues' : LEAGUE_SHORT[l]}</button>
        ))}
      </div>
      <div className="legend"><span className="cf hi"><b>65%+</b></span> High <span className="cf md"><b>50-64%</b></span> Medium <span className="cf lo"><b>{'<50%'}</b></span> Low</div>
      <p className="mu count">{list.length} match{list.length === 1 ? '' : 'es'} · Kickoff times GMT+1</p>
      <div className="grid">
        {list.map(m => <MatchCard key={m.id} m={m} now={now} showDay={active === todayKey ? '' : activeLabel || ''} />)}
      </div>
      {!list.length && (
        <div className="card empty">
          <p>No matches found{needle ? ' for "' + q.trim() + '"' : ''}{lg !== 'All' ? ' in ' + lg : ''}{active === 'live' ? ' live right now' : activeLabel ? ' on ' + activeLabel : ''}.</p>
          <button className="btn big" onClick={() => { setQ(''); setLg('All'); setDay(''); }}>Show all matches</button>
        </div>
      )}
    </section>
  );
}

'use client';
import { useMemo, useState } from 'react';
import { LEAGUES, LEAGUE_SHORT, fixturesFor, matchStatus } from '../../lib/engine';
import MatchCard from './match-card';
import { useNow, Skeleton } from './shared';

const DAYS = [['today', 'Today'], ['tomorrow', 'Tomorrow'], ['live', 'Live']];

export default function MatchesTab() {
  const now = useNow();
  const [day, setDay] = useState('today');
  const [lg, setLg] = useState('All');
  const [q, setQ] = useState('');

  const todayKey = now ? new Date(now).toDateString() : '';
  const { today, tomorrow } = useMemo(() => (now ? { today: fixturesFor(0, now), tomorrow: fixturesFor(1, now) } : { today: [], tomorrow: [] }), [todayKey]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!now) return <Skeleton />;

  const liveCount = today.filter(m => matchStatus(m, now).state === 'LIVE').length;
  const base = day === 'tomorrow' ? tomorrow : day === 'live' ? today.filter(m => matchStatus(m, now).state === 'LIVE') : today;
  const needle = q.trim().toLowerCase();
  const order = { LIVE: 0, NS: 1, FT: 2 };
  const list = base
    .filter(m => lg === 'All' || m.lg === lg)
    .filter(m => !needle || [m.home, m.away, m.lg].some(s => s.toLowerCase().includes(needle)))
    .sort((a, b) => order[matchStatus(a, now).state] - order[matchStatus(b, now).state] || a.kickoff - b.kickoff);

  return (
    <section aria-label="Matches">
      <div className="chips" role="group" aria-label="Day filter">
        {DAYS.map(([k, l]) => (
          <button key={k} className={'chip' + (day === k ? ' on' : '')} aria-pressed={day === k} onClick={() => setDay(k)}>
            {k === 'live' && <span className="dot" aria-hidden="true" />}{l}{k === 'live' ? ' (' + liveCount + ')' : ''}
          </button>
        ))}
      </div>
      <label className="sr-only" htmlFor="mq">Search team or league</label>
      <input id="mq" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search team or league" className="search" />
      <div className="chips scroll" role="group" aria-label="League filter">
        {['All', ...LEAGUES].map(l => (
          <button key={l} className={'chip sm' + (lg === l ? ' on' : '')} aria-pressed={lg === l} onClick={() => setLg(l)}>{l === 'All' ? 'All Leagues' : LEAGUE_SHORT[l]}</button>
        ))}
      </div>
      <div className="legend"><span className="cf hi"><b>65%+</b></span> High <span className="cf md"><b>50-64%</b></span> Medium <span className="cf lo"><b>{'<50%'}</b></span> Low</div>
      <p className="mu count">{list.length} match{list.length === 1 ? '' : 'es'}</p>
      <div className="grid">
        {list.map(m => <MatchCard key={m.id} m={m} now={now} showDay={day === 'tomorrow' ? 'Tomorrow' : ''} />)}
      </div>
      {!list.length && (
        <div className="card empty">
          <p>No matches found{needle ? ' for "' + q.trim() + '"' : ''}{lg !== 'All' ? ' in ' + lg : ''}.</p>
          <button className="btn big" onClick={() => { setQ(''); setLg('All'); setDay('today'); }}>Show all matches</button>
        </div>
      )}
    </section>
  );
}

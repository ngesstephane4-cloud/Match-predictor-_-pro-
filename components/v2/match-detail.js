'use client';
import Link from 'next/link';
import { findMatch, matchStatus, fmtTime, confLevel, CONF_LABEL, dateKey } from '../../lib/engine';
import { useNow, Skeleton, ConfBar, StatusTag } from './shared';

function Section({ title, children }) {
  return <section className="card"><h2 className="h2">{title}</h2>{children}</section>;
}

function PredRow({ name, mk }) {
  const lv = confLevel(mk.conf);
  return (
    <div className="pr">
      <div className="row"><span>{name}: <b>{mk.label}</b></span><span className={'cf ' + lv}><span className="cf-l">{CONF_LABEL[lv]}</span><b>{mk.conf}%</b></span></div>
      <ConfBar conf={mk.conf} />
    </div>
  );
}

function StatBar({ label, h, a }) {
  const t = h + a || 1;
  return (
    <div className="sb">
      <div className="row"><b>{h}</b><small>{label}</small><b>{a}</b></div>
      <div className="sb-t" aria-label={`${label}: home ${h}, away ${a}`}>
        <div className="sb-h" style={{ width: (h / t) * 100 + '%' }} />
        <div className="sb-a" style={{ width: (a / t) * 100 + '%' }} />
      </div>
    </div>
  );
}

function Form({ team, f }) {
  return (
    <div className="fm">
      <div className="row"><b>{team}</b><span className="fm-c">{f.games.map((g, i) => <span key={i} className={'res ' + g.res}>{g.res}</span>)}</span></div>
      <ul className="fm-l">
        {f.games.map((g, i) => (
          <li key={i} className="row"><small>{g.home ? 'vs' : '@'} {g.opp}</small><span className={'res-t ' + g.res}>{g.gf}-{g.ga}</span></li>
        ))}
      </ul>
      <small>Avg scored {f.gfAvg} · Avg conceded {f.gaAvg} · {f.pts}/15 pts</small>
    </div>
  );
}

export default function MatchDetail({ id }) {
  const now = useNow();
  if (!now) return <div className="app"><Skeleton rows={5} /></div>;
  const m = findMatch(id);
  if (!m) {
    return (
      <main className="app">
        <div className="card empty"><p>This match could not be found.</p><Link className="btn big" href="/?tab=matches">Back to matches</Link></div>
      </main>
    );
  }
  const st = matchStatus(m, now), P = m.pred, s = P.stats;
  const isToday = m.key === dateKey(new Date(now));
  const hit = st.state === 'FT' ? (st.score[0] > st.score[1] ? '1' : st.score[0] < st.score[1] ? '2' : 'X') === P.picks.oneX2.key : null;

  return (
    <main className="app">
      <Link href="/?tab=matches" className="back">{'< Back to matches'}</Link>
      <header className="card hero">
        <div className="row"><small>{m.lg}</small><small>{isToday ? 'Today' : 'Tomorrow'} · {fmtTime(m.kickoff)}</small></div>
        <div className="sc">
          <div className="sc-t">{m.home}</div>
          <div className="sc-m">
            {st.score ? <span className="sc-n">{st.score[0]} - {st.score[1]}</span> : <span className="sc-n vs">vs</span>}
            <StatusTag st={st} />
          </div>
          <div className="sc-t">{m.away}</div>
        </div>
        <div className="ps">Predicted score <b>{P.score[0]} - {P.score[1]}</b>{hit !== null && <span className={'pill ' + (hit ? 'G' : 'R')}>{hit ? 'Prediction hit' : 'Prediction missed'}</span>}</div>
      </header>

      <Section title="Predictions">
        <PredRow name="1X2" mk={P.picks.oneX2} />
        <PredRow name="Goals" mk={P.picks.ou} />
        <PredRow name="BTTS" mk={P.picks.btts} />
        <div className="probs">
          <span>1 <b>{Math.round(P.probs.h * 100)}%</b></span>
          <span>X <b>{Math.round(P.probs.d * 100)}%</b></span>
          <span>2 <b>{Math.round(P.probs.a * 100)}%</b></span>
          <span>xG <b>{P.lambda[0]} - {P.lambda[1]}</b></span>
        </div>
      </Section>

      <Section title="3 Best Bets">
        <ol className="bb">
          {P.bestBets.map((b, i) => (
            <li key={b.key} className={'bb-i ' + confLevel(b.conf)}>
              <span className="bb-n">{i + 1}</span>
              <div className="bb-x"><b>{b.label}</b><small>{b.group} · {b.conf}% confidence{b.edge > 0 ? ' · +' + b.edge.toFixed(1) + '% edge' : ''}</small></div>
              <span className="odds">{b.odds.toFixed(2)}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Why this prediction">
        <ul className="why">{P.reasons.map(r => <li key={r.k}><b>{r.k}</b><span>{r.t}</span></li>)}</ul>
      </Section>

      <Section title="Team stats">
        <div className="row leg-k"><span className="kh">{m.home}</span><span className="ka">{m.away}</span></div>
        <StatBar label="Attack" h={s.home.attack} a={s.away.attack} />
        <StatBar label="Defense" h={s.home.defense} a={s.away.defense} />
        <StatBar label="Possession %" h={s.home.possession} a={s.away.possession} />
        <StatBar label="Home / Away strength" h={P.homeStrength} a={P.awayStrength} />
      </Section>

      <Section title="Team form - last 5">
        <div className="two">
          <Form team={m.home} f={P.formH} />
          <Form team={m.away} f={P.formA} />
        </div>
      </Section>

      <Section title="Head-to-head">
        <div className="probs"><span>{m.home} <b>{P.h2h.hw}</b></span><span>Draws <b>{P.h2h.d}</b></span><span>{m.away} <b>{P.h2h.aw}</b></span></div>
        <ul className="fm-l">
          {P.h2h.list.map((g, i) => <li key={i} className="row"><small>{g.year}</small><span>{g.home} <b>{g.hg}-{g.ag}</b> {g.away}</span></li>)}
        </ul>
      </Section>
      <p className="mu disc">Demo data generated offline. For entertainment only.</p>
    </main>
  );
}

'use client';
import Link from 'next/link';
import { useMemo } from 'react';
import { fixturesFor, matchStatus, valueBets, dateKey } from '../../lib/engine';
import { useNow, Skeleton, ConfBadge, StatusTag } from './shared';

export default function ValueBetsTab() {
  const now = useNow();
  const key = now ? new Date(now).toDateString() : '';
  const all = useMemo(() => (now ? [...fixturesFor(0, now), ...fixturesFor(1, now)] : []), [key]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!now) return <Skeleton />;
  const bets = valueBets(all, now);
  const today = dateKey(new Date(now));

  return (
    <section aria-label="Top Value Bets">
      <div className="card intro">
        <b>Top Value Bets</b>
        <small>Only picks with high model confidence and odds above our fair price. Edge = how much the odds beat our probability.</small>
      </div>
      <div className="grid">
        {bets.map(({ m, x }) => (
          <Link key={m.id + x.key} href={'/match/' + m.id} className="card vb" aria-label={`${x.label} in ${m.home} vs ${m.away}`}>
            <div className="row"><StatusTag st={matchStatus(m, now)} /><small>{m.lg}{m.key !== today ? ' · Tomorrow' : ''}</small></div>
            <div className="vb-m">{m.home} v {m.away}</div>
            <div className="row vb-b">
              <span className="vb-pick">{x.label}</span>
              <span className="odds">@ {x.odds.toFixed(2)}</span>
            </div>
            <div className="row">
              <ConfBadge label="Confidence" conf={x.conf} />
              <span className="edge">+{x.edge.toFixed(1)}% edge</span>
            </div>
          </Link>
        ))}
      </div>
      <p className="mu disc">Demo predictions for entertainment. Never bet more than you can afford to lose.</p>
    </section>
  );
}

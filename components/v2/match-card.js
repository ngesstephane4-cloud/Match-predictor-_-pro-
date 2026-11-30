'use client';
import Link from 'next/link';
import { matchStatus, pickShort, fmtTime } from '../../lib/engine';
import { ConfBadge, StatusTag } from './shared';

export default function MatchCard({ m, now, showDay }) {
  const st = matchStatus(m, now), p = m.pred.picks, sc = st.score;
  const winner = p.oneX2.key === '1' ? m.home : p.oneX2.key === '2' ? m.away : 'Draw';
  return (
    <Link href={'/match/' + m.id} className="card mc" aria-label={`${m.home} vs ${m.away}, ${m.lg}. Open match details`}>
      <div className="row mc-top">
        <StatusTag st={st} />
        <small>{m.lg}{showDay ? ' · ' + showDay : ''}{st.state !== 'NS' ? ' · ' + fmtTime(m.kickoff) : ''}</small>
      </div>
      <div className="mc-teams">
        <div className="mc-t"><span className={p.oneX2.key === '1' ? 'fav' : ''}>{m.home}</span>{sc && <b>{sc[0]}</b>}</div>
        <div className="mc-t"><span className={p.oneX2.key === '2' ? 'fav' : ''}>{m.away}</span>{sc && <b>{sc[1]}</b>}</div>
      </div>
      <div className="mc-preds">
        <ConfBadge label={'1X2 ' + pickShort(p.oneX2)} conf={p.oneX2.conf} title={'Pick: ' + winner} />
        <ConfBadge label={pickShort(p.ou)} conf={p.ou.conf} />
        <ConfBadge label={pickShort(p.btts)} conf={p.btts.conf} />
      </div>
    </Link>
  );
}

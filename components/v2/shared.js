'use client';
import { useEffect, useState } from 'react';
import { confLevel, CONF_LABEL } from '../../lib/engine';

export function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

export function ConfBadge({ label, conf, title }) {
  const lv = confLevel(conf);
  return (
    <span className={'cf ' + lv} title={title || CONF_LABEL[lv] + ' confidence'}>
      {label && <span className="cf-l">{label}</span>}
      <b>{conf}%</b>
    </span>
  );
}

export function ConfBar({ conf }) {
  const lv = confLevel(conf);
  return (
    <div className="cbar" role="progressbar" aria-valuenow={conf} aria-valuemin={0} aria-valuemax={100} aria-label={CONF_LABEL[lv] + ' confidence ' + conf + '%'}>
      <div className={'cbar-f ' + lv} style={{ width: conf + '%' }} />
    </div>
  );
}

export function StatusTag({ st }) {
  if (st.state === 'LIVE') return <span className="live"><span className="dot" aria-hidden="true" />LIVE {st.label}</span>;
  if (st.state === 'FT') return <span className="ft">FT</span>;
  return <span className="ko">{st.label}</span>;
}

export function Skeleton({ rows = 4 }) {
  return <div aria-busy="true" aria-label="Loading">{Array.from({ length: rows }, (_, i) => <div key={i} className="card sk" />)}</div>;
}

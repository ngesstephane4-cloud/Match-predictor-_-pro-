import MatchDetail from '../../../components/v2/match-detail';
import { findMatch } from '../../../lib/engine';

export function generateMetadata({ params }) {
  const m = findMatch(params.id);
  return { title: m ? `${m.home} vs ${m.away} - Prediction | MATCH PREDICTOR PRO` : 'Match | MATCH PREDICTOR PRO' };
}

export default function Page({ params }) {
  return <MatchDetail id={params.id} />;
}

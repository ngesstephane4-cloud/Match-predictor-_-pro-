export const LEAGUES = ['Premier League', 'La Liga', 'Serie A', 'Bundesliga', 'Ligue 1', 'Champions League'];
export const LEAGUE_SHORT = { 'Premier League': 'EPL', 'La Liga': 'LaLiga', 'Serie A': 'Serie A', Bundesliga: 'Bundesliga', 'Ligue 1': 'Ligue 1', 'Champions League': 'UCL' };

const TEAMS = {
  'Premier League': [['Man City', 94], ['Liverpool', 93], ['Arsenal', 92], ['Chelsea', 84], ['Newcastle', 82], ['Aston Villa', 80], ['Tottenham', 79], ['Man United', 76], ['Brighton', 74], ['Fulham', 66], ['Brentford', 64], ['Everton', 58]],
  'La Liga': [['Real Madrid', 95], ['Barcelona', 93], ['Atletico', 86], ['Athletic Club', 79], ['Villarreal', 77], ['Real Sociedad', 75], ['Real Betis', 74], ['Girona', 70], ['Sevilla', 68], ['Valencia', 65], ['Osasuna', 63], ['Getafe', 58]],
  'Serie A': [['Inter', 91], ['Napoli', 87], ['Juventus', 85], ['AC Milan', 83], ['Atalanta', 84], ['Roma', 78], ['Lazio', 77], ['Fiorentina', 74], ['Bologna', 73], ['Torino', 66], ['Udinese', 61], ['Genoa', 60]],
  Bundesliga: [['Bayern', 94], ['Leverkusen', 88], ['Dortmund', 84], ['RB Leipzig', 82], ['Stuttgart', 78], ['Frankfurt', 77], ['Freiburg', 71], ['Wolfsburg', 68], ['Hoffenheim', 66], ['Mainz', 65], ['Union Berlin', 62], ['Augsburg', 60]],
  'Ligue 1': [['PSG', 93], ['Monaco', 81], ['Marseille', 80], ['Lille', 78], ['Lyon', 77], ['Nice', 74], ['Lens', 73], ['Rennes', 70], ['Strasbourg', 67], ['Toulouse', 64], ['Nantes', 60], ['Reims', 58]],
};
const CL_EXTRA = { Porto: 78, Benfica: 79, Celtic: 70, PSV: 76 };
const CL_POOL = ['Real Madrid', 'Man City', 'Bayern', 'PSG', 'Inter', 'Arsenal', 'Liverpool', 'Barcelona', 'Leverkusen', 'Atletico', 'Dortmund', 'Napoli', 'Porto', 'Benfica', 'Celtic', 'PSV'];
const SLOTS = [[13, 30], [15, 0], [16, 0], [17, 30], [18, 45], [20, 0], [21, 0]];

const RATING = {};
const HOME_LEAGUE = {};
Object.entries(TEAMS).forEach(([lg, list]) => list.forEach(([n, s]) => { RATING[n] = s; HOME_LEAGUE[n] = lg; }));
Object.entries(CL_EXTRA).forEach(([n, s]) => { RATING[n] = s; HOME_LEAGUE[n] = 'Champions League'; });

function rng(a) { return () => { a |= 0; a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function poissonSample(l, r) { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= r(); } while (p > L); return k - 1; }
function pmf(l, k) { let f = 1; for (let i = 2; i <= k; i++) f *= i; return Math.exp(-l) * Math.pow(l, k) / f; }
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const r2 = n => Math.round(n * 100) / 100;

const att = s => 0.5 + clamp((s - 55) / 40, 0, 1.05) * 2.0;
const conc = s => 2.1 - clamp((s - 55) / 40, 0, 1.05) * 1.5;

export function dateKey(d) { return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); }
function keyToDate(key) { return new Date(+key.slice(0, 4), +key.slice(4, 6) - 1, +key.slice(6, 8)); }

function opponentsFor(team) {
  const lg = HOME_LEAGUE[team];
  return lg === 'Champions League' ? CL_POOL.filter(t => t !== team) : TEAMS[lg].map(t => t[0]).filter(t => t !== team);
}

function lastFive(team, key) {
  const r = rng(hash(team + ':form:' + key)), opps = shuffle(opponentsFor(team), r).slice(0, 5), s = RATING[team];
  const games = opps.map((opp, i) => {
    const home = i % 2 === 0, so = RATING[opp] || 70;
    const gf = poissonSample(att(s) * conc(so) / 1.35 * (home ? 1.1 : 0.92), r);
    const ga = poissonSample(att(so) * conc(s) / 1.35 * (home ? 0.92 : 1.1), r);
    return { opp, home, gf, ga, res: gf > ga ? 'W' : gf === ga ? 'D' : 'L' };
  });
  const pts = games.reduce((a, g) => a + (g.res === 'W' ? 3 : g.res === 'D' ? 1 : 0), 0);
  const ppg = list => list.length ? list.reduce((a, g) => a + (g.res === 'W' ? 3 : g.res === 'D' ? 1 : 0), 0) / list.length : 1.5;
  return {
    games, pts,
    gfAvg: r2(games.reduce((a, g) => a + g.gf, 0) / 5),
    gaAvg: r2(games.reduce((a, g) => a + g.ga, 0) / 5),
    homePpg: ppg(games.filter(g => g.home)),
    awayPpg: ppg(games.filter(g => !g.home)),
  };
}

function headToHead(home, away) {
  const [a, b] = [home, away].sort(), r = rng(hash(a + '|' + b + ':h2h'));
  const sa = RATING[a], sb = RATING[b], years = [2026, 2026, 2025, 2025, 2024];
  const list = years.map((y, i) => {
    const aHome = i % 2 === 0, hs = aHome ? sa : sb, as = aHome ? sb : sa;
    const hg = poissonSample(att(hs) * conc(as) / 1.35 * 1.1, r), ag = poissonSample(att(as) * conc(hs) / 1.35 * 0.92, r);
    return { year: y, home: aHome ? a : b, away: aHome ? b : a, hg, ag };
  });
  let hw = 0, d = 0, aw = 0;
  list.forEach(g => {
    if (g.hg === g.ag) d++;
    else if ((g.hg > g.ag ? g.home : g.away) === home) hw++;
    else aw++;
  });
  return { list, hw, d, aw };
}

function buildMarkets(home, away, p, seed) {
  const r = rng(seed);
  const raw = [
    ['1', home + ' to win', '1X2', p.h], ['X', 'Draw', '1X2', p.d], ['2', away + ' to win', '1X2', p.a],
    ['1X', home + ' or Draw', 'Double Chance', p.h + p.d], ['X2', away + ' or Draw', 'Double Chance', p.a + p.d], ['12', 'No Draw', 'Double Chance', p.h + p.a],
    ['O1.5', 'Over 1.5 Goals', 'Goals', p.o15], ['O2.5', 'Over 2.5 Goals', 'Goals', p.o25], ['U2.5', 'Under 2.5 Goals', 'Goals', 1 - p.o25],
    ['O3.5', 'Over 3.5 Goals', 'Goals', p.o35], ['U3.5', 'Under 3.5 Goals', 'Goals', 1 - p.o35],
    ['BTTS-Y', 'Both Teams To Score', 'BTTS', p.btts], ['BTTS-N', 'BTTS - No', 'BTTS', 1 - p.btts],
  ];
  return raw.map(([key, label, group, prob]) => {
    const noise = -0.06 + r() * 0.2;
    const odds = Math.max(1.03, r2(1 / (prob * 1.06) * (1 + noise)));
    return { key, label, group, p: prob, conf: Math.round(prob * 100), odds, edge: r2((prob * odds - 1) * 100) };
  });
}

function predict(home, away, key) {
  const sh = RATING[home], sa = RATING[away];
  const fh = lastFive(home, key), fa = lastFive(away, key), h2h = headToHead(home, away);
  const formF = f => 0.9 + f.pts / 15 * 0.2;
  const h2hF = 1 + (h2h.hw - h2h.aw) * 0.02;
  const lh = att(sh) * conc(sa) / 1.35 * 1.12 * formF(fh) * h2hF;
  const la = att(sa) * conc(sh) / 1.35 * 0.9 * formF(fa) / h2hF;
  let h = 0, d = 0, a = 0, o15 = 0, o25 = 0, o35 = 0, btts = 0, tot = 0, best = { s: [1, 0], p: 0 };
  for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
    const p = pmf(lh, i) * pmf(la, j); tot += p;
    if (i > j) h += p; else if (i === j) d += p; else a += p;
    if (i + j > 1) o15 += p; if (i + j > 2) o25 += p; if (i + j > 3) o35 += p;
    if (i > 0 && j > 0) btts += p;
    if (p > best.p) best = { s: [i, j], p };
  }
  const P = { h: h / tot, d: d / tot, a: a / tot, o15: o15 / tot, o25: o25 / tot, o35: o35 / tot, btts: btts / tot };
  const markets = buildMarkets(home, away, P, hash(home + away + key + ':odds'));
  const m = k => markets.find(x => x.key === k);
  const top1x2 = [m('1'), m('X'), m('2')].sort((x, y) => y.p - x.p)[0];
  const ou = P.o25 >= 0.5 ? m('O2.5') : m('U2.5');
  const bt = P.btts >= 0.5 ? m('BTTS-Y') : m('BTTS-N');

  const homeStrength = clamp(Math.round(sh + 5 + (fh.homePpg - 1.5) * 6), 20, 99);
  const awayStrength = clamp(Math.round(sa - 6 + (fa.awayPpg - 1.5) * 6), 15, 97);
  const form = f => f.games.map(g => g.res).join('-');
  const reasons = [
    { k: 'Form (last 5)', t: `${home} ${form(fh)} (${fh.pts} pts) vs ${away} ${form(fa)} (${fa.pts} pts)` },
    { k: 'Head-to-head', t: `Last 5 meetings: ${home} ${h2h.hw} wins, ${h2h.d} draws, ${away} ${h2h.aw} wins` },
    { k: 'Goals', t: `${home} scores ${fh.gfAvg}/g, concedes ${fh.gaAvg}/g. ${away} scores ${fa.gfAvg}/g, concedes ${fa.gaAvg}/g` },
    { k: 'Home / Away', t: `${home} home strength ${homeStrength}/100 vs ${away} away strength ${awayStrength}/100` },
  ];

  const stat = (s, f) => ({
    attack: clamp(Math.round(s * 0.7 + Math.min(f.gfAvg, 3) / 3 * 30), 5, 99),
    defense: clamp(Math.round(s * 0.7 + (1 - Math.min(f.gaAvg, 3) / 3) * 30), 5, 99),
  });
  const possH = clamp(Math.round(50 + (sh - sa) * 0.4 + 3), 30, 72);
  const stats = { home: { ...stat(sh, fh), possession: possH }, away: { ...stat(sa, fa), possession: 100 - possH } };

  const picked = [];
  markets.filter(x => x.p >= 0.55 && x.odds >= 1.2).sort((x, y) => (y.p * 0.7 + y.edge / 100 * 1.5) - (x.p * 0.7 + x.edge / 100 * 1.5)).forEach(x => {
    if (picked.length < 3 && !picked.some(p => p.group === x.group && x.group !== 'Goals')) picked.push(x);
  });
  markets.slice().sort((x, y) => y.p - x.p).forEach(x => { if (picked.length < 3 && !picked.includes(x)) picked.push(x); });

  return {
    lambda: [r2(lh), r2(la)], probs: P, markets, score: best.s,
    picks: { oneX2: top1x2, ou, btts: bt },
    formH: fh, formA: fa, h2h, reasons, stats, bestBets: picked,
    homeStrength, awayStrength,
  };
}

function goalsTimeline(lambda, seed) {
  const r = rng(seed);
  const mk = l => Array.from({ length: poissonSample(l, r) }, () => 1 + Math.floor(r() * 90)).sort((a, b) => a - b);
  return { h: mk(lambda[0]), a: mk(lambda[1]) };
}

const CACHE = new Map();
export function buildDay(key) {
  if (CACHE.has(key)) return CACHE.get(key);
  const r = rng(hash('fx:' + key)), date = keyToDate(key), used = new Set(), out = [];
  const add = (lg, home, away) => {
    const [hh, mm] = SLOTS[Math.floor(r() * SLOTS.length)];
    const id = key + '-' + out.length, pred = predict(home, away, key);
    out.push({ id, key, idx: out.length, lg, home, away, hh, mm, kickoff: new Date(date.getFullYear(), date.getMonth(), date.getDate(), hh, mm).getTime(), pred, goals: goalsTimeline(pred.lambda, hash(id + ':goals')) });
  };
  const cl = shuffle(CL_POOL.slice(), r);
  for (let i = 0; i < 2; i++) { add('Champions League', cl[2 * i], cl[2 * i + 1]); used.add(cl[2 * i]); used.add(cl[2 * i + 1]); }
  Object.keys(TEAMS).forEach(lg => {
    const pool = shuffle(TEAMS[lg].map(t => t[0]).filter(t => !used.has(t)), r);
    for (let i = 0; i < 3; i++) add(lg, pool[2 * i], pool[2 * i + 1]);
  });
  const liveIdx = new Set(shuffle(out.map((_, i) => i), r).slice(0, 3));
  out.forEach(m => { m.forcedLive = liveIdx.has(m.idx); });
  CACHE.set(key, out);
  return out;
}

export function fixturesFor(offset, now) {
  const d = new Date(now); d.setDate(d.getDate() + offset);
  return buildDay(dateKey(d));
}

export function findMatch(id) {
  const m = /^(\d{8})-(\d{1,2})$/.exec(String(id || ''));
  if (!m) return null;
  return buildDay(m[1])[+m[2]] || null;
}

export function matchStatus(m, now) {
  const today = dateKey(new Date(now));
  if (m.key === today && m.forcedLive) {
    const minute = ((Math.floor(now / 60000) + m.idx * 29) % 92) + 1;
    return live(m, minute);
  }
  const elapsed = Math.floor((now - m.kickoff) / 60000);
  if (elapsed < 0) return { state: 'NS', label: fmtTime(m.kickoff) };
  if (elapsed <= 105) return live(m, clamp(elapsed > 45 ? elapsed - 15 : elapsed, 1, 91));
  return { state: 'FT', label: 'FT', score: [m.goals.h.length, m.goals.a.length] };
}
function live(m, minute) {
  return { state: 'LIVE', minute, label: minute > 90 ? "90+'" : minute + "'", score: [m.goals.h.filter(x => x <= minute).length, m.goals.a.filter(x => x <= minute).length] };
}

export function fmtTime(ts) { const d = new Date(ts); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }

export function confLevel(c) { return c >= 65 ? 'hi' : c >= 50 ? 'md' : 'lo'; }
export const CONF_LABEL = { hi: 'High', md: 'Medium', lo: 'Low' };

export function pickShort(mk) {
  return { '1': '1', X: 'X', '2': '2', 'O2.5': 'Over 2.5', 'U2.5': 'Under 2.5', 'BTTS-Y': 'BTTS Yes', 'BTTS-N': 'BTTS No' }[mk.key] || mk.label;
}

export function valueBets(matches, now) {
  const pool = [];
  matches.forEach(m => {
    if (matchStatus(m, now).state === 'FT') return;
    m.pred.markets.forEach(x => pool.push({ m, x }));
  });
  let list = pool.filter(({ x }) => x.p >= 0.6 && x.odds >= 1.5 && x.edge >= 3);
  if (list.length < 4) list = pool.filter(({ x }) => x.p >= 0.55 && x.odds >= 1.3 && x.edge >= 1.5);
  if (list.length < 4) list = pool.filter(({ x }) => x.p >= 0.5).sort((a, b) => b.x.edge - a.x.edge).slice(0, 6);
  const seen = new Set();
  return list.sort((a, b) => b.x.edge * b.x.p - a.x.edge * a.x.p).filter(({ m }) => (seen.has(m.id) ? false : (seen.add(m.id), true)));
}

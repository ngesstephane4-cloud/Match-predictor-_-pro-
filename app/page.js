'use client';
import {useState,useEffect} from 'react';
import MatchesTab from '../components/v2/matches-tab';
import ValueBetsTab from '../components/v2/value-bets-tab';
const TAB_ORDER=[9,10,0,1,2,3,4,5,6,7,8];
const cfc=c=>c>=65?'hi':c>=50?'md':'lo';
const B=['Form','H2H','Stats','Injury','News','Motivation','Weather','Shadow','Fatigue','Risk'];
const C=['FRM','H2H','STA','INJ','NWS','MOT','WTH','SHD','FAT','RSK'];
const T=[{n:1,t:'BANKER',k:2,lo:3,hi:3.2,s:20,c:8},{n:2,t:'BALANCED',k:3,lo:3.2,hi:3.5,s:20,c:8},{n:3,t:'BALANCED',k:2,lo:3.5,hi:3.7,s:15,c:8},{n:4,t:'VALUE',k:3,lo:3.7,hi:3.9,s:15,c:9},{n:5,t:'VALUE',k:2,lo:3.9,hi:4,s:10,c:9}];
const BETS={'Over 1.5':[1.2,1.4],'Over 2.5':[1.65,1.95],'BTTS':[1.6,1.9],'BTTS + Over 2.5':[1.95,2.3],'1X':[1.15,1.4],'12':[1.2,1.4],'Home Win':[1.5,2.1],'Over 1.5 + 1X':[1.35,1.6]};
const WX={Clear:'☀️ Perfect',Rain:'🌧️ Rain',Snow:'❄️ Snow',Heat:'🔥 Heat',Wind:'💨 Wind',Fog:'🌫️ Fog'};
const WI={Clear:'0 impact',Rain:'-25% goals. Over 2.5 killed, Under 2.5 + Double Chance boosted',Snow:'+20% mistakes. BTTS + Over 2.5 boosted, Clean Sheet killed',Heat:'-20% goals after 60 min. Over 3.5 killed',Wind:'-15% passing. Corners + BTTS boosted, Over 3.5 killed',Fog:'WARNING: postponement risk'};
const PITCH={Clear:'Good',Rain:'Wet',Snow:'Frozen',Heat:'Dry',Wind:'Good',Fog:'Damp'};
const MOT={'MUST WIN':'100/100 +25% BOOST','MUST NOT LOSE':'80/100','NORMAL':'50/100','NOTHING':'10/100 -20% DANGER','DERBY':'95/100 form ignored'};
const BASE=[['Man City','Leeds','Premier League','Manchester','Haaland','Calvert-Lewin'],['Brentford','Arsenal','Premier League','London','Thiago','Saka'],['Chelsea','Liverpool','Premier League','London','Palmer','Salah'],['Newcastle','Man United','Premier League','Newcastle','Gordon','Fernandes'],['Barcelona','Atletico Madrid','La Liga','Barcelona','Yamal','Alvarez'],['Athletic Club','Real Madrid','La Liga','Bilbao','Williams','Mbappe'],['Leverkusen','Gladbach','Bundesliga','Leverkusen','Schick','Honorat'],['AC Milan','Parma','Serie A','Milan','Leao','Pellegrino'],['Napoli','Lecce','Serie A','Naples','McTominay','Banda'],['Marseille','Nice','Ligue 1','Marseille','Greenwood','Moffi'],['Dortmund','Inter','Champions League','Dortmund','Guirassy','Lautaro'],['Bayern','Slavia Prague','Champions League','Munich','Kane','Chory']];
const DC=['Day 1 Monday: Paper only. Any warning signs?','Day 2: Check 1 injury on Google','Day 3: Must-Win + Weather correct?','Day 4: Did you panic?','Day 5: Did you listen to the Trap?','Day 6: Check lineups at 12:00','Day 7: Sunday 23:00 auto-decision'];
const TABS=["Today's 5 Tickets",'Injury Room','Weather Room','Shadow Room','Test Tracker','AI Brain - Lessons','My Rules','History','Bankroll','Matches','Top Value Bets'];
const INIT={seed:1,day:1,full:false,fixed:false,done7:false,bank:1000,inj:{Haaland:'DOUBTFUL',Pellegrino:'OUT',Chory:'OUT'},trust:Object.fromEntries(B.map(b=>[b,100])),tk:null,hist:[],dd:{},lessons:[],rules:[],pause:{},block:{},alerts:[]};
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const m$=n=>(n<0?'-':'')+'$'+Math.abs(n).toFixed(2);
const iv=(S,k)=>S.inj[k]==='SUSPENDED'?'OUT':S.inj[k]||'OK';
const ph=S=>S.full?'FULL':S.day<=3?'PAPER':'REAL';
const bc=S=>S.bank<=800?50:S.bank>=1200?100:80;
const cap=(S,i)=>{const p=ph(S);return p==='PAPER'?0:p==='FULL'?Math.round(T[i].s*bc(S)/80):S.day===4?2:S.day===5?5:[10,10,10,5,5][i]};
const stk=(S,t)=>ph(S)==='PAPER'?10:(t.real??cap(S,t.n-1));
const lockAt=S=>{const r=S.tk.t.map(t=>t.res);return r.findIndex((x,k)=>k>0&&x==='loss'&&r[k-1]==='loss')};
const isLocked=(S,i)=>{const a=lockAt(S);return a>=0&&i>a&&!S.tk.t[i].res};
const wt=(S,k)=>S.trust[B[k]]<40?0:S.trust[B[k]]<60?.5:1;
const grp=(h,f)=>{const o={};h.forEach(e=>f(e).forEach(k=>{const x=o[k]=o[k]||{w:0,n:0,l:[]};x.n++;x.l.push(e.res);if(e.res==='win')x.w++}));return o};
function mk(seed){const r=rng(seed*977+13),q=()=>r()<.15?2:3+Math.floor(r()*3),L=['MUST WIN','MUST NOT LOSE','NORMAL','NORMAL','NORMAL','NOTHING'];
return BASE.map((b,i)=>{const c=r()<.65?'Clear':pick(r,['Rain','Snow','Heat','Wind','Fog']);
const temp={Clear:18+Math.floor(r()*5),Rain:9+Math.floor(r()*6),Snow:-3+Math.floor(r()*3),Heat:35+Math.floor(r()*4),Wind:10+Math.floor(r()*8),Fog:6+Math.floor(r()*4)}[c];
const wind=c==='Wind'?40+Math.floor(r()*15):5+Math.floor(r()*20),dby=r()<.12,hm=dby?'DERBY':pick(r,L),am=dby?'DERBY':pick(r,L);
const pub=45+Math.floor(r()*50),drop=Math.floor(r()*25),trap=pub>85&&drop>=15,travel=r()<.2?3000+Math.floor(r()*1500):Math.floor(r()*1500),rest=2+Math.floor(r()*7);
const mgr=pick(r,['Safe','Safe','Safe','Under Pressure','Sacked If Loses']);
const sh=Math.max(0,100-(trap?70:0)-(travel>3000&&rest<3?25:0)-(mgr==='Sacked If Loses'?10:0)-Math.floor(r()*12));
return{id:i,home:b[0],away:b[1],lg:b[2],city:b[3],hk:b[4],ak:b[5],c,temp,wind,pitch:PITCH[c],hm,am,form:q(),h2h:q(),stat:q(),news:r()<.1,pub,drop,trap,travel,rest,mgr,ref:pick(r,['M. Oliver','A. Taylor','D. Orsato','F. Letexier','S. Marciniak']),cards:+(3+r()*3).toFixed(1),pens:+(r()*.6).toFixed(2),rh:40+Math.floor(r()*25),sh}})}
function mkLegs(S,ms){const out=[];ms.forEach(m=>{const hs=iv(S,m.hk),as=iv(S,m.ak);Object.keys(BETS).forEach((base,bi)=>{const r=rng(S.seed*131+m.id*17+bi),[lo,hi]=BETS[base];let odds=+(lo+r()*(hi-lo)).toFixed(2),bet=base,sw=false;
if(m.c==='Rain'&&/Over 2.5/.test(base)){bet='Under 2.5';odds=+(1.6+r()*.3).toFixed(2);sw=true}
const home=/Home|1X/.test(base),bad=x=>x==='OUT'||x==='DOUBTFUL';
const inj=home?!bad(hs):!(bad(hs)||bad(as)),dead=m.hm==='NOTHING'&&m.am==='NOTHING';
const motV=home&&base==='Home Win'&&m.hm==='NOTHING';
const v=[m.form>=3,m.h2h>=3,m.stat>=3,inj,!m.news,!dead&&!(home&&m.hm==='NOTHING'),!(m.c==='Fog')&&!(m.c==='Rain'&&!sw&&/Over/.test(bet)),m.sh>=40&&!(home&&m.trap),!(m.travel>3000&&m.rest<3)];
const veto=(home&&hs==='OUT')||motV||m.sh<20||(home&&m.pub>88&&odds<1.4)||dead;v.push(!veto);
out.push({m,base,bet,odds,sw,votes:v,score:v.reduce((a,x,k)=>a+(x?wt(S,k):0),0),ok:!veto})})});return out}
function gen(S,ms){if(Object.values(S.inj).filter(v=>v==='OUT'||v==='SUSPENDED').length>=3)return{t:[],blk:1};
const R=new Set(S.rules.filter(x=>x.st==='approved'&&x.lg).map(x=>x.lg)),now=Date.now();
const L=mkLegs(S,ms).filter(l=>l.ok&&!(S.pause[l.base]>now)&&!(S.block[l.m.lg]>now)),used=new Set(),out=[],r=rng(S.seed*7+5);
for(const t of T){const need=Math.max(t.c,S.fixed?9:0);const P=L.filter(l=>!used.has(l.m.id)&&l.score>=Math.max(need,R.has(l.m.lg)?9:0)).sort(()=>r()-.5);
const ok=a=>{const o=a.reduce((x,l)=>x*l.odds,1);return new Set(a.map(l=>l.m.id)).size===a.length&&o>=t.lo&&o<=t.hi};let f=null;
for(let i=0;i<P.length&&!f;i++)for(let j=i+1;j<P.length&&!f;j++){if(t.k===2){if(ok([P[i],P[j]]))f=[P[i],P[j]]}else for(let k=j+1;k<P.length&&!f;k++)if(ok([P[i],P[j],P[k]]))f=[P[i],P[j],P[k]]}
if(f){f.forEach(l=>used.add(l.m.id));out.push({n:t.n,tier:t.t,need,odds:+f.reduce((x,l)=>x*l.odds,1).toFixed(2),res:null,legs:f.map(l=>({mid:l.m.id,home:l.m.home,away:l.m.away,lg:l.m.lg,base:l.base,bet:l.bet,odds:l.odds,sw:l.sw,votes:l.votes,score:l.score}))})}}
return{t:out}}
function A(q){const b=grp(q.hist,h=>h.legs.map(l=>l.base)),g=grp(q.hist,h=>h.legs.map(l=>l.lg));
for(const k in b){const a=b[k].l.slice(-3);if(a.length===3&&a.every(x=>x==='loss')&&!(q.pause[k]>Date.now()))q.pause[k]=Date.now()+864e5}
for(const k in g)if(g[k].n>=10&&g[k].w/g[k].n<.35&&!(q.block[k]>Date.now()))q.block[k]=Date.now()+3*864e5}
export default function App(){
const [S,setS]=useState(null),[tab,setTab]=useState(0),[msg,setMsg]=useState(''),[inp,setInp]=useState(''),[why,setWhy]=useState('Bad Luck'),[sk,setSk]=useState({}),[rt,setRt]=useState('');
useEffect(()=>{try{const v=localStorage.getItem('mpp');setS(v?JSON.parse(v):INIT)}catch(e){setS(INIT)}const t=new URLSearchParams(window.location.search).get('tab');if(t==='matches')setTab(9);else if(t==='value')setTab(10)},[]);
useEffect(()=>{if(!S)return;try{localStorage.setItem('mpp',JSON.stringify(S))}catch(e){}if(!S.tk&&!S.done7){const g=gen(S,mk(S.seed));setS(p=>({...p,tk:g}))}},[S]);
const upd=f=>setS(p=>{const q=JSON.parse(JSON.stringify(p));f(q);return q});
if(!S||!S.tk)return <div className="app">Loading...</div>;
const ms=mk(S.seed),P=ph(S),TK=S.tk.t,now=Date.now();
const tot=T.reduce((a,t)=>a+cap(S,t.n-1),0),dayPL=S.hist.filter(h=>h.sd===S.seed).reduce((a,h)=>a+h.pr,0),wkPL=S.hist.reduce((a,h)=>a+h.pr,0);
const done=TK.length>0&&TK.every((t,i)=>t.res||isLocked(S,i));
const tw=Object.values(S.dd).reduce((a,d)=>a+d.won,0),tp=Object.values(S.dd).reduce((a,d)=>a+d.pr,0),dec=tw>=14&&tp>0?'GO':tw>=10?'WEEK':'STOP';
const trs=Object.entries(S.trust);
const say=m=>{setMsg(m);setTimeout(()=>setMsg(''),4500)};
const setRes=(i,res)=>upd(q=>{const t=q.tk.t[i];if(t.res||isLocked(q,i))return;const st=stk(q,t),pr=res==='win'?+(st*(t.odds-1)).toFixed(2):-st;
t.res=res;t.why=res==='loss'?why:'';if(ph(q)!=='PAPER')q.bank=+(q.bank+pr).toFixed(2);
B.forEach((b,k)=>{const y=t.legs.every(l=>l.votes[k]);if(res==='win'&&y)q.trust[b]+=5;else if(res==='loss')q.trust[b]+=y?-10:5;q.trust[b]=Math.max(0,Math.min(120,q.trust[b]))});
q.hist.push({sd:q.seed,d:q.day,n:t.n,ph:ph(q),res,odds:t.odds,stake:st,pr,why:t.why,legs:t.legs.map(l=>({base:l.base,lg:l.lg}))});
q.alerts.unshift('Ticket Result: T'+t.n+' '+res.toUpperCase()+' '+m$(pr));A(q)});
const fin=()=>upd(q=>{const t=q.tk.t,won=t.filter(x=>x.res==='win').length,pr=+q.hist.filter(h=>h.sd===q.seed).reduce((a,h)=>a+h.pr,0).toFixed(2);
const bt=Object.entries(q.trust).sort((a,b)=>b[1]-a[1]),ls='Day '+q.day+': won '+won+'/5. Best brain '+bt[0][0]+', worst brain '+bt[bt.length-1][0]+'.';
q.dd[q.day]={won,pr,ls};q.lessons.unshift(ls);q.alerts.unshift('Daily Lesson: '+ls);
t.filter(x=>x.res==='loss').forEach(x=>{const tx='Require 9/10 council for '+x.legs[0].lg;if(!q.rules.some(r=>r.t===tx))q.rules.push({t:tx,lg:x.legs[0].lg,st:'pending'})});
if(q.full)q.day++;
else if(q.day===3){const w=[1,2,3].reduce((a,d)=>a+(q.dd[d]?q.dd[d].won:0),0);if(w/15>.4)q.day=4;else{q.fixed=true;q.dd={};q.day=1;q.lessons.unshift('Paper win rate 40% or lower: stay in Paper, Council 9/10')}}
else if(q.day===7){q.done7=true;return}else q.day++;
q.seed++;q.tk=null});
const go=()=>upd(q=>{q.full=true;q.done7=false;q.day=8;q.seed++;q.tk=null});
const wk=()=>upd(q=>{[4,5,6,7].forEach(d=>delete q.dd[d]);q.day=4;q.done7=false;q.seed++;q.tk=null});
const fix=()=>upd(q=>{q.fixed=true;const w=o=>Object.entries(o).sort((a,b)=>a[1].w/a[1].n-b[1].w/b[1].n)[0],wl=w(grp(q.hist,h=>h.legs.map(l=>l.lg))),wb=w(grp(q.hist,h=>h.legs.map(l=>l.base)));
if(wl)q.block[wl[0]]=Date.now()+6048e5;if(wb)q.pause[wb[0]]=Date.now()+6048e5;q.dd={};q.day=1;q.done7=false;q.seed++;q.tk=null});
const setStake=i=>{const t=TK[i],c=cap(S,t.n-1),v=+(sk[i]??c),pv=TK[i-1];
if(P==='PAPER'&&v>0)return say('BLOCKED - Paper Mode - Finish 3 days first');
if(v>c)return say(P==='REAL'?'BLOCKED - Test Mode - Max $'+c+' today':'BLOCKED - Max $'+c+' per ticket today');
if(pv&&pv.res==='loss'&&v>(pv.real??cap(S,pv.n-1)))return say('BLOCKED - No Martingale. Stake cannot go up after a loss');
upd(q=>{q.tk.t[i].real=v});say('Stake set: $'+v)};
const addInj=()=>{const m=inp.trim().match(/^(.+?)\s+(OUT|DOUBTFUL|BACK|SUSPENDED)$/i);if(!m)return say('Type like: Haaland OUT');
const nm=ms.flatMap(x=>[x.hk,x.ak]).find(n=>n.toLowerCase()===m[1].toLowerCase())||m[1],st=m[2].toUpperCase();
upd(q=>{q.inj[nm]=st;q.alerts.unshift('Injury Alert: '+nm+' '+st);if(!q.tk.t.some(t=>t.res))q.tk=null});setInp('');say('Saved: '+nm+' '+st)};
const setInj=(n,s)=>upd(q=>{q.inj[n]=s;q.alerts.unshift('Injury Alert: '+n+' '+s);if(!q.tk.t.some(t=>t.res))q.tk=null});
const bad=t=>{const mm=t.legs.map(l=>ms[l.mid]),ks=mm.flatMap(m=>[m.hk,m.ak]),w=mm.find(m=>m.c!=='Clear');
return{inj:ks.some(k=>iv(S,k)==='OUT')?'OUT':ks.some(k=>iv(S,k)==='DOUBTFUL')?'WAIT':'OK',mot:mm.some(m=>m.hm==='MUST WIN'||m.am==='MUST WIN')?'MUST WIN +25%':mm.some(m=>m.hm==='DERBY')?'DERBY':'NORMAL',wx:w?WX[w.c]:WX.Clear,sh:Math.min(...mm.map(m=>m.sh))}};
const al=[...S.alerts.slice(0,3),...Object.entries(S.inj).filter(([,v])=>v!=='OK'&&v!=='BACK').map(([k,v])=>'Injury Alert: '+k+' '+v),...ms.filter(x=>x.c!=='Clear').map(x=>'Weather Alert: '+WX[x.c]+' in '+x.city),...ms.filter(x=>x.hm==='MUST WIN').slice(0,2).map(x=>'Must-Win Alert: '+x.home+' MUST WIN'),...ms.filter(x=>x.trap).map(x=>'Shadow Trap Alert: '+x.pub+'% on '+x.home+', odds dropped '+x.drop+'%')].slice(0,9);
const gl=grp(S.hist,h=>h.legs.map(l=>l.lg)),gb=grp(S.hist,h=>h.legs.map(l=>l.base)),gt=grp(S.hist,h=>['Ticket '+h.n]);
const best=o=>Object.entries(o).sort((a,b)=>b[1].w/b[1].n-a[1].w/a[1].n)[0],worst=o=>Object.entries(o).sort((a,b)=>a[1].w/a[1].n-b[1].w/b[1].n)[0];
const tag=(k,x,blk)=>(blk&&blk[k]>now?'PAUSED/BLOCKED':x.n>=5&&x.l.slice(-5).every(r=>r==='win')?'BOOST':x.n>=10&&x.w/x.n>.7?'MASTERED':'');
const tbl=(o,blk)=><div className="w"><table><tbody><tr><th>Name</th><th>Win rate</th><th>Status</th></tr>{Object.entries(o).map(([k,x])=><tr key={k}><td>{k}</td><td>{x.w}/{x.n} ({Math.round(x.w/x.n*100)}%)</td><td>{tag(k,x,blk)}</td></tr>)}{!Object.keys(o).length&&<tr><td colSpan="3">No results yet</td></tr>}</tbody></table></div>;
const bn=P==='PAPER'?'🟡 PAPER MODE - $0 Real Money - Day '+S.day+'/3'+(S.fixed?' - Council 9/10':''):P==='FULL'?'✅ FULL MODE - Up to $'+bc(S)+'/day':S.day===4?'🟢 REAL SMALL Day 4 - $2':S.day===5?'🟢 REAL SMALL Day 5 - $5':'🟢 REAL SMALL Day '+S.day+' - Half Stake';
return <div className="app">
<div className="bar">{S.tk.blk?'3+ players OUT - BLOCK ALL. No tickets today.':'Today: '+TK.length+' Tickets | Odds 3.00-4.00 | Stake $'+tot+' | Need 2 Wins | Council: All Passed'}{!S.tk.blk&&TK.length<5&&<div className="Y">Only {TK.length} tickets passed - I will NOT force bad tickets</div>}</div>
<div className="top"><div>Bot Learned <b>{S.lessons.length}</b> Lessons</div><div>Bankroll <b>{m$(S.bank)}</b></div><div>Daily P/L <b className={dayPL<0?'R':'G'}>{m$(dayPL)}</b></div><div>Weekly P/L <b className={wkPL<0?'R':'G'}>{m$(wkPL)}</b></div><div style={{gridColumn:'1/3'}}>Last Lesson: {S.lessons[0]||'none yet'}</div></div>
<div className="tabs">{TAB_ORDER.map(i=><button key={TABS[i]} className={'tab'+(tab===i?' on':'')+(i>=9?' v2':'')} aria-pressed={tab===i} onClick={()=>setTab(i)}>{TABS[i]}</button>)}</div>
{msg&&<div className="msg">{msg}</div>}
{tab===9&&<MatchesTab/>}
{tab===10&&<ValueBetsTab/>}
{tab===0&&<>
<div className={'ph '+P}>{bn}</div>
{!S.full&&<div className="prog"><div style={{width:Math.min(S.day,7)/7*100+'%'}}/><span>Test Progress: Day {Math.min(S.day,7)}/7</span></div>}
{P==='PAPER'&&<div className="warn">DO NOT BET REAL MONEY</div>}
{!S.full&&<div className="card">✅ {DC[Math.min(S.day,7)-1]}</div>}
<details><summary>In-app alerts ({al.length})</summary>{al.map((a,i)=><div className="card" key={i}>{a}</div>)}</details>
<div className="card"><small>If a ticket loses, why? (saved with the LOSS)</small><select value={why} onChange={e=>setWhy(e.target.value)}>{['Form Wrong','Injury Missed','Trap','Bad Luck','Referee','Weather','Motivation'].map(x=><option key={x}>{x}</option>)}</select></div>
{TK.map((t,i)=>{const b=bad(t),lk=isLocked(S,i),st=stk(S,t),c=Math.round(50+t.legs.reduce((a,l)=>a+l.score,0)/t.legs.length*4.5);
return <div className="card" key={t.n}>
<div className="row"><b>Ticket {t.n} - {t.tier}</b>{t.res&&<b className={t.res==='win'?'G':'R'}>{t.res.toUpperCase()}</b>}</div>
{t.legs.map(l=><div className="leg" key={l.mid}><div>{l.home} v {l.away} <small>{l.lg}</small></div><div className="row"><span>{l.bet}{l.sw&&<i className="sw"> WEATHER SWITCH</i>}</span><b>{l.odds.toFixed(2)}</b></div><small>Council {l.votes.filter(Boolean).length}/10 | Weighted {l.score.toFixed(1)}</small><div className="votes">{l.votes.map((v,k)=><span key={k} className={v?'y':'n'}>{C[k]}</span>)}</div></div>)}
<div className="row"><span>Total Odds <b>{t.odds.toFixed(2)}</b></span><span>Stake <b>{m$(st)}</b>{P==='PAPER'&&<small> (paper)</small>}</span></div>
<div className="row"><span>Potential Win <b>{m$(st*t.odds)}</b></span><span>Profit <b className="G">{m$(st*(t.odds-1))}</b></span></div>
<div><span className={'cf '+cfc(c)}><span className="cf-l">Confidence</span><b>{c}%</b></span><span className={'pill '+(b.inj==='OK'?'G':b.inj==='WAIT'?'Y':'R')}>Injury {b.inj}</span><span className="pill">{b.mot}</span><span className="pill">{b.wx}</span><span className="pill">Shadow {b.sh}{b.sh>=90?' GOLD':''}</span><span className="pill">Need {t.need}/10</span></div>
{lk?<div className="warn">LOCKED - 2 losses in a row. Stop for today</div>:<>
{!t.res&&<div className="row" style={{marginTop:8}}><input type="number" inputMode="numeric" style={{width:'50%'}} placeholder={'Stake max $'+cap(S,t.n-1)} value={sk[i]??''} onChange={e=>setSk({...sk,[i]:e.target.value})}/><button className="btn" onClick={()=>setStake(i)}>Set stake</button></div>}
<div className="btns"><button className="btn win" disabled={!!t.res} onClick={()=>setRes(i,'win')}>WIN</button><button className="btn wait" onClick={()=>say(b.inj==='WAIT'?'WAIT - doubtful player. Check lineups first':'WAIT - confirm lineups before betting')}>WAIT</button><button className="btn loss" disabled={!!t.res} onClick={()=>setRes(i,'loss')}>LOSS</button></div></>}
</div>})}
{done&&!S.done7&&<button className="btn big win" onClick={fin}>I Checked Results - Finish Day {S.day}</button>}
{S.done7&&<div className="card"><b>DAY 7 AUTO-DECISION</b><p>Won {tw}/35 | Profit {m$(tp)}</p>
{dec==='GO'&&<><p className="G">✅ GO FULL - Unlock $80/day</p><button className="btn big win" onClick={go}>Unlock Full Mode</button></>}
{dec==='WEEK'&&<><p className="Y">🟡 TEST 1 MORE WEEK - Stay $40/day</p><button className="btn big wait" onClick={wk}>Start 1 More Week</button></>}
{dec==='STOP'&&<><p className="R">🔴 STOP - BOT BROKEN - Fix: Council 9/10 all, Block Worst League, Pause Worst Strategy</p><button className="btn big loss" onClick={fix}>Apply Fix</button></>}</div>}
</>}
{tab===1&&<><div className="card"><small>Paste an update like "Haaland OUT" (OUT, DOUBTFUL, BACK, SUSPENDED)</small><input value={inp} onChange={e=>setInp(e.target.value)} placeholder="Haaland OUT"/><button className="btn big win" onClick={addInj}>Update injury</button></div>
{ms.flatMap(m=>[[m.hk,m.home,m],[m.ak,m.away,m]]).map(([n,tm,m])=><div className="card" key={n}><div className="row"><b>{n}</b><span className={'pill '+(iv(S,n)==='OUT'?'R':iv(S,n)==='DOUBTFUL'?'Y':'G')}>{S.inj[n]||'OK'}</span></div><small>{tm} | Star player | OUT -30, DOUBTFUL = WAIT -1 vote, BACK +15</small><div className="btns"><button className="btn loss" onClick={()=>setInj(n,'OUT')}>OUT</button><button className="btn wait" onClick={()=>setInj(n,'DOUBTFUL')}>DOUBT</button><button className="btn win" onClick={()=>setInj(n,'BACK')}>BACK</button></div></div>)}</>}
{tab===2&&ms.map(m=><div className="card" key={m.id}><div className="row"><b>{m.city}</b><span>{WX[m.c]}</span></div><small>{m.home} v {m.away}</small><div>{m.temp}C | Wind {m.wind} km/h | Pitch {m.pitch}</div><small>{WI[m.c]}</small></div>)}
{tab===3&&<>{ms.map(m=><div className="card" key={m.id}><div className="row"><b>{m.home} v {m.away}</b><span className={'pill '+(m.trap?'R':m.sh>=90?'G':'')}>Shadow {m.sh}{m.trap?' TRAP BLOCK':m.sh>=90?' GOLD':''}</span></div>
<small>Public {m.pub}% on {m.home} | Odds dropped {m.drop}% in 2h{m.trap?' | FADE: Double Chance '+m.away:''}</small>
<div><small>Ref {m.ref} | {m.cards} cards | {m.pens} pens | Home win {m.rh}%</small></div><div><small>Travel {m.travel} km | Rest {m.rest} days | Manager: {m.mgr}</small></div>
<div><small>Motivation: {m.home} {m.hm} ({MOT[m.hm]}) | {m.away} {m.am} ({MOT[m.am]})</small></div></div>)}</>}
{tab===4&&<div className="card"><div className="w"><table><tbody><tr><th>Day</th><th>Mode</th><th>Won</th><th>Profit</th><th>Lesson</th></tr>
{[1,2,3,4,5,6,7].map(d=>{const x=S.dd[d];return <tr key={d}><td>Day {d}</td><td>{d<=3?'Paper':'Real $'+[2,5,10,10][d-4]}</td><td>{x?x.won+'/5':'_/5'}</td><td>{x?m$(x.pr):'$___'}</td><td>{x?x.ls:'___'}</td></tr>})}
<tr><th>TOTAL</th><th></th><th>{tw}/35</th><th>{m$(tp)}</th><th></th></tr></tbody></table></div>
<p>Best League: {best(gl)?best(gl)[0]:'___'}<br/>Worst Brain: {trs.slice().sort((a,b)=>a[1]-b[1])[0][0]}</p></div>}
{tab===5&&<><div className="card"><b>Brain Trust Scores</b>{trs.map(([k,v])=><div className="row" key={k}><span>{k}</span><span className={v<40?'R':v<60?'Y':'G'}>{v}{v<40?' PAUSED 24h':v<60?' vote x0.5':''}</span></div>)}<button className="btn big" onClick={()=>upd(q=>{B.forEach(b=>q.trust[b]=80)})}>Monday reset to 80</button></div>
<div className="card"><b>Weekly Report</b><p>Best Brain: {trs.slice().sort((a,b)=>b[1]-a[1])[0][0]} | Worst Brain: {trs.slice().sort((a,b)=>a[1]-b[1])[0][0]}<br/>Best Strategy: {best(gb)?best(gb)[0]:'___'} | Best League: {best(gl)?best(gl)[0]:'___'}</p><small>New rules: {S.rules.slice(-3).map(r=>r.t).join(' / ')||'none yet'}</small></div>
<div className="card"><b>Daily Lessons</b>{S.lessons.map((l,i)=><p key={i}>{l}</p>)}{!S.lessons.length&&<p className="mu">Finish a day to create the first lesson.</p>}</div></>}
{tab===6&&<><div className="card"><input value={rt} onChange={e=>setRt(e.target.value)} placeholder="Write your own rule"/><button className="btn big win" onClick={()=>{if(rt.trim()){upd(q=>{q.rules.push({t:rt.trim(),st:'approved'})});setRt('')}}}>Add rule</button></div>
{S.rules.map((r,i)=><div className="card" key={i}><div className="row"><span>{r.t}</span><span className={'pill '+(r.st==='approved'?'G':'Y')}>{r.st}</span></div><div className="btns" style={{gridTemplateColumns:'1fr 1fr'}}><button className="btn win" onClick={()=>upd(q=>{q.rules[i].st='approved'})}>Approve</button><button className="btn loss" onClick={()=>upd(q=>{q.rules.splice(i,1)})}>Delete</button></div></div>)}{!S.rules.length&&<div className="card mu">No rules yet. The bot adds rules after losses.</div>}</>}
{tab===7&&<><div className="card"><b>Daily Profit/Loss</b>{Object.entries(S.dd).slice(-7).map(([d,x])=><div className="row" key={d}><span>Day {d}</span><span className={x.pr<0?'R':'G'}>{x.won}/5 | {m$(x.pr)}</span></div>)}
{S.hist.length>0&&<p><small>Best Ticket: {m$(Math.max(...S.hist.map(h=>h.pr)))} | Worst Loss: {m$(Math.min(...S.hist.map(h=>h.pr)))}</small></p>}</div>
<div className="card"><b>Per Ticket</b>{tbl(gt)}</div><div className="card"><b>Per League</b>{tbl(gl,S.block)}</div><div className="card"><b>Per Strategy</b>{tbl(gb,S.pause)}</div>
<div className="card"><b>Per Brain (trust)</b>{trs.map(([k,v])=><div className="row" key={k}><span>{k}</span><span>{v}</span></div>)}</div>
<div className="card"><b>Mistake Log</b>{S.hist.filter(h=>h.res==='loss').slice(-10).map((h,i)=><p key={i}><small>T{h.n} | {h.legs.map(l=>l.base+' ('+l.lg+')').join(', ')} | {h.odds} | {h.why}</small></p>)}</div></>}
{tab===8&&<div className="card"><p>Bankroll <b>{m$(S.bank)}</b> (start $1000)</p><p>Max per day now: <b>${bc(S)}</b><br/><small>Bankroll $800 or lower = $50/day. $1200 or higher = $100/day. Lose 2 in a row = STOP for the day. No Martingale.</small></p>
<button className="btn big loss" onClick={()=>{if(confirm('Reset everything?')){localStorage.removeItem('mpp');setS(INIT)}}}>Reset app data</button></div>}
</div>}

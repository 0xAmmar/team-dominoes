/* ================= engine (local game or online host) ================= */
function createGame(mode,names,ctrl,opts){
  G={mode,names,ctrl,mara:opts&&opts.marathon?newMarathon():null,scores:[0,0],open:[false,false],round:0,history:[],lastPlayer:null,useSixSix:true,starter:0,hands:[[],[],[],[]],line:[],L:null,R:null,
     turn:0,passes:0,phase:'idle',giver:null,receiver:null,log:[],lastIdx:null,replay:false,flags:['','','',''],result:null,recv:null,seq:0};
  startRound();
}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const sortHand=h=>h.sort((x,y)=>x[0]-y[0]||x[1]-y[1]);
function addLog(m){G.log.push(m); if(G.log.length>30)G.log.shift();}
function startRound(){
  if(!G.replay) G.round++;
  const set=[];for(let a=0;a<=6;a++)for(let b=a;b<=6;b++)set.push([a,b]);
  const M=G.mara&&G.mara.open?G.mara:null;
  if(M){
    // marathon: the picked tile is already on the table, so 27 tiles are dealt.
    // One player on each team gets 6 and one tile stays face down (fair for both teams).
    const o=M.open, lo=Math.min(o[0],o[1]), hi=Math.max(o[0],o[1]);
    const rest=shuffle(set.filter(t=>!(t[0]===lo&&t[1]===hi)));
    const six=[Math.random()<.5?0:2, Math.random()<.5?1:3]; let k=0;
    G.hands=[0,1,2,3].map(p=>{ const n=six.includes(p)?6:7, h=rest.slice(k,k+n); k+=n; return sortHand(h); });
  } else { shuffle(set); G.hands=[0,1,2,3].map(p=>sortHand(set.slice(p*7,p*7+7))); }
  Object.assign(G,{line:[],L:null,R:null,anchor:0,passes:0,lastIdx:null,flags:['','','',''],result:null,recv:null,giver:null,receiver:null});
  if(M){ G.line=[[M.open[0],M.open[1]]]; G.L=M.open[0]; G.R=M.open[1]; G.anchor=0; G.lastIdx=0; G.useSixSix=false; }
  if(isTeam()) for(let p=0;p<4;p++) for(let n=0;n<=6;n++){
    const c=G.hands[p].filter(t=>has(t,n)).length;
    if(c>=5){ G.phase='declare'; G.result={p,n,c}; addLog(`${G.names[p]} had ${c} tiles with a ${n}, so the tiles were reshuffled.`); commit(); return; }
  }
  G.replay=false;
  if(G.useSixSix) G.starter=G.hands.findIndex(h=>h.some(t=>t[0]===6&&t[1]===6));
  G.turn=G.starter; G.phase='play';
  addLog(`Round ${G.round}: ${G.names[G.starter]} ${G.names[G.starter]==='You'?'open':'opens'}${G.useSixSix?' with the 6/6':''}.`);
  commit();
}
function legal(p){
  const h=G.hands[p],m=[]; if(!h) return m;
  if(!G.line.length){ h.forEach((t,i)=>{ if(!G.useSixSix||(t[0]===6&&t[1]===6)) m.push({i,side:'R'}); }); return m; }
  h.forEach((t,i)=>{ if(has(t,G.L)) m.push({i,side:'L'}); if(has(t,G.R)&&G.L!==G.R) m.push({i,side:'R'}); });
  return m;
}
function doPlay(p,i,side,slam){
  const t=G.hands[p].splice(i,1)[0]; G.slam=!!slam; G.lastPlayer=p;
  if(!G.line.length){G.line.push([t[0],t[1]]);G.lastIdx=0;G.anchor=0;}
  else if(side==='L'){G.line.unshift(t[1]===G.L?[t[0],t[1]]:[t[1],t[0]]);G.lastIdx=0;G.anchor=(G.anchor||0)+1;}
  else {G.line.push(t[0]===G.R?[t[0],t[1]]:[t[1],t[0]]);G.lastIdx=G.line.length-1;}
  G.L=G.line[0][0]; G.R=G.line[G.line.length-1][1];
  G.passes=0; G.flags[p]=''; if(G.recv&&G.recv.seat===p) G.recv=null;
  addLog(`${G.names[p]} played ${t[0]}/${t[1]}.`);
  if(!G.hands[p].length){ endRound({type:'domino',winner:p}); return; }
  // Deadlock: both ends show the same number and all seven tiles with it are down — nobody can ever play.
  if(G.L===G.R&&G.line.filter(x=>has(x,G.L)).length>=7){ addLog(`All seven ${G.L}s are on the board — locked.`); endRound({type:'locked'}); return; }
  G.turn=(p+1)%4; commit();
}
function handlePass(p){
  G.passes++; G.flags[p]='passed';
  if(G.passes>=4){ addLog(`${G.names[p]} couldn't play — 4 passes in a row.`); endRound({type:'locked'}); return; }
  if(!isTeam()){ addLog(`${G.names[p]} ${G.names[p]==='You'?'pass':'passed'}.`); G.turn=(p+1)%4; commit(); return; }
  const g=(p+3)%4;
  G.phase='give'; G.giver=g; G.receiver=p;
  addLog(`${G.names[p]} couldn't play — ${G.names[g]} ${G.names[g]==='You'?'give':'gives'} a tile.`);
  commit();
}
function doGive(g,r,i){
  const t=G.hands[g].splice(i,1)[0];
  G.hands[r].push(t); sortHand(G.hands[r]);
  G.recv={seat:r,tile:t}; G.flags[r]='received';
  addLog(`${G.names[g]} gave ${G.names[r]} a tile.`);
  G.phase='play';
  if(!G.hands[g].length){ endRound({type:'gave',winner:g}); return; }
  G.turn=(r+1)%4; commit();
}
function endRound(info){
  const T=[sumHand(G.hands[0])+sumHand(G.hands[2]), sumHand(G.hands[1])+sumHand(G.hands[3])];
  if(!G.history) G.history=[];
  let w,winner,starter;
  if(info.type==='locked'){
    // whoever locked the round (played the last tile) starts the next one, whichever team wins
    const locker=G.lastPlayer!=null?G.lastPlayer:G.starter;
    if(T[0]===T[1]){
      G.phase='roundEnd'; G.result={type:'locked',tie:true,T,locker};
      if(!G.useSixSix) G.starter=locker;
      G.replay=true; G.history.push({r:G.round,tie:true,T}); addLog(`Locked with ${T[0]} each — the round is replayed.`);
      commit(); return;
    }
    w=T[0]<T[1]?0:1; winner=locker; starter=locker;
  } else { winner=info.winner; w=TEAM(winner); starter=winner; }
  // scores count against you: the losing team adds the pips left in its own hands
  const l=1-w, pts=T[l]; let awarded=pts, opened=false, stayed=false;
  if(isTeam()&&!G.open[l]){ if(pts>=20){G.open[l]=true;opened=true;} else {awarded=0;stayed=true;} }
  G.scores[l]+=awarded;
  G.useSixSix=false; G.starter=starter; G.replay=false;
  G.phase='roundEnd';
  G.result={type:info.type,winner,w,l,T,pts,awarded,opened,stayed,starter,over:G.scores[l]>=TARGET};
  G.history.push({r:G.round,w,l,type:info.type,awarded,stayed,T,scores:[...G.scores]});
  if(G.mara) maraRoundEnd(w);
  addLog(`${G.names[w]} and ${G.names[w+2]} won the round; ${G.names[l]} and ${G.names[l+2]} ${stayed?'score nothing (count still closed)':'get +'+awarded}.`);
  commit();
}
function advance(pick){
  if(G.phase==='declare'){ G.replay=true; startRound(); return; }
  if(G.phase!=='roundEnd') return;
  if(G.result&&G.result.over){ createGame(G.mode,G.names,G.ctrl,G.mara?{marathon:true}:undefined); return; }
  if(G.mara&&G.result&&G.result.maraWin) maraContinue(pick==='R'?'R':'L');
  startRound();
}
/* ---- marathon ---- */
// A run of rounds against the computer. Every round your team wins, you pick one end of the line;
// the next round grows from that tile at 90 degrees with new tiles. Lose a round and the run ends.
// Points still count against the losers; each time the other team passes the limit you win a game
// and the limit rises by 151.
function newMarathon(){
  let best=0; try{ best=parseInt(localStorage.getItem('domBestRun'),10)||0; }catch(e){}
  return {step:0,rounds:[],cell:[0,0],cur:null,open:null,wins:0,games:0,limit:TARGET,best};
}
function maraRoundEnd(w){
  const M=G.mara, r=G.result;
  if(w===TEAM(me<0?0:me)){
    M.wins++; r.maraWin=true; r.over=false;
    if(G.scores[1-w]>=M.limit){ M.games++; r.gameWon=M.limit; M.limit+=TARGET; }
  } else {
    r.runOver=true; r.over=true;
    if(M.wins>M.best){ M.best=M.wins; r.newBest=true; try{ localStorage.setItem('domBestRun',String(M.wins)); }catch(e){} }
  }
}
/* ---- AI ---- */
function aiPlay(p,moves){
  const h=G.hands[p]; let best=moves[0],bs=-1e9;
  for(const m of moves){
    const t=h[m.i], rest=h.filter((_,k)=>k!==m.i), cnt=n=>rest.filter(x=>has(x,n)).length;
    let s=val(t); if(t[0]===t[1]) s+=6;
    if(G.line.length){
      const end=m.side==='L'?G.L:G.R, other=m.side==='L'?G.R:G.L, ne=t[0]===end?t[1]:t[0];
      s+=cnt(ne)*3+(cnt(other)?2:0); if(rest.length&&!cnt(ne)&&!cnt(other)) s-=8;
    } else s+=(cnt(t[0])+cnt(t[1]))*2;
    s+=Math.random()*1.5; if(s>bs){bs=s;best=m;}
  }
  return best;
}
function aiGive(g){
  const h=G.hands[g]; if(h.length===1) return 0;
  let bi=0,bs=-1e9;
  h.forEach((t,i)=>{
    let s=val(t)*0.6; if(G.line.length&&(has(t,G.L)||has(t,G.R))) s-=25;
    s-=h.filter((_,k)=>k!==i).filter(x=>has(x,t[0])||has(x,t[1])).length*2; s+=Math.random();
    if(s>bs){bs=s;bi=i;}
  });
  return bi;
}
/* ---- turn driver ---- */
function commit(){ G.seq++; render(); broadcast(); schedule(); }
function schedule(){
  if(!engine()||!G) return;
  const seq=G.seq;
  if(G.phase==='play'){
    const p=G.turn, mv=legal(p);
    if(G.ctrl[p]==='b'||!mv.length) setTimeout(()=>{ if(!G||G.seq!==seq||G.phase!=='play') return;
      const m=legal(p); if(!m.length) handlePass(p); else { const c=aiPlay(p,m); doPlay(p,c.i,c.side); } }, delay());
    else if(NET) setTimeout(()=>{ if(!G||G.seq!==seq||G.phase!=='play') return;   // AFK: after 60s a bot takes over the seat
      G.ctrl[p]='b'; addLog(`${G.names[p]} ran out of time — a bot plays for them until they're back.`);
      const m=legal(p); if(!m.length){ handlePass(p); return; }
      const c=aiPlay(p,m); doPlay(p,c.i,c.side); }, TURN_MS);
  } else if(G.phase==='give'){
    if(G.ctrl[G.giver]==='b') setTimeout(()=>{ if(!G||G.seq!==seq||G.phase!=='give') return; doGive(G.giver,G.receiver,aiGive(G.giver)); }, delay()+1300);
    else if(NET) setTimeout(()=>{ if(!G||G.seq!==seq||G.phase!=='give') return;
      G.ctrl[G.giver]='b'; addLog(`${G.names[G.giver]} ran out of time — a bot plays for them until they're back.`); doGive(G.giver,G.receiver,aiGive(G.giver)); }, TURN_MS);
  }
}
/* ---- actions (from this screen or from a remote player) ---- */
function validTile(t){return Array.isArray(t)&&t.length===2&&t.every(x=>Number.isInteger(x)&&x>=0&&x<=6);}
function applyAct(seat,a){
  if(!G||!a||typeof a!=='object') return;
  if(G.ctrl[seat]==='b'){ G.ctrl[seat]='h'; addLog(`${G.names[seat]} ${G.names[seat]==='You'?'are':'is'} back.`); }   // a real action means the human is here again
  if(a.k==='next'){ advance(a.pick); return; }
  if(!validTile(a.t)) return;
  const i=G.hands[seat].findIndex(t=>t[0]===a.t[0]&&t[1]===a.t[1]); if(i<0) return;
  if(a.k==='play'){ if(G.phase!=='play'||G.turn!==seat) return; if(!legal(seat).some(m=>m.i===i&&m.side===a.side)) return; doPlay(seat,i,a.side,a.slam===true); }
  else if(a.k==='give'){ if(G.phase!=='give'||G.giver!==seat) return; doGive(seat,G.receiver,i); }
}
function myAct(a){
  selKey=null;
  if(engine()){ applyAct(me,a); return; }
  if(pending&&a.k!=='next') return;
  pending=true; NET.actN++;
  NET.r.presence({act:{...a,n:NET.actN}}).catch(()=>{pending=false;render();});
  render();
}


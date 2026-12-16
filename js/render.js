/* ================= rendering ================= */
function seatAt(d){return (me+d)%4;}
/* Opponents' hands: straight compact stacks of tile backs along the edges (only your own hand is fanned). */
function stackHTML(d,n){ let h=''; for(let i=0;i<n;i++) h+='<div class="back"></div>'; return `<div class="stack ${d===2?'h':'v'}">${h}</div>`; }
function fanHTML(d,n){
  const L=32,S=16,len=d===2?160:140, sp=n>1?Math.min(S+4,(len-S)/(n-1)):0, half=(n-1)/2||1, ang=Math.min(20,n*3);
  let h='';
  for(let i=0;i<n;i++){
    const c=i-(n-1)/2,k=c/half,dd=k*k*12,a=k*ang; let st;
    if(d===2) st=`width:${S}px;height:${L}px;left:calc(50% + ${c*sp-S/2}px);top:${8-dd}px;transform-origin:50% 0;transform:rotate(${-a}deg)`;
    else if(d===3) st=`width:${L}px;height:${S}px;top:calc(50% + ${c*sp-S/2}px);left:${9-dd}px;transform-origin:0 50%;transform:rotate(${a}deg)`;
    else st=`width:${L}px;height:${S}px;top:calc(50% + ${c*sp-S/2}px);right:${9-dd}px;transform-origin:100% 50%;transform:rotate(${-a}deg)`;
    h+=`<div class="back" style="${st};z-index:${i+1}"></div>`;
  }
  return `<div class="fan f${d}">${h}</div>`;
}
/* Board layout: the line snakes across a grid of half-tile units. The opening tile sits in the
   middle row; the right end grows rightwards and turns 90° downwards at the edge, the left end
   grows leftwards and turns 90° upwards. Corner tiles are laid vertically, like on a real table. */
function snakeLayout(Wn){
  const line=G.line,n=line.length,items=[],isD=t=>t[0]===t[1];
  let A=Number.isInteger(G.anchor)?G.anchor:Math.floor(n/2); A=Math.min(Math.max(A,0),n-1);
  const a0=line[A],d0=isD(a0),c0=Math.max(0,Math.floor(Wn/2)-(d0?0:1));
  items.push({x:c0,y:d0?-0.5:0,w:d0?1:2,h:d0?2:1,a:a0[0],b:a0[1],v:d0,k:A});
  const walk=side=>{
    const R=side==='R'; let dir=R?1:-1,vy=R?1:-1,by=0,x=R?c0+(d0?1:2):c0-1,afterCorner=false; // by = top of the current row
    const ks=[]; if(R){for(let k=A+1;k<n;k++)ks.push(k);} else {for(let k=A-1;k>=0;k--)ks.push(k);}
    for(const k of ks){
      const t=line[k],d=isD(t),w=d?1:2,back=R?t[0]:t[1],fwd=R?t[1]:t[0];
      const fits=dir>0?x+w-1<=Wn-2:x-w+1>=1;           // keep the outer column free for the corner
      if(!fits){                                          // 90° corner: this tile goes vertical
        const cx=Math.min(Math.max(x,0),Wn-1);
        items.push({x:cx,y:vy>0?by:by-1,w:1,h:2,a:vy>0?back:fwd,b:vy>0?fwd:back,v:true,k});
        by+=2*vy; dir=-dir; x=cx; afterCorner=true; continue; // next tile hangs off the corner on the new row
      }
      if(d&&afterCorner){                                 // a double straight after a corner continues the vertical run
        items.push({x,y:vy>0?by:by-1,w:1,h:2,a:t[0],b:t[1],v:true,k}); by+=2*vy; continue;
      }
      if(d){ items.push({x,y:by-0.5,w:1,h:2,a:t[0],b:t[1],v:true,k}); x+=dir; }   // doubles sit centred on the row
      else { items.push({x:dir>0?x:x-1,y:by,w:2,h:1,a:dir>0?back:fwd,b:dir>0?fwd:back,v:false,k}); x+=2*dir; }
      afterCorner=false;
    }
    items.push({chip:R?G.R:G.L,x:Math.min(Math.max(x,0),Wn-1),y:by,w:1,h:1});
  };
  walk('R'); walk('L');
  let minY=1e9,maxY=-1e9; for(const it of items){minY=Math.min(minY,it.y);maxY=Math.max(maxY,it.y+it.h);}
  return {items,minY,h:maxY-minY};
}
// fit the current line the same way a normal game does
function fitLayout(W,H,vertical){
  const along=vertical?H:W, across=vertical?W:H; let u,lay,Wn;
  for(u of [38,34,30,28,26,24,22,20,18,16,14]){ Wn=Math.max(4,Math.floor(along/u)); lay=snakeLayout(Wn); if(lay.h*u<=across) break; }
  return {u,lay,Wn};
}
/* Marathon board: earlier rounds stay on the table (faded); the current round is laid out like a
   normal game, turned 90 degrees from the last one, starting on the tile you picked. */
/* Marathon: every round gets its own patch of table, laid out exactly like a normal game, so a
   round never runs off screen. The picked end of a won round starts the next patch, placed next to
   it in that end's direction (or the nearest free spot). The whole path is drawn as a map on the
   round-end screens. */
function maraEndDir(rd,k){
  const t=rd.items.find(i=>i.k===k); if(!t) return [0,1];
  const dx=(t.x+t.w/2)/rd.W-.5, dy=(t.y+t.h/2)/rd.H-.5;
  return Math.abs(dx)>Math.abs(dy)?[Math.sign(dx)||1,0]:[0,Math.sign(dy)||1];
}
function maraContinue(pick){
  const M=G.mara, cur=M.cur; if(!cur) return;
  const endK=pick==='L'?0:G.line.length-1;
  const rd={items:cur.items,W:cur.W,H:cur.H,cell:M.cell,start:G.anchor,pick:endK};
  M.rounds.push(rd);
  const used=new Set(M.rounds.map(r=>r.cell.join(','))), d=maraEndDir(rd,endK);
  const tries=[d,[d[1],d[0]],[-d[1],-d[0]],[-d[0],-d[1]]];
  let next=null;
  for(let ring=1;!next&&ring<50;ring++) for(const t of tries){ const c=[M.cell[0]+t[0]*ring,M.cell[1]+t[1]*ring]; if(!used.has(c.join(','))){ next=c; break; } }
  M.cell=next; const t=G.line[endK]; M.open=[t[0],t[1]]; M.step++; M.cur=null;
}
// which way each end of the current line points, for the pick buttons
function maraEnds(){
  const M=G.mara, cur=M.cur; if(!cur) return {L:'One end',R:'Other end'};
  const rd={items:cur.items,W:cur.W,H:cur.H}, nm=d=>d[1]<0?'Top end':d[1]>0?'Bottom end':d[0]<0?'Left end':'Right end';
  let L=nm(maraEndDir(rd,0)), R=nm(maraEndDir(rd,G.line.length-1));
  if(L===R){ L='One end'; R='Other end'; }
  return {L,R};
}
// the whole run as a small map: one box per round, a dotted link from each picked end to the next start
function maraMapHTML(maxW,maxH){
  const M=G.mara; if(!M) return '';
  const all=M.rounds.slice(); if(M.cur) all.push({items:M.cur.items,W:M.cur.W,H:M.cur.H,cell:M.cell,start:G.anchor,pick:null,now:true});
  if(all.length<2&&!M.rounds.length) return '';
  const BW=Math.max(...all.map(r=>r.W))+2, BH=Math.max(...all.map(r=>r.H))+2;
  const cx=all.map(r=>r.cell[0]), cy=all.map(r=>r.cell[1]), c0=Math.min(...cx), r0=Math.min(...cy);
  const cols=Math.max(...cx)-c0+1, rows=Math.max(...cy)-r0+1;
  const sc=Math.min(maxW/(cols*BW),maxH/(rows*BH),9);
  const W=cols*BW*sc, H=rows*BH*sc;
  const org=r=>[(r.cell[0]-c0)*BW+(BW-r.W)/2,(r.cell[1]-r0)*BH+(BH-r.H)/2];
  let s=`<svg class="mmap" width="${Math.round(W)}" height="${Math.round(H)}" viewBox="0 0 ${W} ${H}">`;
  all.forEach((r,i)=>{ const [ox,oy]=org(r);
    s+=`<rect x="${(ox-.6)*sc}" y="${(oy-.6)*sc}" width="${(r.W+1.2)*sc}" height="${(r.H+1.2)*sc}" rx="${sc}" fill="${r.now?'rgba(242,193,78,.10)':'rgba(0,0,0,.18)'}" stroke="${r.now?'#f2c14e':'rgba(255,255,255,.18)'}" stroke-width="1"/>`;
    for(const t of r.items){ const hi=(t.k===r.pick)||(i>0&&t.k===r.start);
      s+=`<rect x="${(ox+t.x)*sc+.5}" y="${(oy+t.y)*sc+.5}" width="${Math.max(1,t.w*sc-1)}" height="${Math.max(1,t.h*sc-1)}" rx="${sc*.25}" fill="${hi?'#f2c14e':'#efe7d2'}" opacity="${r.now?1:.8}"/>`; }
  });
  for(let i=0;i<all.length-1;i++){ const a=all[i],b=all[i+1], ta=a.items.find(t=>t.k===a.pick), tb=b.items.find(t=>t.k===b.start); if(!ta||!tb) continue;
    const [ax,ay]=org(a),[bx,by]=org(b);
    s+=`<line x1="${(ax+ta.x+ta.w/2)*sc}" y1="${(ay+ta.y+ta.h/2)*sc}" x2="${(bx+tb.x+tb.w/2)*sc}" y2="${(by+tb.y+tb.h/2)*sc}" stroke="#f2c14e" stroke-width="1.5" stroke-dasharray="3 3"/>`; }
  return s+'</svg>';
}
/* Keep the board clear of the seats and the status text on every screen size: the padding follows
   what the seats and HUD actually measure, not a fixed guess. */
function fitBoardPad(){
  const b=$('board'), w=id=>{const e=$(id);return e&&e.innerHTML?e.offsetWidth:0}, h=id=>{const e=$(id);return e&&e.innerHTML?e.offsetHeight:0};
  const side=Math.max(34,w('s1')+8,w('s3')+8), top=Math.max(30,h('s2')+8), hud=$('hud'), bot=Math.max(48,(hud?hud.offsetHeight:0)+6);
  b.style.padding=`${top}px ${side}px ${bot}px`;
}
function renderBoard(){
  const b=$('board'); fitBoardPad();
  if(!G||!G.line.length){ b.innerHTML=`<div class="empty">${G&&G.phase==='play'?(G.turn===me?`Your turn: open${G.useSixSix?' with the 6/6':' with any tile'}`:`${nmH(G.turn)} opens${G.useSixSix?' with the 6/6':''}`):''}</div>`; return; }
  const cs=getComputedStyle(b);
  const W=Math.max(140,b.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)-2),H=Math.max(100,b.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)-2);
  // Portrait (phones): the chain runs vertically — opening tile in the middle, one end growing down,
  // the other up, corners at the top and bottom edges. Landscape: the same layout turned on its side.
  boardVertical=H>=W;
  const along=boardVertical?H:W, across=boardVertical?W:H;
  let u,lay,Wn;
  for(u of [38,34,30,28,26,24,22,20,18,16,14]){ Wn=Math.max(4,Math.floor(along/u)); lay=snakeLayout(Wn); if(lay.h*u<=across) break; }
  let s=boardVertical?`<div class="bgrid" style="width:${lay.h*u}px;height:${Wn*u}px">`:`<div class="bgrid" style="width:${Wn*u}px;height:${lay.h*u}px">`;
  for(const it of lay.items){
    const st=boardVertical
      ?`left:${(it.y-lay.minY)*u}px;top:${it.x*u}px;width:${it.h*u}px;height:${it.w*u}px`
      :`left:${it.x*u}px;top:${(it.y-lay.minY)*u}px;width:${it.w*u}px;height:${it.h*u}px`;
    if(it.chip!==undefined) s+=`<span class="end" style="${st}" title="Open end">${it.chip}</span>`;
    else s+=`<span class="bt${it.k===G.lastIdx?' last':''}${G.mara&&G.mara.step&&it.k===G.anchor?' joined':''}" style="${st}">${tileSVG(it.a,it.b,boardVertical?!it.v:it.v,u)}</span>`;
  }
  b.innerHTML=s+'</div>';
  if(G.mara){ const items=lay.items.filter(it=>it.chip===undefined).map(it=>boardVertical?{x:it.y-lay.minY,y:it.x,w:it.h,h:it.w,k:it.k}:{x:it.x,y:it.y-lay.minY,w:it.w,h:it.h,k:it.k});
    G.mara.cur={items,W:boardVertical?lay.h:Wn,H:boardVertical?Wn:lay.h}; }
}
/* Tile flight: when someone plays, their tile flies from their seat (or from the tapped tile in my
   hand) onto its spot on the board, so everyone can see who just moved. */
const TURN_MS=60000; // online: a human gets 60s per move before it is played for them
let lastToast=null,toastT=null,turnStart=0;
function showToast(txt,cls){
  const el=$('toast'); if(!el) return;
  el.textContent=txt; el.className=cls||'';
  // Sit beside the partner's seat (top-left, or top-right if the left side is too narrow), never over the tiles.
  const s2=$('s2'), tb=$('table').getBoundingClientRect(), r=s2.getBoundingClientRect();
  el.style.left=el.style.right='auto';
  const tw=el.offsetWidth, leftRoom=r.left-tb.left-12, rightRoom=tb.right-r.right-12;
  if(tw<=leftRoom||leftRoom>=rightRoom) el.style.left='8px'; else el.style.right='8px';
  el.style.top=Math.max(2,r.top-tb.top+(r.height-el.offsetHeight)/2)+'px';
  clearTimeout(toastT); void el.offsetWidth; el.classList.add('show');
  toastT=setTimeout(()=>el.classList.remove('show'),1500);
}
function tickTimer(){
  const el=$('timer'); if(!el) return;
  const human=G&&NET&&((G.phase==='play'&&G.ctrl[G.turn]!=='b')||(G.phase==='give'&&G.ctrl[G.giver]!=='b'));
  if(!human||pending){ el.textContent=''; el.className=''; return; }
  const left=Math.max(0,Math.ceil((turnStart+TURN_MS-Date.now())/1000));
  el.textContent=`⏱ ${left}s`; el.className=left<=10?'urgent':'';
}
setInterval(tickTimer,500);
let boardVertical=false;   // set by renderBoard: true when the chain runs top-to-bottom (portrait)
let animPrev={len:0,round:0,turn:null},handSrc=null;
function animatePlay(p,slam){
  const dest=document.querySelector('#board .last'); if(!dest) return;
  const d=((p-me)%4+4)%4, src=d===0?(handSrc||$('hand')):$('s'+d); if(!src) return;
  const r0=src.getBoundingClientRect?src.getBoundingClientRect():src, r1=dest.getBoundingClientRect();
  handSrc=null; if(!r1.width||!r0.width) return;
  const fly=document.createElement('div'); fly.className='fly'; fly.innerHTML=dest.innerHTML;
  Object.assign(fly.style,{left:r1.left+'px',top:r1.top+'px',width:r1.width+'px',height:r1.height+'px'});
  document.body.appendChild(fly);
  const sx=r0.left+r0.width/2-(r1.left+r1.width/2), sy=r0.top+r0.height/2-(r1.top+r1.height/2);
  const rot=d===2?180:d===1?-90:d===3?90:0;
  dest.style.visibility='hidden';
  let finished=false;
  const done=()=>{ if(finished) return; finished=true; dest.style.visibility=''; if(fly.isConnected) fly.remove(); if(slam) slamFX(dest); };
  try{
    const an=slam
      ? fly.animate([{transform:`translate(${sx}px,${sy}px) scale(.9) rotate(${rot}deg)`,opacity:.9},
                     {transform:'translate(0,0) scale(1.4) rotate(0deg)',opacity:1}],{duration:230,easing:'cubic-bezier(.5,0,1,.6)'})
      : fly.animate([{transform:`translate(${sx}px,${sy}px) scale(.75) rotate(${rot}deg)`,opacity:.85},
                     {transform:'translate(0,0) scale(1.15) rotate(0deg)',opacity:1,offset:.8},
                     {transform:'none',opacity:1}],{duration:560,easing:'cubic-bezier(.25,.8,.25,1)'});
    an.onfinish=an.oncancel=done;
  }catch(e){ done(); }
  setTimeout(done,slam?500:900);
}
/* Slam: the tile hits the table hard — it squashes in, the board shakes and dust puffs out. */
function slamFX(dest){
  dest.classList.remove('slam-tile'); void dest.offsetWidth; dest.classList.add('slam-tile');
  const b=$('board'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
  setTimeout(()=>b.classList.remove('shake'),450);
  const r=dest.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
  for(let i=0;i<14;i++){
    const p=document.createElement('div'); p.className='dust';
    const s=3+Math.random()*5, a=Math.random()*Math.PI*2, dist=18+Math.random()*48, dur=380+Math.random()*320;
    Object.assign(p.style,{left:(cx-s/2)+'px',top:(cy-s/2)+'px',width:s+'px',height:s+'px'});
    document.body.appendChild(p);
    try{
      p.animate([{transform:'translate(0,0) scale(1)',opacity:.95},{transform:`translate(${Math.cos(a)*dist}px,${Math.sin(a)*dist*0.6-10}px) scale(.3)`,opacity:0}],{duration:dur,easing:'cubic-bezier(.1,.7,.3,1)'}).onfinish=()=>p.remove();
    }catch(e){ p.remove(); }
    setTimeout(()=>{ if(p.isConnected) p.remove(); },dur+100);
  }
  if(navigator.vibrate) try{ navigator.vibrate(30); }catch(e){}
}
/* Swipe to play: drag a playable tile up onto the board (finger or mouse). A fast flick slams it. */
let drag=null,suppressClick=false,pendingTile=null;
function startDrag(e,bt,i){
  if(pending||!G||me<0||G.phase!=='play'||G.turn!==me) return;
  if(e.pointerType==='mouse'&&e.button!==0) return;
  const moves=legal(me).filter(m=>m.i===i); if(!moves.length) return;
  drag={bt,i,moves,x0:e.clientX,y0:e.clientY,base:bt.style.transform,moved:false,samples:[[performance.now(),e.clientX,e.clientY]]};
  try{ bt.setPointerCapture(e.pointerId); }catch(err){}
  bt.onpointermove=ev=>{
    if(!drag||drag.bt!==bt) return;
    const dx=ev.clientX-drag.x0, dy=ev.clientY-drag.y0;
    if(!drag.moved&&Math.hypot(dx,dy)>8){ drag.moved=true; bt.classList.add('drag'); }
    if(!drag.moved) return;
    bt.style.transform=`translate(${dx}px,${dy}px) ${drag.base}`;
    drag.samples.push([performance.now(),ev.clientX,ev.clientY]); if(drag.samples.length>6) drag.samples.shift();
  };
  bt.onpointerup=bt.onpointercancel=ev=>{
    if(!drag||drag.bt!==bt) return;
    const d=drag; drag=null; if(!d.moved) return;
    suppressClick=true; setTimeout(()=>suppressClick=false,350);
    const dy=ev.clientY-d.y0, br=$('board').getBoundingClientRect(), overBoard=ev.clientY<br.bottom&&ev.clientY>br.top-40;
    const s0=d.samples[0], s1=d.samples[d.samples.length-1], speed=Math.hypot(s1[1]-s0[1],s1[2]-s0[2])/Math.max(1,s1[0]-s0[0]);
    if(ev.type==='pointercancel'||pending||G.phase!=='play'||G.turn!==me||(dy>-60&&!overBoard)){ bt.classList.remove('drag'); bt.style.transform=d.base; return; } // not a throw: snap back
    const side=d.moves.length===1?d.moves[0].side:(boardVertical?(ev.clientY<br.top+br.height/2?'L':'R'):(ev.clientX<br.left+br.width/2?'L':'R'));
    const t=G.hands[me][d.i]; if(!t) return;
    handSrc=bt.getBoundingClientRect(); pendingTile=tkey(t); bt.style.opacity='0'; selKey=null;
    myAct({k:'play',t,side,slam:speed>1.4});
  };
}
function render(){
  if(!G){ $('board').innerHTML=''; $('hand').innerHTML=''; ['s1','s2','s3'].forEach(i=>$(i).innerHTML=''); $('status').textContent=''; $('actions').innerHTML=''; $('log').textContent=''; renderHeader(); return; }
  const spectator=me<0; if(spectator) me=0;
  renderHeader();
  for(const d of [1,2,3]){
    const p=seatAt(d), el=$('s'+d), n=G.hands[p].length;
    el.className='seat '+(TEAM(p)===TEAM(me)?'t0':'t1');
    const active=(G.phase==='play'&&G.turn===p)||(G.phase==='give'&&G.giver===p);
    el.classList.toggle('active',active);
    const bot=NET&&G.ctrl[p]==='b'?' 🤖':'';
    el.innerHTML=`<span class="nm">${esc(G.names[p])}${bot}</span>${stackHTML(d,n)}<span class="cnt">${n}</span>${G.flags[p]?`<span class="tag">${G.flags[p]}</span>`:''}`;
  }
  renderBoard();
  if(G.round===animPrev.round&&G.line.length===animPrev.len+1&&animPrev.turn!==null) animatePlay(animPrev.turn,!!G.slam);
  animPrev={len:G.line.length,round:G.round,turn:G.turn};
  // turn popup + start of the local turn clock whenever the turn changes
  const tk=G.phase==='play'?`p${G.round}.${G.turn}.${G.line.length}.${G.passes}`:G.phase==='give'?`g${G.round}.${G.giver}.${G.line.length}`:null;
  if(tk&&tk!==lastToast){
    lastToast=tk; turnStart=Date.now();
    if(G.phase==='play') showToast(G.turn===me&&!spectator?'Your turn':`${G.names[G.turn]}'s turn`,TEAM(G.turn)===TEAM(me)?'us':'them');
    else if(false) showToast(G.giver===me&&!spectator?`You give a tile to ${G.names[G.receiver]}`:`${G.names[G.giver]} gives a tile to ${G.receiver===me&&!spectator?'you':G.names[G.receiver]}`,TEAM(G.giver)===TEAM(me)?'us':'them');
  }
  tickTimer();
  const st=$('status'),ac=$('actions'); ac.innerHTML=''; let msg='';
  const myTurn=!spectator&&G.phase==='play'&&G.turn===me, myGive=!spectator&&G.phase==='give'&&G.giver===me;
  const myMoves=myTurn?legal(me):[];
  const hand=spectator?[]:G.hands[me];
  if(!myTurn&&!myGive) selKey=null;
  let selIdx=selKey?hand.findIndex(t=>tkey(t)===selKey):-1; if(selIdx<0) selKey=null;
  if(pending) msg='Sending…';
  else if(G.phase==='play'){
    if(myTurn){
      if(myMoves.length){
        msg=selIdx<0?'Your turn — tap a highlighted tile.':'Tap again to play, or pick a side.';
        if(selIdx>=0) myMoves.filter(m=>m.i===selIdx).forEach(m=>{
          const bt=document.createElement('button'); bt.className='btn';
          bt.textContent=!G.line.length?'Play':(m.side==='L'?`${boardVertical?'▲':'◀'} Play on ${G.L}`:`Play on ${G.R} ${boardVertical?'▼':'▶'}`);
          bt.onclick=()=>myAct({k:'play',t:hand[selIdx],side:m.side}); ac.appendChild(bt);
        });
      } else msg=isTeam()?`You can't play — ${esc(G.names[(me+3)%4])} will give you a tile.`:`You can't play — passing.`;
    } else msg=`${nm(G.turn)}'s turn…`;
  } else if(G.phase==='give'){
    if(myGive){
      msg=`${nm(G.receiver)} can't play. Choose a tile to give them.`;
      if(selIdx>=0){ const bt=document.createElement('button'); bt.className='btn'; const t=hand[selIdx];
        bt.textContent=`Give ${t[0]}/${t[1]} to ${nm(G.receiver)}${hand.length===1?' (ends round)':''}`;
        bt.onclick=()=>myAct({k:'give',t}); ac.appendChild(bt); }
    } else msg=`${nm(G.receiver)} can't play — ${nm(G.giver)} is choosing a tile to give.`;
  }
  if(spectator) msg='Table is full — you are watching. '+msg;
  st.textContent=msg;
  $('log').textContent=G.log.length?G.log[G.log.length-1]:'';
  // my hand (fanned arch)
  const hd=$('hand'); hd.innerHTML='';
  const playable=new Set(myMoves.map(m=>m.i));
  if(!pending) pendingTile=null;
  const W=hd.clientWidth||360,n=hand.length,TW=W>=380?44:40;
  const spacing=n>1?Math.min(TW+4,(W-TW-64)/(n-1)):0, half=(n-1)/2||1;
  hand.forEach((t,i)=>{
    const bt=document.createElement('button'); bt.className='ht';
    const c=i-(n-1)/2,k=c/half, ang=k*Math.min(22,n*3.2), y=k*k*14-(selIdx===i?20:0);
    bt.style.left=`calc(50% + ${c*spacing-TW/2}px)`; bt.style.width=TW+'px'; bt.style.height=2*TW+'px'; bt.style.transform=`translateY(${y}px) rotate(${ang}deg)`; bt.style.zIndex=i+1;
    if(myTurn) bt.classList.add(playable.has(i)?'ok':'dim');
    if(selIdx===i) bt.classList.add('sel');
    if(G.recv&&G.recv.seat===me&&tkey(G.recv.tile)===tkey(t)) bt.classList.add('new');
    bt.innerHTML=tileSVG(t[0],t[1],true,TW); bt.setAttribute('aria-label',`${t[0]} ${t[1]}`);
    bt.onclick=e=>{ if(suppressClick) return; handSrc=e.currentTarget.getBoundingClientRect(); onHandTap(i); };
    bt.onpointerdown=e=>startDrag(e,bt,i);
    if(pending&&pendingTile===tkey(t)) bt.style.opacity='0';
    hd.appendChild(bt);
  });
  hd.style.boxShadow=(myTurn||myGive)?'inset 0 3px 0 var(--us)':'none';
  fxCheck();
  renderOverlay();
  if(spectator) me=-1;
}
function onHandTap(i){
  if(pending||!G||me<0) return;
  const t=G.hands[me][i], k=tkey(t);
  if(G.phase==='give'&&G.giver===me){ selKey=selKey===k?null:k; render(); return; }
  if(G.phase!=='play'||G.turn!==me) return;
  const moves=legal(me).filter(m=>m.i===i); if(!moves.length) return;
  if(selKey===k&&moves.length===1){ myAct({k:'play',t,side:moves[0].side}); return; }
  selKey=k; render();
}
function renderHeader(){
  const my=TEAM(Math.max(me,0));
  $('scUs').textContent=G?G.scores[my]:0; $('scThem').textContent=G?G.scores[1-my]:0;
  const ou=$('opUs'),ot=$('opThem'), oU=G&&G.open[my], oT=G&&G.open[1-my];
  ou.textContent=oU?'open':'closed'; ou.className='badge'+(oU?' open':'');
  ot.textContent=oT?'open':'closed'; ot.className='badge'+(oT?' open':'');
  ou.style.display=ot.style.display=isTeam()?'':'none';
  $('rnd').textContent=G?'Round '+G.round:'Dominoes';
  if(G&&G.mara) $('modeLab').innerHTML=`Marathon (${isTeam()?'Team rules':'Normal'})<br>Limit ${G.mara.limit}`; else $('modeLab').textContent=(isTeam()?'Team rules':'Normal rules')+(NET?`, table ${NET.code}`:'');
  $('modeBtn').textContent=NET?'Leave table':'Restart or quit';
  $('speedBtn').style.display=engine()?'':'none';
}
function handsHTML(T){
  let s=''; const my=TEAM(Math.max(me,0));
  [my,1-my].forEach(team=>{
    s+=`<h3 style="color:${team===my?'var(--us)':'var(--them)'}">${team===my?'Your team':'Other team'} — ${T[team]} in hand</h3>`;
    [team,team+2].forEach(p=>{
      s+=`<div class="rrow"><span>${nmH(p)}</span><span>${sumHand(G.hands[p])}</span></div>
      <div class="rhand">${G.hands[p].length?G.hands[p].map(t=>tileSVG(t[0],t[1],false,14)).join(''):'<span class="cnt">no tiles</span>'}</div>`;
    });
  });
  return s;
}
// the line under a locked round: who wins, who locked it and who starts next
function lockNote(r){
  const who=nmH(r.tie?r.locker:r.starter);
  if(r.tie) return G.useSixSix?`Equal totals, so the round is replayed. The 6/6 holder starts again.`:`Equal totals, so the round is replayed. ${who} locked it and starts again.`;
  const my=TEAM(Math.max(me,0)), sc=r.w===my?`The other team gets +${r.awarded}.`:`Your team gets +${r.awarded}.`;
  if(r.over) return `The lower total wins. ${sc} ${r.w===my?'The other team':'Your team'} reached ${G.scores[r.l]}, so ${r.w===my?'your team wins':'the other team wins'}.`;
  return `The lower total wins. ${sc} ${who} locked it and starts the next round.`;
}
function renderOverlay(){
  const m=$('modal');
  if(!G||(G.phase!=='declare'&&G.phase!=='roundEnd')){ m.classList.remove('show'); return; }
  if(G.phase==='roundEnd'&&Date.now()<overlayHoldUntil){ m.classList.remove('show'); return; }
  const r=G.result, my=TEAM(Math.max(me,0)), canAdv=engine()||me>=0;
  let h='', btn='';
  if(G.phase==='declare'){
    const five=['zero','one','two','three','four','five','six','seven'][r.c]||r.c;
    h=`<h2>Reshuffle!</h2><p><b>${nmH(r.p)}</b> ${r.p===me?'have':'has'} ${five} tiles with a <b>${r.n}</b>.</p>
      <div class="rhand">${G.hands[r.p].map(t=>`<span class="${t[0]===r.n||t[1]===r.n?'hit':'miss'}">${tileSVG(t[0],t[1],true,18)}</span>`).join('')}</div><p>Everyone gets new tiles.</p>`;
    btn='Redeal';
  } else {
    const M=G.mara, teamTiles=t=>[...G.hands[t],...G.hands[t+2]];
    const tilesHTML=ts=>ts.length?ts.map(t=>tileSVG(t[0],t[1],true,24)).join(''):'<span class="muted">No tiles left</span>';
    const won=!r.tie&&r.w===my, what=r.over&&!M?'game':'round';
    const player=p=>`<div class="lk"><div class="lk-top"><span>${nmH(p)}</span><b>${sumHand(G.hands[p])}</b></div><div class="re-tiles sm">${tilesHTML(G.hands[p])}</div></div>`;
    // the score that changed: before + this round = now
    const lim=M?(r.gameWon||M.limit):TARGET;
    const scoreLine=()=>{ if(r.tie) return ''; const t=r.l, now=G.scores[t], prev=now-r.awarded;
      return `<div class="sline ${t===my?'mine':''}"><span>${t===my?'Your score':'Their score'}</span><b>${prev} + ${r.awarded} = ${now}</b><small>limit ${lim}</small></div>`
        +(r.stayed?`<p class="re-lab">${t===my?'Your':'Their'} count isn't open yet: ${r.pts} is under 20, so it doesn't count.</p>`:''); };
    let head=r.tie?'Locked round, tied':won?`Your team won the ${r.type==='locked'?'locked ':''}${what}`:`Your team lost the ${r.type==='locked'?'locked ':''}${what}`;
    if(M&&r.runOver) head='Run over';
    h=`<div class="re"><h2 class="re-head ${r.tie?'tie':won?'won':'lost'}">${head}</h2>`;
    if(r.type==='locked'){
      // locked: both teams' tiles and totals, the lower total wins
      const block=(t,label)=>`<div class="lk ${!r.tie&&r.w===t?'win':''}"><div class="lk-top"><span>${label}</span><b>${r.T[t]}</b></div><div class="re-tiles sm">${tilesHTML(teamTiles(t))}</div></div>`;
      h+=`${block(my,'Your team')}${block(1-my,'Other team')}<p class="re-lab">${lockNote(r)}</p>${scoreLine()}`;
    } else {
      // normal finish: the losing team's tiles, under each player's name
      const shown=r.l;
      h+=`<p class="re-lab">${won?'Their tiles':'Your tiles'}</p>${player(shown)}${player(shown+2)}${scoreLine()}`;
    }
    if(r.over&&!M) h+=`<p class="re-lab">${won?`The other team reached ${G.scores[r.l]}, so your team wins.`:`Your team reached ${G.scores[r.l]}, so the other team wins.`}</p>`;
    if(M&&r.gameWon) h+=`<p class="re-lab gold">They passed ${r.gameWon}: that's game ${M.games} won. The limit is now ${M.limit}.</p>`;
    if(M&&r.runOver){
      const tiles=M.rounds.reduce((n,r)=>n+r.items.length-(r.pick!=null?1:0),0)+G.line.length;
      const map=maraMapHTML(300,180); if(map) h+=`<p class="re-lab">Your path</p><div class="mmapw">${map}</div>`;
      h+=`<div class="mstats"><div><b>${M.wins}</b><span>rounds won</span></div><div><b>${M.games}</b><span>games won</span></div><div><b>${tiles}</b><span>tiles in your path</span></div></div>
        <p class="re-lab">${r.newBest?'New best run!':`Best run: ${M.best} rounds`}</p>`;
    }
    h+='</div>';
    btn=r.tie?'Replay round':M&&r.runOver?'New marathon':r.over?'New game':'Next round';
    if(M&&r.maraWin){
      // pick the end the next round grows from
      const e=maraEnds();
      const map=maraMapHTML(300,170); if(map) h+=`<div class="mmapw">${map}</div>`;
      h+=`<p class="pickq">Start the next round from</p><div class="mpick">
        <button class="btn" data-pick="L">${e.L}<small>open on ${G.L}</small></button>
        <button class="btn" data-pick="R">${e.R}<small>open on ${G.R}</small></button></div><div class="center"><button class="hlink" id="ovMenu">Menu</button></div>`;
      $('modalCard').innerHTML=h; m.classList.add('show');
      $('modalCard').querySelectorAll('[data-pick]').forEach(x=>x.onclick=()=>myAct({k:'next',pick:x.dataset.pick}));
      $('ovMenu').onclick=()=>openMenu('ingame');
      return;
    }
    if(M&&r.runOver){
      h+=`<div class="col center"><button class="btn" id="advBtn">New marathon</button><button class="btn alt" id="homeBtn">Home</button></div>`;
      $('modalCard').innerHTML=h; m.classList.add('show');
      $('advBtn').onclick=()=>myAct({k:'next'}); $('homeBtn').onclick=()=>menuAction('home');
      return;
    }
  }
  const over=G.phase==='roundEnd'&&G.result&&G.result.over;
  h+=`<div class="center ovbtns">${canAdv?`<button class="btn" id="advBtn" ${pending?'disabled':''}>${btn}</button>`:'<span class="muted">Waiting for players…</span>'}${over&&!NET?'<button class="btn alt" id="homeBtn">Home</button>':''}</div>
    <div class="center"><button class="hlink" id="ovMenu">Menu</button></div>`;
  $('modalCard').innerHTML=h; m.classList.add('show');
  const b=$('advBtn'); if(b) b.onclick=()=>myAct({k:'next'});
  const hb=$('homeBtn'); if(hb) hb.onclick=()=>menuAction('home');
  $('ovMenu').onclick=()=>openMenu('ingame');
}


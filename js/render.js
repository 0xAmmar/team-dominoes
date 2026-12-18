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
/* Marathon board: one table that keeps growing (js/maralayout.js has the rules of the layout).
   The layout lives outside G. It is fed each new tile as it appears in G.line, and it is drawn into a
   board that stays in the page, so the view can glide to follow the round instead of jumping. */
let MLAY=null; const MU=24;
function maraNew(M){ const L=new MaraLayout(); L.id=M.id; L.rd=null; return L; }
// the room on the table for tiles (the board minus the space kept for the seats and the status area)
function boardSize(){ const b=$('board'),cs=getComputedStyle(b);
  return [Math.max(140,b.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)-2),Math.max(100,b.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)-2)]; }
function maraSync(){
  const M=G&&G.mara; if(!M) return null;
  if(!M.id) M.id=Date.now()+Math.random();
  if(!MLAY||MLAY.id!==M.id) MLAY=maraNew(M);
  let L=MLAY;
  if(!G.line.length){ if(L.tiles.length&&M.step===0) L=MLAY=maraNew(M); return L; }   // round 1 not opened yet, or being replayed
  const key=M.step+':'+G.deal;
  if(!L.rd||L.rd.key!==key){
    let J=null;
    if(L.rd&&M.step>0){ if(L.rd.step===M.step){ L.resetRound(); J=L.rd.J; } else J=M.nextJ; }   // a tied round is replayed from the same tile
    if(J==null||!L.tiles[J]){ if(L.tiles.length) L=MLAY=maraNew(M); const t0=G.line[G.anchor]; J=L.open(t0[0],t0[1]); }
    const [W,H]=boardSize(), u=Math.max(14,Math.min(26,Math.sqrt(W*H/360)));   // one round has to fit one screen at a readable size
    L.Wf=2*Math.max(6,Math.floor(W/u-1)); L.Hf=2*Math.max(6,Math.floor(H/u-1));
    L.rd={key,step:M.step,J,arms:L.startRound(J),styles:[maraStyle(),maraStyle()],n:[0,0],last:J}; L._ends=null;
  }
  const rd=L.rd,a=G.anchor,sz=G.hands.map(h=>h.length),tot=sz.reduce((x,y)=>x+y,0),mn=Math.min(...sz);
  const put=(i,pm,po)=>{ let r; try{ r=L.place(rd.arms[i],rd.arms[1-i],pm,po,mn===0?0:Math.max(0,tot-3),mn<=2,rd.styles[i]); }catch(e){ r=L.force(rd.arms[i],pm,po); }
    rd.styles[i].note(r.mv); rd.n[i]++; rd.last=rd.arms[i].tile; L._ends=null; };
  while(rd.n[0]<a){ const t=G.line[a-rd.n[0]-1]; put(0,t[1],t[0]); }
  while(rd.n[1]<G.line.length-1-a){ const t=G.line[a+rd.n[1]+1]; put(1,t[0],t[1]); }
  return L;
}
// which way each end lies from the other one (for the buttons)
function maraDirs(L){
  const A=L.tiles[L.rd.arms[0].tile],B=L.tiles[L.rd.arms[1].tile],ax=A.x0+A.x1,ay=A.y0+A.y1,bx=B.x0+B.x1,by=B.y0+B.y1;
  return A===B?['one','other']:Math.abs(ax-bx)>=Math.abs(ay-by)?(ax<bx?['left','right']:['right','left']):(ay<by?['top','bottom']:['bottom','top']);
}
const MARROW={left:'◀',right:'▶',top:'▲',bottom:'▼',one:'',other:''};
// arrow shown on a "Play on N" button: where that end of the line is, seen from the other end
function endArrow(side){
  if(G.mara&&MLAY&&MLAY.rd) return MARROW[maraDirs(MLAY)[side==='L'?0:1]];
  const e=BS&&BS.ends; if(!e||!e.L||!e.R) return side==='L'?(boardVertical?'▲':'◀'):(boardVertical?'▼':'▶');
  const dx=e.R.x-e.L.x,dy=e.R.y-e.L.y,l=Math.abs(dx)>=Math.abs(dy)?(dx>=0?'left':'right'):(dy>=0?'top':'bottom');
  return MARROW[side==='L'?l:{left:'right',right:'left',top:'bottom',bottom:'top'}[l]];
}
// the end nearest to a point on screen (for a tile thrown onto the board that fits both ends)
function sideAt(x,y){
  let best='R',bd=1e9; for(const k of ['L','R']){ const e=document.querySelector(`#board .end[data-side="${k}"]`); if(!e) continue; const r=e.getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-x,r.top+r.height/2-y); if(d<bd){bd=d;best=k;} }
  return best;
}
// The two ends of the finished round: where they are, and whether the next round has room to start there.
function maraEnds(){
  const L=maraSync(); if(!L||!L.rd) return null; if(L._ends) return L._ends;
  const d=maraDirs(L),ids=L.rd.arms.map(a=>a.tile); let good=ids.map(id=>L.endGood(id)); if(ids[0]===ids[1]) good[1]=good[0];
  const mk=i=>({id:ids[i],tile:L.tiles[ids[i]],good:good[i],dir:d[i],label:t('end_'+d[i])});
  return L._ends={L:mk(0),R:mk(1),any:good[0]||good[1]};
}
function maraContinue(pick){
  const M=G.mara,L=maraSync(),e=maraEnds();
  if(!L||!e){ const t0=pick==='R'?G.line[G.line.length-1]:G.line[0]; M.open=[t0[0],t0[1]]; M.nextJ=null; M.step++; return; }
  const x=pick==='R'?e.R:e.L; let J=x.id;
  if(!x.good) J=L.hop(J);   // no room at this end: the round starts on a fresh patch next to it
  const T=L.tiles[J]; M.nextJ=J; M.open=[T.n0,T.n1]; M.step++; L._ends=null;
}
// The table as a small map: the whole of it on the run-over screen, the finished round and its
// surroundings (with the two ends in gold) when picking where to go next.
function maraMapHTML(maxW,maxH){
  const L=maraSync(); if(!L||L.tiles.length<2||!L.all) return '';
  const e=G.result&&G.result.maraWin?maraEnds():null,ends=e?[e.L.id,e.R.id]:[],B=e&&L.bbox?L.bbox:L.all,m=e?8:2;
  const x0=B.x0-m,y0=B.y0-m,w=B.x1-B.x0+2*m,h=B.y1-B.y0+2*m,sc=Math.min(maxW/w,maxH/h,5),X=v=>((v-x0)*sc).toFixed(1),Y=v=>((v-y0)*sc).toFixed(1);
  let s=`<svg class="mmap" width="${Math.round(w*sc)}" height="${Math.round(h*sc)}" viewBox="0 0 ${(w*sc).toFixed(1)} ${(h*sc).toFixed(1)}">`;
  for(const l of L.links){ const a=L.tiles[l.from],b=L.tiles[l.to]; s+=`<line x1="${X((a.x0+a.x1)/2)}" y1="${Y((a.y0+a.y1)/2)}" x2="${X((b.x0+b.x1)/2)}" y2="${Y((b.y0+b.y1)/2)}" stroke="#f2c14e" stroke-width="1.2" stroke-dasharray="3 3"/>`; }
  for(const k of L.tiles){ if(k.x1<x0||k.y1<y0||k.x0>x0+w||k.y0>y0+h) continue; const end=ends.includes(k.id);
    s+=`<rect x="${X(k.x0)}" y="${Y(k.y0)}" width="${Math.max(1,(k.x1-k.x0)*sc-.6).toFixed(1)}" height="${Math.max(1,(k.y1-k.y0)*sc-.6).toFixed(1)}" rx="${(sc*.5).toFixed(1)}" fill="${end?'#f2c14e':'#efe7d2'}" opacity="${end||k.round===L.round?1:.5}"/>`; }
  return s+'</svg>';
}
function renderMaraBoard(){
  const b=$('board'),L=maraSync(),rd=L.rd,U=MU,[W,H]=boardSize();
  let g=b.querySelector('.bgrid.mara');
  if(!g||g._lay!==L||g._n>L.tiles.length){ b.innerHTML='<div class="bgrid mara"><div class="mwrap"><div class="mtiles"></div><div class="mextra"></div></div></div>'; g=b.firstChild; g._lay=L; g._n=0; g._fresh=true; }
  g.style.width=W+'px'; g.style.height=H+'px';
  const wrap=g.firstChild,tl=wrap.firstChild,ex=wrap.lastChild,over=G.phase==='roundEnd';
  for(let i=g._n;i<L.tiles.length;i++){ const k=L.tiles[i],e=document.createElement('span');
    e.style.cssText=`left:${k.x0/2*U}px;top:${k.y0/2*U}px;width:${(k.x1-k.x0)/2*U}px;height:${(k.y1-k.y0)/2*U}px`; e.innerHTML=tileSVG(k.a,k.b,k.vert,U); tl.appendChild(e); }
  g._n=L.tiles.length;
  const played=rd.n[0]+rd.n[1]>0;
  const bb=L.bbox,fx=L.Wf,fy=L.Hf;   // tiles far from the round in play are not drawn until the view pulls back
  for(let i=0;i<g._n;i++){ const k=L.tiles[i],far=!over&&(k.x1<bb.x0-fx||k.x0>bb.x1+fx||k.y1<bb.y0-fy||k.y0>bb.y1+fy);
    const c='bt'+(far?' far':'')+(!over&&k.round<L.round&&i!==rd.J?' old':'')+(i===rd.J&&G.mara.step?' joined':'')+(played&&i===rd.last?' last':''); if(tl.children[i].className!==c) tl.children[i].className=c; }
  // open-end markers, the dotted links of any hops, and the area the view has to show
  let x='',box=over?{...L.all}:{...L.bbox};
  if(!over) rd.arms.forEach((arm,i)=>{ const c=L.cands(L.ports(arm))[0]; if(!c) return;
    x+=`<span class="end" data-side="${i?'R':'L'}" title="Open end" style="left:${c.c1x/2*U}px;top:${c.c1y/2*U}px;width:${U}px;height:${U}px">${arm.num}</span>`;
    box.x0=Math.min(box.x0,c.c1x); box.y0=Math.min(box.y0,c.c1y); box.x1=Math.max(box.x1,c.c1x+2); box.y1=Math.max(box.y1,c.c1y+2); });
  for(const l of L.links){ const p=L.tiles[l.from],q=L.tiles[l.to],x0=(p.x0+p.x1)/4*U,y0=(p.y0+p.y1)/4*U,dx=(q.x0+q.x1)/4*U-x0,dy=(q.y0+q.y1)/4*U-y0;
    x+=`<span class="mlink" style="left:${x0}px;top:${y0}px;width:${Math.hypot(dx,dy)}px;transform:rotate(${Math.atan2(dy,dx)}rad)"></span>`; }
  ex.innerHTML=x;
  const u=Math.min(30,W/((box.x1-box.x0)/2+1.2),H/((box.y1-box.y0)/2+1.2)),tx=W/2-(box.x0+box.x1)/4*u,ty=H/2-(box.y0+box.y1)/4*u;
  if(g._fresh) wrap.style.transition='none';
  wrap.style.transform=`translate(${tx}px,${ty}px) scale(${u/U})`;
  if(g._fresh){ void wrap.offsetWidth; wrap.style.transition=''; g._fresh=false; }
  // where the newest tile will be once the view has settled (the flying tile aims there)
  const k=L.tiles[rd.last],gr=g.getBoundingClientRect();
  tl.children[rd.last]._rect={left:gr.left+tx+k.x0/2*u,top:gr.top+ty+k.y0/2*u,width:(k.x1-k.x0)/2*u,height:(k.y1-k.y0)/2*u};
}
/* Keep the board clear of the seats and the status area on every screen size. The space kept for them
   is at least what they take at their largest (active seat, Play buttons showing), so it does not
   change while a round is played and the table stays the same size. */
function fitBoardPad(){
  const b=$('board'), w=id=>{const e=$(id);return e&&e.innerHTML?e.offsetWidth:0}, h=id=>{const e=$(id);return e&&e.innerHTML?e.offsetHeight:0};
  const side=Math.max(44,w('s1')+8,w('s3')+8), top=Math.max(34,h('s2')+8), hud=$('hud'), bot=Math.max(50,(hud?hud.offsetHeight:0)+6);
  b.style.padding=`${top}px ${side}px ${bot}px`;
}
/* Ordinary rounds. The frame of the round (tile size, where the line turns: js/snake.js) is settled when
   the first tile goes down and kept until the round ends, so tiles stay where they were put. The tiles are
   drawn into a layer that stays in the page: in the rare round that outgrows the table, the whole chain
   glides over as one piece. */
let BS=null;   // this round on the table: its frame, where it is looked at from, where its ends are
function renderBoard(){
  const b=$('board'); fitBoardPad();
  if(G&&G.mara&&G.line.length){ BS=null; renderMaraBoard(); return; }
  if(!G||!G.line.length){ BS=null; b.innerHTML=`<div class="empty">${G&&G.phase==='play'?(G.turn===me?t(G.useSixSix?'open_you66':'open_you'):t(G.useSixSix?'open_66':'open_any',{n:nmH(G.turn)})):''}</div>`; return; }
  const n=G.line.length,a0=G.line[Math.min(Math.max(Number.isInteger(G.anchor)?G.anchor:Math.floor(n/2),0),n-1)];   // the opening tile
  const key=[G.round,G.deal,innerWidth,innerHeight].join(':'); let [W,H]=boardSize(), g=b.querySelector('.bgrid.st');
  // same round, same screen: keep the frame (a pixel or two of difference in the measured room must not re-lay the table)
  if(BS&&g&&g._bs===BS&&BS.key===key&&n>=BS.n&&Math.abs(W-BS.W)<24&&Math.abs(H-BS.H)<24){ W=BS.W; H=BS.H; }
  else { b.innerHTML='<div class="bgrid st"><div class="bwrap"></div></div>'; g=b.firstChild; BS=g._bs={key,W,H,view:null,fresh:true}; g.style.width=W+'px'; g.style.height=H+'px'; }
  BS.n=n;
  const F=snakeFrame(W,H,a0[0]===a0[1]),u=F.u,V=boardVertical=F.vertical,lay=snakeLayout(G.line,G.anchor,F),v=BS.view=snakeView(F,lay,BS.view),wrap=g.firstChild;
  let s='',last=null; BS.ends={};
  for(const it of lay.items){
    const [x,y,w,h]=V?[it.y,it.x,it.h,it.w]:[it.x,it.y,it.w,it.h], st=`left:${x*u}px;top:${y*u}px;width:${w*u}px;height:${h*u}px`;
    if(it.chip){ BS.ends[it.chip]={x,y}; s+=`<span class="end" data-side="${it.chip}" style="${st}" title="Open end">${it.chip==='R'?G.R:G.L}</span>`; }
    else { if(it.k===G.lastIdx) last=[x,y,w,h]; s+=`<span class="bt${it.k===G.lastIdx?' last':''}" style="${st}">${tileSVG(it.a,it.b,V?!it.v:it.v,u)}</span>`; }
  }
  wrap.innerHTML=s;
  // the view: columns centred along the table, lane coordinate v.c in the middle across it
  const k=u*v.s,al=((V?H:W)-F.Wn*k)/2,ac=(V?W:H)/2-v.c*k,fix=q=>v.s===1?Math.round(q):q,tx=fix(V?ac:al),ty=fix(V?al:ac);
  // The layer is placed with left/top rather than a transform, so the tiles are drawn exactly as they always were
  // (iPhone Safari draws their shadows badly inside scaled layers). Only a zoomed-out table (rare) is scaled, and
  // then the tiles switch to plain shadows, as on the marathon board.
  if(BS.fresh) wrap.style.transition='none';
  wrap.style.left=tx+'px'; wrap.style.top=ty+'px'; wrap.style.transform=v.s===1?'':`scale(${v.s})`; g.classList.toggle('zoomed',v.s<1);
  if(BS.fresh){ void wrap.offsetWidth; wrap.style.transition=''; BS.fresh=false; }
  // where the newest tile is once the view has settled (the flying tile aims there)
  const le=wrap.querySelector('.last'); if(le&&last){ const gr=g.getBoundingClientRect(); le._rect={left:gr.left+tx+last[0]*k,top:gr.top+ty+last[1]*k,width:last[2]*k,height:last[3]*k}; }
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
  el.textContent='⏱ '+t('secs',{n:left}); el.className=left<=10?'urgent':'';
}
setInterval(tickTimer,500);
let boardVertical=false;   // set by renderBoard: true when the chain runs top-to-bottom (portrait)
let animPrev={len:0,round:0,turn:null},handSrc=null;
function animatePlay(p,slam){
  const dest=document.querySelector('#board .last'); if(!dest) return;
  const d=((p-me)%4+4)%4, src=d===0?(handSrc||$('hand')):$('s'+d); if(!src) return;
  const r0=src.getBoundingClientRect?src.getBoundingClientRect():src, r1=dest._rect||dest.getBoundingClientRect();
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
/* Slam: the tile hits the table hard: it squashes in, the board shakes and dust puffs out. */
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
    const side=d.moves.length===1?d.moves[0].side:sideAt(ev.clientX,ev.clientY);
    const t=G.hands[me][d.i]; if(!t) return;
    handSrc=bt.getBoundingClientRect(); pendingTile=tkey(t); bt.style.opacity='0'; selKey=null;
    myAct({k:'play',t,side,slam:speed>1.4});
  };
}
function render(){
  sfxCheck();
  if(!G){ $('board').innerHTML=''; $('hand').innerHTML=''; ['s1','s2','s3'].forEach(i=>$(i).innerHTML=''); $('status').textContent=''; $('actions').innerHTML=''; $('log').textContent=''; renderHeader(); return; }
  const spectator=me<0; if(spectator) me=0;
  renderHeader();
  for(const d of [1,2,3]){
    const p=seatAt(d), el=$('s'+d), n=G.hands[p].length;
    el.className='seat '+(TEAM(p)===TEAM(me)?'t0':'t1');
    const active=(G.phase==='play'&&G.turn===p)||(G.phase==='give'&&G.giver===p);
    el.classList.toggle('active',active);
    const bot=NET&&G.ctrl[p]==='b'?' 🤖':'';
    el.innerHTML=`<span class="nm">${nmH(p)}${bot}</span>${stackHTML(d,n)}<span class="cnt">${n}</span>${G.flags[p]?`<span class="tag">${t('f_'+G.flags[p])}</span>`:''}`;
  }
  $('hud').classList.toggle('net',!!NET);   // online games keep a line for the turn clock
  renderBoard();
  if(G.round===animPrev.round&&G.line.length===animPrev.len+1&&animPrev.turn!==null) animatePlay(animPrev.turn,!!G.slam);
  animPrev={len:G.line.length,round:G.round,turn:G.turn};
  // turn popup + start of the local turn clock whenever the turn changes
  const tk=G.phase==='play'?`p${G.round}.${G.turn}.${G.line.length}.${G.passes}`:G.phase==='give'?`g${G.round}.${G.giver}.${G.line.length}`:null;
  if(tk&&tk!==lastToast){
    lastToast=tk; turnStart=Date.now();
    if(G.phase==='play') showToast(G.turn===me&&!spectator?t('your_turn'):t('turn_of',{n:nm(G.turn)}),TEAM(G.turn)===TEAM(me)?'us':'them');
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
        msg=selIdx<0?t('st_tap'):t('st_again');
        if(selIdx>=0) myMoves.filter(m=>m.i===selIdx).forEach(m=>{
          const bt=document.createElement('button'); bt.className='btn';
          bt.textContent=!G.line.length?t('play'):(m.side==='L'?`${endArrow('L')} ${t('play_on',{n:G.L})}`:`${t('play_on',{n:G.R})} ${endArrow('R')}`).trim();
          bt.onclick=()=>myAct({k:'play',t:hand[selIdx],side:m.side}); ac.appendChild(bt);
        });
      } else msg=isTeam()?t('st_willgive',{n:nmH((me+3)%4)}):t('st_pass');
    } else msg=t('st_turn',{n:nmH(G.turn)});
  } else if(G.phase==='give'){
    if(myGive){
      msg=t('st_choose_give',{n:nmH(G.receiver)});
      if(selIdx>=0){ const bt=document.createElement('button'); bt.className='btn'; const t=hand[selIdx];
        bt.textContent=window.t('give_btn',{t:t[0]+'/'+t[1],n:nm(G.receiver)})+(hand.length===1?window.t('ends_round'):'');
        bt.onclick=()=>myAct({k:'give',t}); ac.appendChild(bt); }
    } else msg=G.receiver===me&&!spectator?t('st_giving_you',{g:nmH(G.giver)}):t('st_giving',{r:nmH(G.receiver),g:nmH(G.giver)});
  }
  if(spectator) msg=t('spectator')+msg;
  st.textContent=msg;
  // Play / Give buttons take the place of the two lines of text; a status that needs two lines takes the place of the log line
  const hud=$('hud'); hud.classList.toggle('acting',ac.children.length>0); hud.classList.remove('long');
  for(const bt of ac.children) bt.classList.toggle('sm',bt.textContent.length>26);
  const lg=$('log'); lg.textContent=G.log.length?logText(G.log[G.log.length-1]):''; lg.style.fontSize='';
  hud.classList.toggle('long',st.offsetHeight>30);
  // The log line must stay readable without making the status area taller: with no status text above it (between
  // rounds) it may take two lines; otherwise it stays on one line, in the largest size that fits.
  hud.classList.toggle('nost',!msg);
  if(msg) for(const fs of [11.5,10.5]){ if(lg.scrollWidth<=lg.clientWidth+1) break; lg.style.fontSize=fs+'px'; }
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
  ou.textContent=oU?t('open'):t('closed'); ou.className='badge'+(oU?' open':'');
  ot.textContent=oT?t('open'):t('closed'); ot.className='badge'+(oT?' open':'');
  ou.style.display=ot.style.display=isTeam()?'':'none';
  $('rnd').textContent=G?t('round',{n:G.round}):t('dominoes');
  if(G&&G.mara) $('modeLab').innerHTML=`${t('mara_mode',{m:t(isTeam()?'mode_team':'mode_normal')})}<br>${t('limit',{n:G.mara.limit})}`; else $('modeLab').textContent=t(isTeam()?'mode_team':'mode_normal_long')+(NET?t('table_suffix',{c:NET.code}):'');
  $('modeBtn').textContent=NET?t('leave_table'):t('restart_quit');
  $('histBtn').textContent=t('hist_btn'); $('rulesBtn').textContent=t('rules_btn'); $('skinBtn').textContent=t('skins'); $('speedBtn').textContent=t('speed',{s:t('sp_'+SPEEDS[speedIx][0])}); $('soundBtn').textContent=t('sound',{s:t(soundOn?'snd_on':'snd_off')});
  $('labUs').textContent=t('us'); $('labThem').textContent=t('them');
  $('speedBtn').style.display=engine()?'':'none';
}
function handsHTML(T){
  let s=''; const my=TEAM(Math.max(me,0));
  [my,1-my].forEach(team=>{
    s+=`<h3 style="color:${team===my?'var(--us)':'var(--them)'}">${t('hands_h',{t:t(team===my?'your_team':'other_team'),n:T[team]})}</h3>`;
    [team,team+2].forEach(p=>{
      s+=`<div class="rrow"><span>${nmH(p)}</span><span>${sumHand(G.hands[p])}</span></div>
      <div class="rhand">${G.hands[p].length?G.hands[p].map(t=>tileSVG(t[0],t[1],false,14)).join(''):`<span class="cnt">${t('no_tiles_s')}</span>`}</div>`;
    });
  });
  return s;
}
// the line under a locked round: who wins, who locked it and who starts next
function lockNote(r){
  const p=r.tie?r.locker:r.starter, who=nmH(p), you=p===me;
  if(r.tie) return t('ln_tie',{n:who,you});
  const my=TEAM(Math.max(me,0)), sc=r.w===my?t('ln_other_gets',{n:r.awarded}):t('ln_you_get',{n:r.awarded});
  if(r.over) return t('ln_over',{sc,won:r.w===my,s:G.scores[r.l]});
  return t('ln_next',{sc,n:who,you});
}
function renderOverlay(){
  const m=$('modal');
  if(!G||(G.phase!=='declare'&&G.phase!=='roundEnd')){ m.classList.remove('show'); return; }
  if(G.phase==='roundEnd'&&Date.now()<overlayHoldUntil){ m.classList.remove('show'); return; }
  const r=G.result, my=TEAM(Math.max(me,0)), canAdv=engine()||me>=0;
  let h='', btn='';
  if(G.phase==='declare'){
    h=`<h2>${t('rs_title')}</h2><p>${t('rs_has',{p:nmH(r.p),you:r.p===me,c:r.c,n:r.n})}</p>
      <div class="rhand">${G.hands[r.p].map(t=>`<span class="${t[0]===r.n||t[1]===r.n?'hit':'miss'}">${tileSVG(t[0],t[1],true,18)}</span>`).join('')}</div><p>${t('rs_new')}</p>`;
    btn=t('redeal');
  } else {
    const M=G.mara, teamTiles=t=>[...G.hands[t],...G.hands[t+2]];
    const tilesHTML=ts=>ts.length?ts.map(t=>tileSVG(t[0],t[1],true,24)).join(''):`<span class="muted">${t('no_tiles')}</span>`;
    const won=!r.tie&&r.w===my, what=r.over&&!M?'game':'round';
    const player=p=>`<div class="lk"><div class="lk-top"><span>${nmH(p)}</span><b>${sumHand(G.hands[p])}</b></div><div class="re-tiles sm">${tilesHTML(G.hands[p])}</div></div>`;
    // the score that changed: before + this round = now
    const lim=M?(r.gameWon||M.limit):TARGET;
    const scoreLine=()=>{ if(r.tie) return ''; const t=r.l, now=G.scores[t], prev=now-r.awarded;
      return `<div class="sline ${t===my?'mine':''}"><span>${window.t(t===my?'your_score':'their_score')}</span><b dir="ltr">${prev} + ${r.awarded} = ${now}</b><small>${window.t('limit_lc',{n:lim})}</small></div>`
        +(r.stayed?`<p class="re-lab">${window.t('stayed',{mine:t===my,pts:r.pts})}</p>`:''); };
    let head=r.tie?t('h_tied'):t(won?'h_won':'h_lost',{locked:r.type==='locked',game:what==='game'});
    if(M&&r.runOver) head=t('run_over');
    h=`<div class="re"><h2 class="re-head ${r.tie?'tie':won?'won':'lost'}">${head}</h2>`;
    if(r.type==='locked'){
      // locked: both teams' tiles and totals, the lower total wins
      const block=(t,label)=>`<div class="lk ${!r.tie&&r.w===t?'win':''}"><div class="lk-top"><span>${label}</span><b>${r.T[t]}</b></div><div class="re-tiles sm">${tilesHTML(teamTiles(t))}</div></div>`;
      h+=`${block(my,t('your_team'))}${block(1-my,t('other_team'))}<p class="re-lab">${lockNote(r)}</p>${scoreLine()}`;
    } else {
      // normal finish: the losing team's tiles, under each player's name
      const shown=r.l;
      h+=`<p class="re-lab">${won?t('their_tiles'):t('your_tiles')}</p>${player(shown)}${player(shown+2)}${scoreLine()}`;
    }
    if(r.over&&!M) h+=`<p class="re-lab">${t(won?'over_win':'over_lose',{n:G.scores[r.l]})}</p>`;
    if(M&&r.gameWon) h+=`<p class="re-lab gold">${t('game_won_note',{p:r.gameWon,g:M.games,l:M.limit})}</p>`;
    if(M&&r.runOver){
      const tiles=MLAY?MLAY.tiles.length:G.line.length;
      const map=maraMapHTML(300,180); if(map) h+=`<p class="re-lab">${t('your_path')}</p><div class="mmapw">${map}</div>`;
      h+=`<div class="mstats"><div><b>${M.wins}</b><span>${t('st_rounds')}</span></div><div><b>${M.games}</b><span>${t('st_games')}</span></div><div><b>${tiles}</b><span>${t('st_tiles')}</span></div></div>
        <p class="re-lab">${r.newBest?t('new_best'):t('best',{n:M.best})}</p>`;
    }
    h+='</div>';
    btn=t(r.tie?'replay':M&&r.runOver?'new_mara':r.over?'new_game':'next_round');
    if(M&&r.maraWin){
      // pick the end the next round grows from
      const e=maraEnds(), pb=(k,x)=>`<button class="btn" data-pick="${k}" ${e.any&&!x.good?'disabled':''}>${x.label}<small>${e.any&&!x.good?t('no_room'):t('open_on',{n:x.tile.n0+'/'+x.tile.n1})}</small></button>`;   // an end with no room around it can't be picked
      const ord=(e.L.dir==='right'||e.L.dir==='bottom')?['R','L']:['L','R']; if(isAR()&&(e.L.dir==='left'||e.L.dir==='right')) ord.reverse();   // the left end's button sits on the left
      const map=maraMapHTML(300,170); if(map) h+=`<div class="mmapw">${map}</div>`;
      h+=`<p class="pickq">${t('start_from')}</p><div class="mpick">
        ${ord.map(k=>pb(k,e[k])).join('')}</div><div class="center"><button class="hlink" id="ovMenu">${t('menu')}</button></div>`;
      $('modalCard').innerHTML=h; m.classList.add('show');
      $('modalCard').querySelectorAll('[data-pick]').forEach(x=>x.onclick=()=>myAct({k:'next',pick:x.dataset.pick}));
      $('ovMenu').onclick=()=>openMenu('ingame');
      return;
    }
    if(M&&r.runOver){
      h+=`<div class="col center"><button class="btn" id="advBtn">${t('new_mara')}</button><button class="btn alt" id="homeBtn">${t('home')}</button></div>`;
      $('modalCard').innerHTML=h; m.classList.add('show');
      $('advBtn').onclick=()=>myAct({k:'next'}); $('homeBtn').onclick=()=>menuAction('home');
      return;
    }
  }
  const over=G.phase==='roundEnd'&&G.result&&G.result.over;
  h+=`<div class="center ovbtns">${canAdv?`<button class="btn" id="advBtn" ${pending?'disabled':''}>${btn}</button>`:`<span class="muted">${t('waiting_players')}</span>`}${over&&!NET?`<button class="btn alt" id="homeBtn">${t('home')}</button>`:''}</div>
    <div class="center"><button class="hlink" id="ovMenu">${t('menu')}</button></div>`;
  $('modalCard').innerHTML=h; m.classList.add('show');
  const b=$('advBtn'); if(b) b.onclick=()=>myAct({k:'next'});
  const hb=$('homeBtn'); if(hb) hb.onclick=()=>menuAction('home');
  $('ovMenu').onclick=()=>openMenu('ingame');
}


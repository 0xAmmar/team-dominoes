/* ================= comic pop-ups ================= */
const GIVE_WORDS=['NO MOVE!','STUCK!','PAY UP!','HAND IT OVER!','BLOCKED!'];
function starSVG(c1,c2){
  let pts='',pts2='';
  for(let i=0;i<36;i++){ const a=i*Math.PI/18, r1=i%2?100:150, r2=i%2?78:118;
    pts+=`${160+r1*Math.cos(a)},${160+r1*Math.sin(a)} `; pts2+=`${160+r2*Math.cos(a+.08)},${160+r2*Math.sin(a+.08)} `; }
  return `<svg class="star" viewBox="0 0 320 320"><polygon points="${pts}" fill="${c1}" stroke="#1b1035" stroke-width="6" stroke-linejoin="round"/><polygon points="${pts2}" fill="${c2}"/></svg>`;
}
function showBurst(big,small,{c1='#ff3d6e',c2='#ff9f1c',sh='#ff2e63',life=1.9,star=true}={}){
  const fx=$('fx'); const d=document.createElement('div'); d.className='burst';
  d.style.setProperty('--life',life+'s'); d.style.setProperty('--sh',sh);
  d.innerHTML=(star?starSVG(c1,c2):'')+`<div class="big">${esc(big)}</div>`+(small?`<div class="small">${esc(small)}</div>`:'');
  fx.innerHTML=''; fx.appendChild(d);
  const fit=()=>{ const big=d.querySelector('.big'); big.style.fontSize=''; const max=Math.min(window.innerWidth,720)*0.86, w=big.scrollWidth; if(w>max) big.style.fontSize=(62*max/w)+'px'; };
  fit(); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fit);
  setTimeout(()=>{ if(d.parentNode) d.remove(); },life*1000+50);
}
let fxSeen='', overlayHoldUntil=0;
function fxCheck(){
  if(!G) return;
  if(G.phase==='give'){
    const k=`g|${G.round}|${G.giver}|${G.receiver}|${G.passes}|${G.line.length}|${G.hands[G.receiver].length}`;
    if(k!==fxSeen){ fxSeen=k;
      const word=GIVE_WORDS[Math.floor(Math.random()*GIVE_WORDS.length)];
      const sub=G.receiver===me?`You can't play — ${nm(G.giver)} gives you a tile!`:G.giver===me?`${nm(G.receiver)} can't play — give them a tile!`:`${nm(G.receiver)} can't play — ${nm(G.giver)} gives a tile!`;
      showBurst(word,sub,{sh:'#7b2cff',star:false});
    }
  } else if(G.phase==='roundEnd'){
    const k=`r|${G.round}|${G.seq}`;
    if(k!==fxSeen){ fxSeen=k;
      const r=G.result, my=TEAM(Math.max(me,0));
      if(r&&r.over) showBurst('GAME OVER!',r.w===my?'Your team wins! 🏆':'The other team wins',{c1:r.w===my?'#22c55e':'#8b5cf6',c2:r.w===my?'#a3e635':'#38bdf8',sh:'#ff2e63',life:2.2});
      else showBurst('ROUND OVER!','',{c1:'#3b82f6',c2:'#22d3ee',sh:'#ff2e63',life:1.9});
      overlayHoldUntil=Date.now()+1700;
      setTimeout(()=>{ if(G&&G.phase==='roundEnd') renderOverlay(); },1750);
    }
  }
}


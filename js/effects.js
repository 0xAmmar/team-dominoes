/* ================= pop-ups: words etched on a big domino ================= */
const GIVE_WORDS=['NO MOVE!','STUCK!','PAY UP!','HAND IT OVER!','BLOCKED!'];
function showTile(word,sub,{red=false,life=1.9}={}){
  const fx=$('fx'); const d=document.createElement('div'); d.className='dtile-wrap';
  const tilt=(Math.random()<.5?-1:1)*(2+Math.random()*2);
  d.style.setProperty('--life',life+'s'); d.style.setProperty('--r',tilt.toFixed(1)+'deg');
  d.innerHTML=`<div class="dtile"><div class="dword${red?' red':''}">${esc(word)}</div>${sub?`<div class="dsub">${esc(sub)}</div>`:''}</div>`;
  fx.innerHTML=''; fx.appendChild(d);
  const fit=()=>{ const el=d.querySelector('.dword'), box=d.querySelector('.dtile'); el.style.fontSize='';
    const max=box.clientWidth*0.88, w=el.scrollWidth; if(w>max) el.style.fontSize=(parseFloat(getComputedStyle(el).fontSize)*max/w)+'px'; };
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
      const sub=G.receiver===me?`${nm(G.giver)} gives you a tile`:G.giver===me?`Give ${nm(G.receiver)} a tile`:`${nm(G.giver)} gives ${nm(G.receiver)} a tile`;
      showTile(word,sub);
    }
  } else if(G.phase==='roundEnd'){
    const k=`r|${G.round}|${G.seq}`;
    if(k!==fxSeen){ fxSeen=k;
      const r=G.result, my=TEAM(Math.max(me,0)), won=r&&!r.tie&&r.w===my;
      if(r&&G.mara&&r.runOver) showTile('RUN OVER!',`${G.mara.wins} round${G.mara.wins===1?'':'s'} won`,{life:2.2});
      else if(r&&G.mara&&r.gameWon) showTile('GAME WON!',`They passed ${r.gameWon}`,{red:true,life:2.2});
      else if(r&&G.mara&&r.maraWin) showTile('ROUND WON!','Pick where to go next');
      else if(r&&r.over) showTile('GAME OVER!',won?'Your team wins':'Your team loses',{red:won,life:2.2});
      else showTile('ROUND OVER!',r&&r.type==='locked'?'Locked':'');
      overlayHoldUntil=Date.now()+1700;
      setTimeout(()=>{ if(G&&G.phase==='roundEnd') renderOverlay(); },1750);
    }
  }
}

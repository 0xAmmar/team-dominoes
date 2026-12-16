/* ================= boot ================= */
$('rulesBtn').onclick=()=>openMenu('rules');
$('modeBtn').onclick=()=>openMenu(G||NET?'ingame':'start');
$('speedBtn').onclick=e=>{speedIx=(speedIx+1)%SPEEDS.length;e.target.textContent='Speed: '+SPEEDS[speedIx][0];};
$('moreBtn').onclick=e=>{ e.stopPropagation(); $('more').classList.toggle('show'); };
document.addEventListener('click',e=>{ if(e.target.id!=='speedBtn'&&!e.target.closest('#moreBtn')) $('more').classList.remove('show'); });
window.addEventListener('resize',()=>{ if(G) render(); });
openMenu('start'); render();
(async()=>{
  try{ ROOM=(window.claude&&typeof window.claude.use==='function')?await window.claude.use('room'):null; }catch(e){ ROOM=null; }
  if(!ROOM&&typeof window.Peer==='function') ROOM=peerRoom();
  if(menuView==='start'||menuView==='ingame') renderMenu();
})();

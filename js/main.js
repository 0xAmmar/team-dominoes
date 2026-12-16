/* ================= boot ================= */
$('rulesBtn').onclick=()=>openMenu('rules');
$('modeBtn').onclick=()=>{ if(G||NET) openMenu('ingame'); else showHome('main'); };
$('speedBtn').onclick=e=>{speedIx=(speedIx+1)%SPEEDS.length;e.target.textContent='Speed: '+SPEEDS[speedIx][0];};
$('moreBtn').onclick=e=>{ e.stopPropagation(); $('more').classList.toggle('show'); };
document.addEventListener('click',e=>{ if(e.target.id!=='speedBtn'&&!e.target.closest('#moreBtn')) $('more').classList.remove('show'); });
window.addEventListener('resize',()=>{ if(G) render(); });
loadSettings();
document.querySelectorAll('header .score').forEach(el=>{ el.setAttribute('role','button'); el.setAttribute('aria-label','Score history'); el.onclick=()=>{ if(G) openMenu('history'); }; });
addDeco($('home')); addDeco($('menu'));
inviteCode=readInvite();
render(); showHome(inviteCode?'invite':'main');
(async()=>{
  try{ ROOM=(window.claude&&typeof window.claude.use==='function')?await window.claude.use('room'):null; }catch(e){ ROOM=null; }
  if(!ROOM&&typeof window.Peer==='function') ROOM=peerRoom();
  if(homeShown()) renderHome(); else if(menuView==='ingame') renderMenu();
})();

/* ================= boot ================= */
$('rulesBtn').onclick=()=>openMenu('rules');
$('skinBtn').onclick=()=>openMenu('skins');
$('modeBtn').onclick=()=>{ if(G||NET) openMenu('ingame'); else showHome('main'); };
$('speedBtn').onclick=()=>setSpeed((speedIx+1)%SPEEDS.length);
$('soundBtn').onclick=()=>setSound(!soundOn);
document.addEventListener('pointerdown',wakeAudio,true); document.addEventListener('keydown',wakeAudio,true);
$('histBtn').onclick=()=>{ if(G) openMenu('history'); };
$('moreBtn').onclick=e=>{ e.stopPropagation(); $('more').classList.toggle('show'); };
document.addEventListener('click',e=>{ if(e.target.id!=='speedBtn'&&e.target.id!=='soundBtn'&&!e.target.closest('#moreBtn')) $('more').classList.remove('show'); });
window.addEventListener('resize',()=>{ if(G) render(); });
initLang(); loadSettings(); initSkins();
document.querySelectorAll('header .score').forEach(el=>{ el.setAttribute('role','button'); el.setAttribute('aria-label','Score history'); el.onclick=()=>{ if(G) openMenu('history'); }; });
addDeco($('home')); addDeco($('menu'));
/* The phone's back gesture / button steps back inside the game instead of leaving the site:
   while you're anywhere but the home screen, one extra history entry is kept as a guard. */
let backGuard=false, backSkip=false;
function atRoot(){ return homeShown()&&homeView==='main'&&!menuView; }
function syncBack(){
  if(!atRoot()&&!backGuard){ history.pushState({dg:1},''); backGuard=true; }
  else if(atRoot()&&backGuard){ backGuard=false; backSkip=true; history.back(); }
}
window.addEventListener('popstate',()=>{
  if(backSkip){ backSkip=false; return; }
  backGuard=false;
  if(menuView){
    if(menuView==='lobby') menuAction('leave');
    else if(['notfound','neterr','hostgone'].includes(menuView)) menuAction('leaveback');
    else openMenu(null);
  } else if(homeShown()){
    const up={newtable:'friends',invite:'main'}[homeView]||'main';
    if(homeView==='invite') homeAction('invite-no'); else { homeView=up; renderHome(); }
  } else if(G) openMenu('ingame');
  syncBack();
});
inviteCode=readInvite();
render(); showHome(inviteCode?'invite':'main');
(async()=>{
  try{ ROOM=(window.claude&&typeof window.claude.use==='function')?await window.claude.use('room'):null; }catch(e){ ROOM=null; }
  if(!ROOM&&typeof window.Peer==='function') ROOM=peerRoom();
  if(homeShown()) renderHome(); else if(menuView==='ingame') renderMenu();
})();

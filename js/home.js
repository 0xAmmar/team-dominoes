/* ================= home screen ================= */
// Full-screen start page: play with friends, play vs computer, how to play, settings.
// Also handles invite links (?t=ABCD) and sharing a table link.
let homeView='main', inviteCode=null, rulesTab='team';

const myName=()=>lsGet('domName');
function showHome(v){
  homeView=v||'main'; menuView=null; renderMenu();
  $('home').classList.add('show'); renderHome();
}
// faint dominoes lying around the background of the home screen and lobby
const DECO_TILES=[[6,6,8,9,-18,64],[2,5,78,6,22,58],[1,4,-6,62,35,52],[5,5,84,70,-12,60],[0,3,12,88,10,46],[4,6,70,40,-30,44]];
function addDeco(host){
  if(!host||host.querySelector('.deco')) return;
  const d=document.createElement('div'); d.className='deco'; d.setAttribute('aria-hidden','true');
  d.innerHTML=DECO_TILES.map(([a,b,x,y,r,u])=>tileSVG(a,b,true,u).replace('<svg ',`<svg style="left:${x}%;top:${y}%;transform:rotate(${r}deg)" `)).join('');
  host.prepend(d);
}
function hideHome(){ $('home').classList.remove('show'); syncBack(); }
function homeShown(){ return $('home').classList.contains('show'); }

/* ---- invite links ---- */
function readInvite(){
  try{
    const t=new URLSearchParams(location.search).get('t');
    const code=(t||'').toUpperCase().replace(/[^A-Z]/g,'');
    return code.length===4?code:null;
  }catch(e){ return null; }
}
function clearInvite(){
  inviteCode=null;
  try{ if(location.search) history.replaceState(null,'',location.pathname+location.hash); }catch(e){}
}
const canLink=()=>/^https?:$/.test(location.protocol)&&!window.claude;
function inviteURL(code){ return location.origin+location.pathname+'?t='+code; }
function inviteText(code){ return `Join my dominoes table! Code ${code}`; }
async function copyText(txt){
  try{ await navigator.clipboard.writeText(txt); return true; }
  catch(e){
    try{ const ta=document.createElement('textarea'); ta.value=txt; ta.style.position='fixed'; ta.style.opacity='0';
      document.body.appendChild(ta); ta.select(); const ok=document.execCommand('copy'); ta.remove(); return ok; }catch(e2){ return false; }
  }
}
async function shareAction(a){
  if(!NET) return;
  const ok=await copyText(inviteURL(NET.code)), btn=$('copyBtn');
  if(btn){ btn.textContent=ok?'Link copied ✓':'Copy failed — try again'; btn.classList.toggle('done',ok);
    clearTimeout(btn._t); btn._t=setTimeout(()=>{ if(btn.isConnected){ btn.textContent='Copy invite link'; btn.classList.remove('done'); } },2200); }
}

/* ---- settings ---- */
function setSpeed(i){
  speedIx=i; lsSet('domSpeed',SPEEDS[i][0]);
  const b=$('speedBtn'); if(b) b.textContent='Speed: '+SPEEDS[speedIx][0];
}
function loadSettings(){ const v=lsGet('domSpeed'), old={'0':'Normal','1':'Fast','2':'Slow'}, i=SPEEDS.findIndex(s=>s[0]===(old[v]||v)); setSpeed(i>=0?i:1); }

/* ---- icons: one line-icon set, drawn in the button's own colour ---- */
const ic=(body)=>`<svg viewBox="0 0 24 24" width="27" height="27" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const ICONS={
  // two partners side by side
  team:ic('<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2.5 20v-1a5.5 5.5 0 0 1 11 0v1"/><path d="M10.5 20v-1a5.5 5.5 0 0 1 11 0v1"/>'),
  // one domino tile
  normal:ic('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M7 12h10"/><circle cx="12" cy="7.2" r="1.1" fill="currentColor" stroke="none"/><circle cx="10" cy="15" r="1.1" fill="currentColor" stroke="none"/><circle cx="14" cy="18" r="1.1" fill="currentColor" stroke="none"/>'),
  // a small group: three people
  friends:ic('<circle cx="12" cy="7.5" r="3"/><path d="M6.5 20v-.5a5.5 5.5 0 0 1 11 0v.5"/><circle cx="4.8" cy="9.5" r="2.2"/><path d="M1.5 18.5a3.8 3.8 0 0 1 4.2-3.6"/><circle cx="19.2" cy="9.5" r="2.2"/><path d="M22.5 18.5a3.8 3.8 0 0 0-4.2-3.6"/>'),
  // robot head
  bot:ic('<rect x="4.5" y="8" width="15" height="11.5" rx="3"/><path d="M12 8V4.5"/><circle cx="12" cy="3.5" r="1"/><circle cx="9.2" cy="13.2" r="1.2" fill="currentColor" stroke="none"/><circle cx="14.8" cy="13.2" r="1.2" fill="currentColor" stroke="none"/><path d="M9.5 16.8h5"/><path d="M2.5 12.5v3M21.5 12.5v3"/>'),
  // plus in a circle
  create:ic('<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>'),
  // a path that keeps turning, like a marathon line
  marathon:ic('<path d="M4 21v-6h6V9h6V3"/><circle cx="4" cy="21" r="1.6" fill="currentColor" stroke="none"/><path d="M13 3h3v3"/>'),
  // arrow going in
  join:ic('<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M9.5 16.5 14 12 9.5 7.5"/><path d="M14 12H3.5"/>'),
};

// the logo: "Domino: Tasleem" etched into one domino, English on one half, Arabic on the other
function brandHTML(small){
  return `<h1 class="brand${small?' sm':''}" aria-label="Domino: Tasleem"><span class="brand-tile" aria-hidden="true">
    <span class="brand-half"><span class="brand-word">DOMINO</span><span class="brand-word red">TASLEEM</span></span>
    <span class="brand-line"></span><span class="brand-pin"></span>
    <span class="brand-half ar" lang="ar" dir="rtl"><span class="brand-word">دومينو</span><span class="brand-word red">تسليم</span></span></span></h1>`;
}
/* ---- rendering ---- */
function nameField(label){
  return `<label class="hlab" for="hName">${label}</label><input class="txt" id="hName" maxlength="16" placeholder="Your name" autocomplete="nickname" value="${esc(myName())}">`;
}
function renderHome(){
  const c=$('homeCard'), name=myName(), netOK=!!ROOM;
  const back=`<button class="hback" data-h="main" aria-label="Back">‹ Back</button>`;
  const netNote=ROOM===undefined?'<p class="sub muted center">Connecting…</p>':(!ROOM?'<p class="err center">Online play needs an internet connection.</p>':'');
  let h='';
  if(homeView==='main'){
    h=`${brandHTML()}<p class="tagline">Play in teams of two. Reach 151 and your team loses.</p>
      ${name?`<p class="namechip">Playing as <b>${esc(name)}</b> <button class="hlink sm" data-h="name">Change</button></p>`:''}
      <div class="hcol">
        <button class="hbtn primary" data-h="friends"><span class="ic">${ICONS.friends}</span><b>Play with friends</b></button>
        <button class="hbtn" data-h="computer"><span class="ic">${ICONS.bot}</span><b>Play vs computer</b></button>
        <button class="hbtn" data-h="marathon"><span class="ic">${ICONS.marathon}</span><b>Marathon</b></button>
      </div>
      <div class="hrow"><button class="hlink" data-h="rules">How to play</button><button class="hlink" data-h="settings">Settings</button></div>`;
  } else if(homeView==='computer'){
    h=`${back}<h2>Play vs computer</h2><p class="sub muted">Choose the rules:</p>
      <div class="hcol">
        <button class="hbtn primary" data-h="local-team"><span class="ic">${ICONS.team}</span><span><b>Team rules</b><small>Can't play? The player before you gives you a tile.</small></span></button>
        <button class="hbtn" data-h="local-normal"><span class="ic">${ICONS.normal}</span><span><b>Normal</b><small>Can't play? You pass.</small></span></button>
      </div>`;
  } else if(homeView==='friends'){
    h=`${back}<h2>Play with friends</h2>
      ${nameField('Your name')}
      <div class="hcol"><button class="hbtn primary" data-h="create" ${netOK?'':'disabled'}><span class="ic">${ICONS.create}</span><b>Create a table</b></button></div>
      <div class="or"><span>or join a friend's table</span></div>
      <div class="joinrow"><input class="txt code-in" id="hCode" maxlength="4" placeholder="CODE" autocapitalize="characters" autocomplete="off">
        <button class="btn" data-h="join" ${netOK?'':'disabled'}>Join</button></div>
      ${netNote}<p class="err center" id="hErr"></p>`;
  } else if(homeView==='marathon'){
    h=`${back}<h2>Marathon</h2>
      <p class="sub" style="margin:0">Win round after round against the computer. After each win, pick an end of the line: that tile starts the next round in fresh space. Lose one round and the run is over.</p>
      <p class="sub muted" style="margin:0">${(()=>{const n=(()=>{try{return parseInt(localStorage.getItem('domBestRun'),10)||0}catch(e){return 0}})(); return n?`Your best run: ${n} round${n===1?'':'s'}`:'No runs yet.';})()}</p>
      <div class="hcol">
        <button class="hbtn primary" data-h="mara-team"><span class="ic">${ICONS.team}</span><span><b>Team rules</b><small>Can't play? The player before you gives you a tile.</small></span></button>
        <button class="hbtn" data-h="mara-normal"><span class="ic">${ICONS.normal}</span><span><b>Normal</b><small>Can't play? You pass.</small></span></button>
      </div>`;
  } else if(homeView==='newtable'){
    h=`<button class="hback" data-h="friends" aria-label="Back">‹ Back</button><h2>New table</h2><p class="sub muted">Which rules will you play?</p>
      <div class="hcol">
        <button class="hbtn primary" data-h="create-team"><span class="ic">${ICONS.team}</span><span><b>Team rules</b><small>Can't play? The player before you gives you a tile.</small></span></button>
        <button class="hbtn" data-h="create-normal"><span class="ic">${ICONS.normal}</span><span><b>Normal</b><small>Can't play? You pass.</small></span></button>
      </div><p class="err center" id="hErr"></p>`;
  } else if(homeView==='invite'){
    h=`${brandHTML(true)}
      <h2 class="center">You're invited!</h2>
      <p class="center invcode">Table <span class="code big">${inviteCode}</span></p>
      ${nameField('Your name')}
      <div class="hcol"><button class="hbtn primary" data-h="invite-join" ${netOK?'':'disabled'}><span class="ic">${ICONS.join}</span><b>Join table ${inviteCode}</b></button>
        <button class="hlink" data-h="invite-no">Not now</button></div>
      ${netNote}<p class="err center" id="hErr"></p>`;
  } else if(homeView==='name'){
    h=`${back}<h2>Your name</h2>${nameField('Shown to the other players')}
      <div class="hcol"><button class="btn" data-h="save-name">Save</button></div><p class="err" id="hErr"></p>`;
  } else if(homeView==='settings'){
    h=`${back}<h2>Settings</h2>${nameField('Your name')}
      <label class="hlab">Computer players' speed</label>
      <div class="seg">${SPEEDS.map((s,i)=>`<button class="${i===speedIx?'on':''}" data-speed="${i}">${s[0]}</button>`).join('')}</div>
      <div class="hcol"><button class="btn" data-h="save-settings">Done</button></div><p class="err" id="hErr"></p>`;
  } else if(homeView==='rules'){
    h=`<div class="rhead">${back}<div class="seg tabs"><button class="${rulesTab==='team'?'on':''}" data-h="rules-team">Team rules</button><button class="${rulesTab==='normal'?'on':''}" data-h="rules-normal">Normal</button><button class="${rulesTab==='marathon'?'on':''}" data-h="rules-marathon">Marathon</button></div></div>
      <div class="rules">${rulesHTML(rulesTab)}</div>`;
  }
  c.innerHTML=h; c.scrollTop=0; c.classList.toggle('anchored',homeView==='main'); c.classList.toggle('top',homeView==='rules'); $('home').scrollTop=0;
  c.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>homeAction(b.dataset.h));
  c.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>{ c.querySelectorAll('[data-speed]').forEach(x=>x.classList.toggle('on',x===b)); setSpeed(+b.dataset.speed); });
  const nf=$('hName'); if(nf&&homeView==='settings') nf.addEventListener('change',()=>{ if(nf.value.trim()) lsSet('domName',cleanName(nf.value)); });
  syncBack();
  const code=$('hCode'); if(code) code.addEventListener('keydown',e=>{ if(e.key==='Enter') homeAction('join'); });
}
function homeErr(t){ const e=$('hErr'); if(e) e.textContent=t; }
function takeName(){
  const el=$('hName'); const raw=el?el.value:myName();
  if(!String(raw||'').trim()){ homeErr('Enter your name first.'); if(el) el.focus(); return null; }
  const n=cleanName(raw); lsSet('domName',n); return n;
}
function homeAction(a){
  if(['main','friends','computer','rules','settings','name','marathon'].includes(a)){ homeView=a; renderHome(); return; }
  if(a==='mara-team'||a==='mara-normal'){ hideHome(); startMarathon(a.slice(5)); return; }
  if(a==='rules-team'||a==='rules-normal'||a==='rules-marathon'){ rulesTab=a.slice(6); renderHome(); return; }
  if(a==='local-team'||a==='local-normal'){ hideHome(); menuAction(a.slice(6)); return; }
  if(a==='save-name'){ if(takeName()){ homeView='main'; renderHome(); } return; }
  if(a==='save-settings'){
    if(!takeName()) return;
    const on=$('homeCard').querySelector('[data-speed].on'); if(on) setSpeed(+on.dataset.speed);
    homeView='main'; renderHome(); return;
  }
  if(a==='invite-no'){ clearInvite(); homeView='main'; renderHome(); return; }
  if(a==='create'){ if(!takeName()) return; homeView='newtable'; renderHome(); return; }
  if(a==='create-team'||a==='create-normal'){ const n=myName(); if(!n){ homeView='friends'; renderHome(); return; } hideHome(); enterTable('host',newCode(),n,a.slice(7)); return; }
  if(a==='join'||a==='invite-join'){
    const n=takeName(); if(!n) return;
    const code=a==='invite-join'?inviteCode:($('hCode').value||'').toUpperCase().replace(/[^A-Z]/g,'');
    if(!code||code.length!==4){ homeErr('Enter the 4-letter table code.'); return; }
    hideHome(); enterTable('guest',code,n); return;
  }
}

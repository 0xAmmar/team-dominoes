/* ================= home screen ================= */
// Full-screen start page: play with friends, play vs computer, how to play, settings.
// Also handles invite links (?t=ABCD) and sharing a table link.
let homeView='main', inviteCode=null, rulesTab='team';

const myName=()=>lsGet('domName');
function showHome(v){
  homeView=v||'main'; menuView=null; renderMenu();
  $('home').classList.add('show'); renderHome();
}
function hideHome(){ $('home').classList.remove('show'); }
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
// Share block shown to the host in the lobby
function shareHTML(code){
  if(!canLink()) return `<p class="sub muted">Send your friends the code <b>${code}</b>. They open the game, tap <b>Play with friends</b> and join with it.</p>`;
  const url=inviteURL(code), wa='https://wa.me/?text='+encodeURIComponent(inviteText(code)+': '+url);
  return `<div class="share">
    <p class="sub muted" style="margin:0 0 8px">Send this link to your friends. Tapping it takes them straight to this table.</p>
    <div class="sharelink">${esc(url)}</div>
    <div class="sharebtns">
      <a class="btn wa" href="${esc(wa)}" target="_blank" rel="noopener">WhatsApp</a>
      ${navigator.share?'<button class="btn alt" data-a="share">Share…</button>':''}
      <button class="btn alt" data-a="copy">Copy link</button>
    </div><p class="sub muted" id="copyMsg"></p></div>`;
}
async function shareAction(a){
  if(!NET) return;
  const url=inviteURL(NET.code), msg=$('copyMsg');
  if(a==='share'){ try{ await navigator.share({title:'Team Dominoes',text:inviteText(NET.code),url}); }catch(e){} return; }
  const ok=await copyText(url);
  if(msg) msg.textContent=ok?'Link copied — paste it in your group chat.':'Copy failed — press and hold the link above to copy it.';
}

/* ---- settings ---- */
function setSpeed(i){
  speedIx=i; lsSet('domSpeed',String(i));
  const b=$('speedBtn'); if(b) b.textContent='Speed: '+SPEEDS[speedIx][0];
}
function loadSettings(){ const i=parseInt(lsGet('domSpeed'),10); if(i>=0&&i<SPEEDS.length) setSpeed(i); }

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
    h=`<div class="logo">${tileSVG(6,6,true,34)}${tileSVG(3,5,true,34)}</div>
      <h1 class="title">DOMINOES</h1><p class="tagline">Team play · Give rule · First to 151</p>
      ${name?`<button class="namechip" data-h="name">Playing as <b>${esc(name)}</b> <span aria-hidden="true">✎</span></button>`:''}
      <div class="hcol">
        <button class="hbtn primary" data-h="friends"><span class="ic">👥</span><span><b>Play with friends</b><small>Everyone on their own phone</small></span></button>
        <button class="hbtn" data-h="computer"><span class="ic">🤖</span><span><b>Play vs computer</b><small>You and a bot partner against two bots</small></span></button>
      </div>
      <div class="hrow"><button class="hlink" data-h="rules">How to play</button><span class="dot">·</span><button class="hlink" data-h="settings">Settings</button></div>`;
  } else if(homeView==='computer'){
    h=`${back}<h2>Play vs computer</h2><p class="sub muted">Choose the rules:</p>
      <div class="hcol">
        <button class="hbtn primary" data-h="local-team"><span class="ic">🎁</span><span><b>Team rules</b><small>Give rule · 0/0 = 20 · open with 20 · reshuffle</small></span></button>
        <button class="hbtn" data-h="local-normal"><span class="ic">🁫</span><span><b>Normal</b><small>Classic block game · pass if you can't play</small></span></button>
      </div>`;
  } else if(homeView==='friends'){
    h=`${back}<h2>Play with friends</h2>
      ${nameField('Your name')}
      <div class="hcol"><button class="hbtn primary" data-h="create" ${netOK?'':'disabled'}><span class="ic">➕</span><span><b>Create a table</b><small>You get a link to send your friends</small></span></button></div>
      <div class="or"><span>or join a friend's table</span></div>
      <div class="joinrow"><input class="txt code-in" id="hCode" maxlength="4" placeholder="CODE" autocapitalize="characters" autocomplete="off">
        <button class="btn" data-h="join" ${netOK?'':'disabled'}>Join</button></div>
      ${netNote}<p class="err center" id="hErr"></p>`;
  } else if(homeView==='invite'){
    h=`<div class="logo small">${tileSVG(6,6,true,26)}${tileSVG(3,5,true,26)}</div>
      <h2 class="center">You're invited!</h2>
      <p class="center sub muted" style="margin-bottom:2px">Table</p><div class="center"><span class="code big">${inviteCode}</span></div>
      ${nameField('Your name')}
      <div class="hcol"><button class="hbtn primary" data-h="invite-join" ${netOK?'':'disabled'}><span class="ic">🎲</span><span><b>Join table ${inviteCode}</b><small>You'll pick your seat next</small></span></button>
        <button class="hlink" data-h="invite-no">Not now</button></div>
      ${netNote}<p class="err center" id="hErr"></p>`;
  } else if(homeView==='name'){
    h=`${back}<h2>Your name</h2>${nameField('Shown to the other players')}
      <div class="hcol"><button class="btn" data-h="save-name">Save</button></div><p class="err" id="hErr"></p>`;
  } else if(homeView==='settings'){
    h=`${back}<h2>Settings</h2>${nameField('Your name')}
      <label class="hlab">Computer players' speed</label>
      <div class="seg">${SPEEDS.map((s,i)=>`<button class="${i===speedIx?'on':''}" data-speed="${i}">${s[0]}</button>`).join('')}</div>
      <div class="hcol"><button class="btn" data-h="save-settings">Save</button></div><p class="err" id="hErr"></p>`;
  } else if(homeView==='rules'){
    h=`${back}<div class="seg tabs"><button class="${rulesTab==='team'?'on':''}" data-h="rules-team">Team rules</button><button class="${rulesTab==='normal'?'on':''}" data-h="rules-normal">Normal</button></div>
      <div class="rules">${rulesTab==='team'?RULES_TEAM:RULES_NORMAL}</div>`;
  }
  c.innerHTML=h; c.scrollTop=0;
  c.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>homeAction(b.dataset.h));
  c.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>{ c.querySelectorAll('[data-speed]').forEach(x=>x.classList.toggle('on',x===b)); });
  const code=$('hCode'); if(code) code.addEventListener('keydown',e=>{ if(e.key==='Enter') homeAction('join'); });
}
function homeErr(t){ const e=$('hErr'); if(e) e.textContent=t; }
function takeName(){
  const el=$('hName'); const raw=el?el.value:myName();
  if(!String(raw||'').trim()){ homeErr('Enter your name first.'); if(el) el.focus(); return null; }
  const n=cleanName(raw); lsSet('domName',n); return n;
}
function homeAction(a){
  if(['main','friends','computer','rules','settings','name'].includes(a)){ homeView=a; renderHome(); return; }
  if(a==='rules-team'||a==='rules-normal'){ rulesTab=a.slice(6); renderHome(); return; }
  if(a==='local-team'||a==='local-normal'){ hideHome(); menuAction(a.slice(6)); return; }
  if(a==='save-name'){ if(takeName()){ homeView='main'; renderHome(); } return; }
  if(a==='save-settings'){
    if(!takeName()) return;
    const on=$('homeCard').querySelector('[data-speed].on'); if(on) setSpeed(+on.dataset.speed);
    homeView='main'; renderHome(); return;
  }
  if(a==='invite-no'){ clearInvite(); homeView='main'; renderHome(); return; }
  if(a==='create'){ const n=takeName(); if(!n) return; hideHome(); enterTable('host',newCode(),n); return; }
  if(a==='join'||a==='invite-join'){
    const n=takeName(); if(!n) return;
    const code=a==='invite-join'?inviteCode:($('hCode').value||'').toUpperCase().replace(/[^A-Z]/g,'');
    if(!code||code.length!==4){ homeErr('Enter the 4-letter table code.'); return; }
    hideHome(); enterTable('guest',code,n); return;
  }
}

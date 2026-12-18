/* ================= home screen ================= */
// Full-screen start page: play with friends, play vs computer, how to play, skins, settings.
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
  const d=document.createElement('div'); d.className='deco'; d.setAttribute('aria-hidden','true'); d.setAttribute('data-tiles','classic');   // part of the background, so not re-skinned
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
function inviteText(code){ return t('invite_text',{c:code}); }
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
  if(btn){ btn.textContent=ok?t('link_copied'):t('copy_failed'); btn.classList.toggle('done',ok);
    clearTimeout(btn._t); btn._t=setTimeout(()=>{ if(btn.isConnected){ btn.textContent=t('copy_link'); btn.classList.remove('done'); } },2200); }
}

/* ---- settings ---- */
function setSpeed(i){
  speedIx=i; lsSet('domSpeed',SPEEDS[i][0]);
  const b=$('speedBtn'); if(b) b.textContent=t('speed',{s:t('sp_'+SPEEDS[speedIx][0])});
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
  return `<label class="hlab" for="hName">${label}</label><input class="txt" id="hName" maxlength="16" placeholder="${t('your_name')}" autocomplete="nickname" value="${esc(myName())}">`;
}
const langSwitch=()=>`<div class="seg lang" role="group" aria-label="Language"><button class="${LANG==='en'?'on':''}" data-lang="en" lang="en">English</button><button class="${LANG==='ar'?'on':''}" data-lang="ar" lang="ar">عربي</button></div>`;
const ruleBtns=(pre)=>`<div class="hcol">
        <button class="hbtn primary" data-h="${pre}-team"><span class="ic">${ICONS.team}</span><span><b>${t('mode_team')}</b><small>${t('team_desc')}</small></span></button>
        <button class="hbtn" data-h="${pre}-normal"><span class="ic">${ICONS.normal}</span><span><b>${t('mode_normal')}</b><small>${t('normal_desc')}</small></span></button>
      </div>`;
/* Language swap: the title tile is lifted off the table, the language changes, and the new
   title slams back down with a shake and a cloud of dust. Elsewhere (Settings) it just fades. */
let swapping=false;
function swapLang(l){
  if(swapping) return;
  const keep=$('hName')?$('hName').value:null;
  const apply=()=>{ setLang(l); renderHome(); render(); if(keep!==null&&$('hName')) $('hName').value=keep; };
  const brand=document.querySelector('#homeCard .brand'), c=$('homeCard');
  const still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!brand||still||!brand.animate){ apply(); sfx('tap'); return; }
  swapping=true; sfx('lift');
  const rest=[...c.children].filter(e=>e!==brand&&!e.classList.contains('lang'));
  rest.forEach(e=>e.animate([{opacity:1},{opacity:0,transform:'translateY(6px)'}],{duration:180,fill:'forwards'}));
  const up=brand.animate([{transform:'none'},{transform:'translateY(-34px) scale(1.08) rotate(4deg)',offset:.45},{transform:'translateY(-150px) scale(1.25) rotate(10deg)',opacity:0}],{duration:240,easing:'cubic-bezier(.4,0,.8,.4)',fill:'forwards'});
  up.onfinish=()=>{
    apply();
    const nb=document.querySelector('#homeCard .brand'), nc=$('homeCard');
    const others=[...nc.children].filter(e=>e!==nb&&!e.classList.contains('lang'));
    others.forEach(e=>e.style.opacity='0');
    if(!nb){ swapping=false; others.forEach(e=>e.style.opacity=''); return; }
    const landed=(nb.querySelector('.brand-tile')||nb).getBoundingClientRect();
    const down=nb.animate([
      {transform:'translateY(-170px) scale(1.35) rotate(-9deg)',opacity:0},
      {transform:'translateY(-150px) scale(1.32) rotate(-8deg)',opacity:1,offset:.12},
      {transform:'translateY(0) scale(1) rotate(0deg)',offset:.62,easing:'cubic-bezier(.2,0,.4,1)'},
      {transform:'translateY(3px) scale(1.04,.9) rotate(0deg)',offset:.72},
      {transform:'translateY(-4px) scale(.99,1.02)',offset:.86},
      {transform:'none'}],{duration:560,easing:'cubic-bezier(.55,0,.9,.45)'});
    setTimeout(()=>brandDust(landed),560*.62+90);
    down.onfinish=()=>{
      others.forEach((e,i)=>{ e.style.opacity=''; e.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:260,delay:i*45,easing:'ease-out',fill:'backwards'}); });
      swapping=false;
    };
  };
}
function brandDust(r){
  const base=r.bottom-8, home=$('home'); sfx('bigslam');
  home.animate([{transform:'none'},{transform:'translate(-5px,4px)'},{transform:'translate(5px,-3px)'},{transform:'translate(-3px,2px)'},{transform:'translate(2px,-1px)'},{transform:'none'}],{duration:420});
  if(navigator.vibrate) try{ navigator.vibrate([0,40]); }catch(e){}
  const puff=(x,y,s,dx,dy,dur,cls)=>{
    const p=document.createElement('div'); p.className=cls;
    const hh=cls==='dustring'?s/5:s; Object.assign(p.style,{left:(x-s/2)+'px',top:(y-hh/2)+'px',width:s+'px',height:hh+'px'}); document.body.appendChild(p);
    const a=p.animate([{transform:'translate(0,0) scale(.4)',opacity:.9},{transform:`translate(${dx*.6}px,${dy*.6}px) scale(1)`,opacity:.7,offset:.35},{transform:`translate(${dx}px,${dy}px) scale(1.5)`,opacity:0}],{duration:dur,easing:'cubic-bezier(.1,.75,.3,1)'});
    a.onfinish=()=>p.remove(); setTimeout(()=>p.isConnected&&p.remove(),dur+150);
  };
  // soft clouds rolling out from under both sides of the tile
  for(let i=0;i<22;i++){ const side=i%2?1:-1, x=r.left+r.width*(.5+side*(.2+Math.random()*.32));
    puff(x,base,34+Math.random()*40,side*(50+Math.random()*90),-(10+Math.random()*45),900+Math.random()*500,'dustcloud'); }
  puff(r.left+r.width/2,base,r.width*.9,0,-14,700,'dustring');
  // grit kicked up
  for(let i=0;i<26;i++){ const x=r.left+Math.random()*r.width;
    puff(x,base,2+Math.random()*4,(x-(r.left+r.width/2))*.5+(Math.random()-.5)*60,-(30+Math.random()*80),550+Math.random()*400,'dust'); }
}
function renderHome(){
  const c=$('homeCard'), name=myName(), netOK=!!ROOM;
  const back=`<button class="hback" data-h="main" aria-label="${t('back_plain')}">${t('back')}</button>`;
  const netNote=ROOM===undefined?`<p class="sub muted center">${t('connecting')}</p>`:(!ROOM?`<p class="err center">${t('need_net')}</p>`:'');
  let h='';
  if(homeView==='main'){
    h=`${langSwitch()}${brandHTML()}<p class="tagline">${t('tagline')}</p>
      ${name?`<p class="namechip">${t('playing_as')} <b>${esc(name)}</b> <button class="hlink sm" data-h="name">${t('change')}</button></p>`:''}
      <div class="hcol">
        <button class="hbtn primary" data-h="friends"><span class="ic">${ICONS.friends}</span><b>${t('play_friends')}</b></button>
        <button class="hbtn" data-h="computer"><span class="ic">${ICONS.bot}</span><b>${t('play_cpu')}</b></button>
        <button class="hbtn" data-h="marathon"><span class="ic">${ICONS.marathon}</span><b>${t('marathon')}</b></button>
      </div>
      <div class="hrow"><button class="hlink" data-h="rules">${t('how')}</button><button class="hlink" data-h="skins">${t('skins')}</button><button class="hlink" data-h="settings">${t('settings')}</button></div>`;
  } else if(homeView==='computer'){
    h=`${back}<h2>${t('play_cpu')}</h2><p class="sub muted">${t('choose_rules')}</p>${ruleBtns('local')}`;
  } else if(homeView==='friends'){
    h=`${back}<h2>${t('play_friends')}</h2>
      ${nameField(t('your_name'))}
      <div class="hcol"><button class="hbtn primary" data-h="create" ${netOK?'':'disabled'}><span class="ic">${ICONS.create}</span><b>${t('create_table')}</b></button></div>
      <div class="or"><span>${t('or_join')}</span></div>
      <div class="joinrow"><input class="txt code-in" id="hCode" maxlength="4" placeholder="${t('code_ph')}" autocapitalize="characters" autocomplete="off" dir="ltr">
        <button class="btn" data-h="join" ${netOK?'':'disabled'}>${t('join')}</button></div>
      ${netNote}<p class="err center" id="hErr"></p>`;
  } else if(homeView==='marathon'){
    const n=(()=>{try{return parseInt(localStorage.getItem('domBestRun'),10)||0}catch(e){return 0}})();
    h=`${back}<h2>${t('marathon')}</h2>
      <p class="sub" style="margin:0">${t('mara_desc')}</p>
      <p class="sub muted" style="margin:0">${n?t('best_run',{n}):t('no_runs')}</p>${ruleBtns('mara')}`;
  } else if(homeView==='newtable'){
    h=`<button class="hback" data-h="friends" aria-label="${t('back_plain')}">${t('back')}</button><h2>${t('new_table')}</h2><p class="sub muted">${t('which_rules')}</p>${ruleBtns('create')}<p class="err center" id="hErr"></p>`;
  } else if(homeView==='invite'){
    h=`${brandHTML(true)}
      <h2 class="center">${t('invited')}</h2>
      <p class="center invcode">${t('table')} <span class="code big" dir="ltr">${inviteCode}</span></p>
      ${nameField(t('your_name'))}
      <div class="hcol"><button class="hbtn primary" data-h="invite-join" ${netOK?'':'disabled'}><span class="ic">${ICONS.join}</span><b>${t('join_table',{c:inviteCode})}</b></button>
        <button class="hlink" data-h="invite-no">${t('not_now')}</button></div>
      ${netNote}<p class="err center" id="hErr"></p>`;
  } else if(homeView==='name'){
    h=`${back}<h2>${t('your_name')}</h2>${nameField(t('name_hint'))}
      <div class="hcol"><button class="btn" data-h="save-name">${t('save')}</button></div><p class="err" id="hErr"></p>`;
  } else if(homeView==='settings'){
    h=`${back}<h2>${t('settings')}</h2><label class="hlab">${t('language')}</label>${langSwitch()}${nameField(t('your_name'))}
      <label class="hlab">${t('cpu_speed')}</label>
      <div class="seg">${SPEEDS.map((s,i)=>`<button class="${i===speedIx?'on':''}" data-speed="${i}">${t('sp_'+s[0])}</button>`).join('')}</div>
      <label class="hlab">${t('sound_lab')}</label>
      <div class="seg">${[1,0].map(v=>`<button class="${!!v===soundOn?'on':''}" data-sound="${v}">${t(v?'snd_on':'snd_off')}</button>`).join('')}</div>
      <div class="hcol"><button class="btn" data-h="save-settings">${t('done')}</button></div><p class="err" id="hErr"></p>`;
  } else if(homeView==='skins'){
    h=`${back}<h2>${t('skins')}</h2>${skinsHTML()}`;
  } else if(homeView==='rules'){
    h=`<div class="rhead">${back}<div class="seg tabs"><button class="${rulesTab==='team'?'on':''}" data-h="rules-team">${t('mode_team')}</button><button class="${rulesTab==='normal'?'on':''}" data-h="rules-normal">${t('mode_normal')}</button><button class="${rulesTab==='marathon'?'on':''}" data-h="rules-marathon">${t('marathon')}</button></div></div>
      <div class="rules">${rulesHTML(rulesTab)}</div>`;
  }
  c.innerHTML=h; c.scrollTop=0; c.classList.toggle('anchored',homeView==='main'); c.classList.toggle('top',homeView==='rules'); c.classList.toggle('safe',homeView==='skins'||homeView==='settings'); $('home').scrollTop=0;
  c.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>homeAction(b.dataset.h));
  bindSkins(c);
  c.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{ if(b.dataset.lang!==LANG) swapLang(b.dataset.lang); });
  c.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>{ c.querySelectorAll('[data-speed]').forEach(x=>x.classList.toggle('on',x===b)); setSpeed(+b.dataset.speed); });
  c.querySelectorAll('[data-sound]').forEach(b=>b.onclick=()=>{ c.querySelectorAll('[data-sound]').forEach(x=>x.classList.toggle('on',x===b)); setSound(b.dataset.sound==='1'); });
  const nf=$('hName'); if(nf&&homeView==='settings') nf.addEventListener('change',()=>{ if(nf.value.trim()) lsSet('domName',cleanName(nf.value)); });
  syncBack();
  const code=$('hCode'); if(code) code.addEventListener('keydown',e=>{ if(e.key==='Enter') homeAction('join'); });
}
function homeErr(t){ const e=$('hErr'); if(e) e.textContent=t; }
function takeName(){
  const el=$('hName'); const raw=el?el.value:myName();
  if(!String(raw||'').trim()){ homeErr(t('err_name')); if(el) el.focus(); return null; }
  const n=cleanName(raw); lsSet('domName',n); return n;
}
function homeAction(a){
  if(['main','friends','computer','rules','settings','name','marathon','skins'].includes(a)){ homeView=a; renderHome(); return; }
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
    if(!code||code.length!==4){ homeErr(t('err_code')); return; }
    hideHome(); enterTable('guest',code,n); return;
  }
}

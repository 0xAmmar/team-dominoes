/* ================= menus ================= */
/* How to play: a short summary first, then numbered steps with small tile pictures, then the fine print folded away. */
const rTile=(a,b,v)=>`<span class="rt">${tileSVG(a,b,!!v,18)}</span>`;
const rStep=(t,body,pic)=>`<li><div class="rs-t">${t}</div><div class="rs-b">${body}</div>${pic?`<div class="rs-pic">${pic}</div>`:''}</li>`;
const rMore=(t,body)=>`<details class="rmore"><summary>${t}</summary><p>${body}</p></details>`;
const rLine=`<span class="rline" dir="ltr">${rTile(6,3)}${rTile(3,5)}${rTile(5,5,1)}${rTile(5,1)}</span>`;
const RULES={
en:{
  m_sum:'<p>You and a computer partner play round after round against the computer.</p><p><b>Lose one round and the run is over.</b></p>',
  m1:['Win the round','Play with Team rules or Normal rules, whichever you picked.'],
  m2:['Pick an end','Choose one end tile of the line. The next round grows straight out of that tile, and everyone gets new tiles. An end with no room around it can\u2019t be picked.'],
  m3:['Deal','The starting tile is already on the table, so 27 tiles are dealt: one player on each team gets 6, and one tile stays face down.'],
  m4:['Win games','Points work as usual. Each time the other team reaches the limit (151, then 302, then 453 and so on), you win a game and the run carries on.'],
  m5:['Your result','How many rounds in a row you won. Your board keeps every round, and the round-end screen shows a map of all of it.'],
  sum:'<p>Two teams of two. Partners sit opposite each other.</p><p>Play all your tiles to win the round. <b>Points count against you</b>, and the first team to reach <b>151 loses</b>.</p>',
  deal_t:'Deal', deal_team:'Double-six set, 7 tiles each, nothing left over. The 0/0 counts as 20. Every other tile counts its dots.', deal_normal:'Double-six set, 7 tiles each, nothing left over. Every tile counts its dots, so the 0/0 counts as 0.',
  start:['Start','Round 1: whoever has the 6/6 plays it first. After that, the player who went out starts the next round.'],
  play:['Play','Match the number on either open end. Doubles sit across the line and don’t open new branches.'],
  cant_team:['Can’t play?','You don’t draw. The player before you gives you a tile of their choice, and your turn passes. If that leaves the giver with no tiles, the giver’s team wins the round.'],
  cant_normal:['Can’t play?','You pass, and it’s the next player’s turn.'],
  score:['Score','When a player goes out, their team wins the round. The other team adds the dots left in both their hands to its own score.'],
  fine:'Fine print',
  f_open:['Opening your score','A team’s first points only count if they are 20 or more. Until then the score stays at 0 and shows “closed”.'],
  f_lock:['Locked round','If all four players pass in a row, or both ends need a number whose seven tiles are all down, the round is locked. Each team adds up its tiles: the lower total wins and the other team adds its own total. If the totals are equal, nobody scores and the round is replayed. Either way, whoever locked the round (played the last tile) plays first in the next one.'],
  f_resh:['Reshuffle','If anyone is dealt 5 or more tiles with the same number, all tiles are reshuffled and dealt again. The game does this for you. Four of a number is fine.'],
  f_manners:['Table manners','No hints or signals to your partner, and no taking back a tile once it’s played.'],
},
ar:{
  m_sum:'<p>إنت وخويك الكمبيوتر تلعبون جولة ورا جولة ضد الكمبيوتر.</p><p><b>تخسر جولة وحدة ويخلص الماراثون.</b></p>',
  m1:['فوز بالجولة','العب بقوانين التسليم أو العادية، على حسب اختيارك.'],
  m2:['اختار طرف','اختار حبة من أطراف الخط. الجولة الجاية تكمّل من هالحبة نفسها، وكل واحد ياخذ حبات جديدة. والطرف اللي ما حوله مكان ما تقدر تختاره.'],
  m3:['التوزيع','حبة البداية موجودة على الطاولة، فتتوزع 27 حبة: لاعب من كل فريق ياخذ 6، وحبة وحدة تبقى مقلوبة.'],
  m4:['فوز بالألعاب','النقاط نفس العادة. كل ما الفريق الثاني وصل الحد (151، بعدين 302، بعدين 453 وهكذا)، تفوز بلعبة والماراثون يكمّل.'],
  m5:['نتيجتك','كم جولة فزت فيها ورا بعض. طاولتك تحفظ كل الجولات، وشاشة نهاية الجولة تبين لك خريطتها كلها.'],
  sum:'<p>فريقين، كل فريق اثنين. كل واحد قبال خويه.</p><p>نزّل كل حباتك عشان تفوز بالجولة. <b>النقاط ضدك</b>، وأول فريق يوصل <b>151 يخسر</b>.</p>',
  deal_t:'التوزيع', deal_team:'دومينو دبل ستة، كل واحد ياخذ 7 حبات، وما يبقى شي. الـ 0/0 بـ 20 نقطة، وباقي الحبات على عدد نقاطها.', deal_normal:'دومينو دبل ستة، كل واحد ياخذ 7 حبات، وما يبقى شي. كل حبة على عدد نقاطها، فالـ 0/0 بصفر.',
  start:['البداية','الجولة الأولى: اللي عنده 6/6 يفتح فيها. بعدها، اللي خلّص حباته يبدأ الجولة الجاية.'],
  play:['اللعب','نزّل حبة تطابق الرقم على أي طرف مفتوح. الدبل ينحط بالعرض وما يفتح أطراف جديدة.'],
  cant_team:['ما عندك لعب؟','ما تسحب. اللي قبلك يسلّمك حبة يختارها هو، ويروح دورك. ولو سلّم آخر حبة عنده، فريقه يفوز بالجولة.'],
  cant_normal:['ما عندك لعب؟','تدق، والدور يروح للي بعدك.'],
  score:['النقاط','لما واحد يخلّص حباته، فريقه يفوز بالجولة. والفريق الثاني ينضاف عليه مجموع النقاط اللي باقية في يدين لاعبينه.'],
  fine:'تفاصيل',
  f_open:['فتح العداد','أول نقاط على الفريق ما تنحسب إلا إذا كانت 20 أو أكثر. لين ذاك الوقت تبقى النقاط صفر ويطلع “مسكّر”.'],
  f_lock:['الجولة المقفولة','إذا الأربعة دقّوا ورا بعض، أو الطرفين يبون رقم كل حباته السبع نازلة، الجولة تنقفل. كل فريق يجمع حباته: الأقل يفوز، والفريق الثاني ينضاف عليه مجموعه. وإذا تعادلوا ما ينحسب على أحد شي وتنعاد الجولة. وفي الحالتين اللي قفل الجولة (نزّل آخر حبة) هو اللي يبدأ الجولة اللي بعدها.'],
  f_resh:['إعادة الخلط','إذا أحد جاه 5 حبات أو أكثر فيها نفس الرقم، الحبات تنخلط وتتوزع من جديد. اللعبة تسويها بروحها. أربع حبات من نفس الرقم عادي.'],
  f_manners:['آداب الطاولة','لا تأشر ولا تلمّح لخويك، وما في رجعة بعد ما تنزّل الحبة.'],
}};
function rulesHTML(kind){
  const R=RULES[LANG]||RULES.en, S=(a,pic)=>rStep(a[0],a[1],pic);
  if(kind==='marathon') return `<div class="rsum">${R.m_sum}</div><ol class="rsteps">${S(R.m1)}${S(R.m2)}${S(R.m3)}${S(R.m4)}${S(R.m5)}</ol>`;
  const team=kind==='team';
  return `<div class="rsum">${R.sum}</div>
    <ol class="rsteps">
    ${rStep(R.deal_t,team?R.deal_team:R.deal_normal,team?rTile(0,0):'')}
    ${S(R.start)}${S(R.play,rLine)}${S(team?R.cant_team:R.cant_normal)}${S(R.score)}
    </ol>
    <h3 class="rfine">${R.fine}</h3>
    ${team?rMore(...R.f_open):''}${rMore(...R.f_lock)}${team?rMore(...R.f_resh):''}${rMore(...R.f_manners)}`;
}
function startMarathon(mode){ leaveTable(); quitLocal(); menuView=null; renderMenu(); me=0; createGame(mode,['You','East','Partner','West'],['h','b','b','b'],{marathon:true}); }
function openMenu(v){menuView=v; const mo=$('more'); if(mo) mo.classList.remove('show'); renderMenu(); syncBack();}
// stop a game against the computer (pending bot moves see the phase change and do nothing)
function quitLocal(){ if(G&&!NET){ G.phase='idle'; G=null; me=0; render(); } }
function renderMenu(){
  const m=$('menu'), c=$('menuCard');
  if(!menuView){ m.classList.remove('show','full'); return; }
  m.classList.add('show'); m.classList.toggle('full',menuView==='lobby');
  let h='';
  if(menuView==='ingame'){
    h=`<h2>${t('menu')}</h2>`;
    if(NET) h+=`<p>${t('at_table',{c:`<span class="code" dir="ltr">${NET.code}</span>`})}</p><div class="col"><button class="btn" data-a="close">${t('back_game')}</button><button class="btn alt" data-a="hist">${t('hist_btn')}</button><button class="btn alt" data-a="leave">${t('leave_table')}</button></div>`;
    else h+=`<div class="col"><button class="btn" data-a="close">${t('resume')}</button>
      ${G?`<button class="btn alt" data-a="hist">${t('hist_btn')}</button><button class="btn alt" data-a="restart">${t('restart_game')}</button>`:''}
      <button class="btn alt" data-a="home">${t('quit_home')}</button></div>`;
  } else if(menuView==='lobby'){
    const L=NET.lobby, host=NET.role==='host';
    if(!L){ h=`<div class="lobby"><h2 class="center">${t('joining',{c:`<span class="code" dir="ltr">${NET.code}</span>`})}</h2><p class="muted center">${t('looking')}</p><button class="hlink" data-a="leave">${t('cancel')}</button></div>`; }
    else {
      const modeName=t(L.mode==='team'?'mode_team':'mode_normal');
      h=`<div class="lobby">
        <div class="lhead"><h2>${t('table')} <span class="code big" dir="ltr">${NET.code}</span></h2><p class="lmode">${modeName}</p></div>
        ${host&&canLink()?`<button class="btn copybtn" data-a="copy" id="copyBtn">${t('copy_link')}</button>`:''}
        ${host&&!canLink()?`<p class="muted center sub">${t('friends_code',{c:`<b dir="ltr">${NET.code}</b>`})}</p>`:''}
        <div class="lteams">
          <div class="lteam a"><div class="lt">${t('team_a')}</div>${lobbySeat(0)}${lobbySeat(2)}</div>
          <div class="lteam b"><div class="lt">${t('team_b')}</div>${lobbySeat(1)}${lobbySeat(3)}</div>
        </div>
        ${host?`<button class="btn startbtn" data-a="start">${t('start_game')}</button>`:`<p class="muted center">${t('wait_host')}</p>`}
        <button class="hlink" data-a="leave">${t('leave_table')}</button>
      </div>`;
    }
  } else if(menuView==='notfound'){
    h=`<h2>${t('nf_t')}</h2><p>${t('nf_b',{c:`<span class="code" dir="ltr">${NET?NET.code:''}</span>`})}</p><div class="col"><button class="btn" data-a="leaveback">${t('back_plain')}</button></div>`;
  } else if(menuView==='neterr'){
    h=`<h2>${t('ne_t')}</h2><p>${t('ne_b')}</p><div class="col"><button class="btn" data-a="leaveback">${t('back_plain')}</button></div>`;
  } else if(menuView==='hostgone'){
    h=`<h2>${t('hg_t')}</h2><p>${t('hg_b')}</p><div class="col"><button class="btn" data-a="leaveback">${t('back_menu')}</button></div>`;
  } else if(menuView==='history'){
    const my=TEAM(Math.max(me,0)), hs=(G&&G.history)||[];
    const team=x=>G?t('and',{a:esc(nm(x)),b:esc(nm(x+2))}):'';
    const cell=(e,x)=>(e.l!=null?e.l:1-e.w)===x?(e.stayed?`0 <small>${t('closed')}</small>`:`+${e.awarded}`):'';
    const rows=hs.map(e=>e.tie?`<tr><td>${e.r} <small>${t('locked')}</small></td><td colspan="2" class="muted">${t('tied_replayed')}</td></tr>`
      :`<tr><td>${e.r}${e.type==='locked'?` <small>${t('locked')}</small>`:''}</td><td>${cell(e,my)}</td><td>${cell(e,1-my)}</td></tr>`).join('');
    h=`<h2>${t('hist_t')}</h2><p class="muted sub" style="margin-top:0">${t('hist_sub',{n:TARGET})}</p>`+(hs.length?`<table class="hist"><thead><tr><th>${t('h_round')}</th><th>${t('your_team')}<small>${team(my)}</small></th><th>${t('other_team')}<small>${team(1-my)}</small></th></tr></thead>
      <tbody>${rows}</tbody><tfoot><tr><td>${t('total')}</td><td>${G.scores[my]}</td><td>${G.scores[1-my]}</td></tr></tfoot></table>`:`<p class="muted">${t('no_rounds')}</p>`)
      +`<div class="col"><button class="btn alt" data-a="close">${t('close')}</button></div>`;
  } else if(menuView==='rules'){
    const k=G&&G.mara?'marathon':isTeam()?'team':'normal';
    h=`<div class="rtop"><h2>${t(k==='marathon'?'marathon':k==='team'?'rules_team_t':'rules_normal_t')}</h2><button class="xbtn" data-a="close">${t('close')}</button></div><div class="rules">${rulesHTML(k)}</div>`+(k==='marathon'?`<div class="rules">${rulesHTML(isTeam()?'team':'normal')}</div>`:'')+`<div class="col"><button class="btn alt" data-a="close">${t('close')}</button></div>`;
  } else if(menuView==='skins'){
    h=`<div class="rtop"><h2>${t('skins')}</h2><button class="xbtn" data-a="close">${t('close')}</button></div>${skinsHTML()}`;
  }
  c.innerHTML=h; bindSkins(c);
  c.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>menuAction(b.dataset.a));
  c.querySelectorAll('[data-sit]').forEach(b=>b.onclick=()=>sit(+b.dataset.sit));
}
function sit(s){
  if(!NET||!NET.lobby) return;
  if(NET.role==='host'){
    const L=NET.lobby; if(L.seats[s]&&!L.seats[s].left) return;
    if(L.started) return;
    const cur=hostSeat(); L.seats[s]={peer:'HOST',name:NET.name}; if(cur>=0&&cur!==s) L.seats[cur]=null;
    broadcast(); renderMenu();
  } else NET.r.presence({want:s}).catch(()=>{});
}
function menuAction(a){
  if(a==='team'||a==='normal'){ leaveTable(); menuView=null; renderMenu(); me=0; createGame(a,['You','East','Partner','West'],['h','b','b','b']); }
  else if(a==='online'){ showHome('friends'); }
  else if(a==='back'){ showHome('main'); }
  else if(a==='home'){ quitLocal(); showHome('main'); }
  else if(a==='restart'){ if(G&&!NET){ const m=G.mode, mara=!!G.mara; quitLocal(); if(mara) startMarathon(m); else menuAction(m); } }
  else if(a==='share'||a==='copy'){ shareAction(a); }
  else if(a==='close'){ openMenu(null); }
  else if(a==='hist'){ openMenu('history'); }
  else if(a==='create'||a==='join'){
    const name=$('nameIn').value; if(!name.trim()){ $('onErr').textContent=t('err_name'); return; }
    let code;
    if(a==='create') code=newCode();
    else { code=$('codeIn').value.toUpperCase().replace(/[^A-Z]/g,''); if(code.length!==4){ $('onErr').textContent=t('err_code'); return; } }
    enterTable(a==='create'?'host':'guest',code,name);
  }
  else if(a==='start'){ startOnline(); }
  else if(a==='leave'){ leaveTable(); clearInvite(); showHome('main'); }
  else if(a==='leaveback'){ leaveTable(); showHome(inviteCode?'invite':'friends'); }
}


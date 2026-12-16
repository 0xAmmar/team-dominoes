/* ================= menus ================= */
/* How to play: a short summary first, then numbered steps with small tile pictures, then the fine print folded away. */
const rTile=(a,b,v)=>`<span class="rt">${tileSVG(a,b,!!v,18)}</span>`;
const rStep=(t,body,pic)=>`<li><div class="rs-t">${t}</div><div class="rs-b">${body}</div>${pic?`<div class="rs-pic">${pic}</div>`:''}</li>`;
const rMore=(t,body)=>`<details class="rmore"><summary>${t}</summary><p>${body}</p></details>`;
const rLine=`<span class="rline">${rTile(6,3)}${rTile(3,5)}${rTile(5,5,1)}${rTile(5,1)}</span>`;
function rulesHTML(kind){
  if(kind==='marathon') return `<div class="rsum"><p>You and a computer partner play round after round against the computer.</p><p><b>Lose one round and the run is over.</b></p></div>
    <ol class="rsteps">
    ${rStep('Win the round','Play with Team rules or Normal rules, whichever you picked.')}
    ${rStep('Pick an end','Choose one end tile of the line. That tile starts the next round in fresh space next to the last one, and everyone gets new tiles.')}
    ${rStep('Deal','The starting tile is already on the table, so 27 tiles are dealt: one player on each team gets 6, and one tile stays face down.')}
    ${rStep('Win games','Points work as usual. Each time the other team reaches the limit (151, then 302, then 453 and so on), you win a game and the run carries on.')}
    ${rStep('Your result','How many rounds in a row you won. The round-end screen shows a map of your whole path.')}
    </ol>`;
  const team=kind==='team';
  return `<div class="rsum"><p>Two teams of two. Partners sit opposite each other.</p><p>Play all your tiles to win the round. <b>Points count against you</b>, and the first team to reach <b>151 loses</b>.</p></div>
    <ol class="rsteps">
    ${rStep('Deal','Double-six set, 7 tiles each, nothing left over. '+(team?'The 0/0 counts as 20. Every other tile counts its dots.':'Every tile counts its dots, so the 0/0 counts as 0.'),team?rTile(0,0):'')}
    ${rStep('Start','Round 1: whoever has the 6/6 plays it first. After that, the player who went out starts the next round.')}
    ${rStep('Play','Match the number on either open end. Doubles sit across the line and don’t open new branches.',rLine)}
    ${team?rStep('Can’t play?','You don’t draw. The player before you gives you a tile of their choice, and your turn passes. If that leaves the giver with no tiles, the giver’s team wins the round.'):rStep('Can’t play?','You pass, and it’s the next player’s turn.')}
    ${rStep('Score','When a player goes out, their team wins the round. The other team adds the dots left in both their hands to its own score.')}
    </ol>
    <h3 class="rfine">Fine print</h3>
    ${team?rMore('Opening your score','A team’s first points only count if they are 20 or more. Until then the score stays at 0 and shows “closed”.'):''}
    ${rMore('Locked round','If all four players pass in a row, or both ends need a number whose seven tiles are all down, the round is locked. Each team adds up its tiles: the lower total wins and the other team adds its own total. A tie is replayed with no points. Whoever played the last tile starts the next round.')}
    ${team?rMore('Reshuffle','If anyone is dealt 5 or more tiles with the same number, all tiles are reshuffled and dealt again. The game does this for you. Four of a number is fine.'):''}
    ${rMore('Table manners','No hints or signals to your partner, and no taking back a tile once it’s played.')}`;
}
function startMarathon(mode){ leaveTable(); quitLocal(); menuView=null; renderMenu(); me=0; createGame(mode,['You','East','Partner','West'],['h','b','b','b'],{marathon:true}); }
function openMenu(v){menuView=v; const mo=$('more'); if(mo) mo.classList.remove('show'); renderMenu(); syncBack();}
// stop a game against the computer (pending bot moves see the phase change and do nothing)
function quitLocal(){ if(G&&!NET){ G.phase='idle'; G=null; me=0; render(); } }
function renderMenu(){
  const m=$('menu'), c=$('menuCard');
  if(!menuView){ m.classList.remove('show','full'); return; }
  m.classList.add('show'); m.classList.toggle('full',menuView==='lobby');
  const onlineOK=!!ROOM, onlineNote=ROOM===undefined?'<p class="muted sub">Connecting…</p>':(!ROOM?'<p class="muted sub">Online play needs an internet connection.</p>':'');
  let h='';
  if(menuView==='ingame'){
    h=`<h2>Menu</h2>`;
    if(NET) h+=`<p>You're at table <span class="code">${NET.code}</span></p><div class="col"><button class="btn" data-a="close">Back to game</button><button class="btn alt" data-a="hist">Score history</button><button class="btn alt" data-a="leave">Leave table</button></div>`;
    else h+=`<div class="col"><button class="btn" data-a="close">Resume</button>
      ${G?'<button class="btn alt" data-a="hist">Score history</button><button class="btn alt" data-a="restart">Restart this game</button>':''}
      <button class="btn alt" data-a="home">Quit to home</button></div>`;
  } else if(menuView==='online'){
    h=`<h2>Play online</h2><p>Your name</p><input class="txt" id="nameIn" maxlength="16" placeholder="Your name" value="${esc(lsGet('domName'))}">
      <div class="col"><button class="btn" data-a="create">Create a table</button></div>
      <p style="margin-top:16px">Or join a friend's table</p><input class="txt" id="codeIn" maxlength="4" placeholder="Table code" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:.2em">
      <div class="col"><button class="btn alt" data-a="join">Join table</button><button class="btn alt" data-a="back">Back</button></div><p class="err" id="onErr"></p>`;
  } else if(menuView==='lobby'){
    const L=NET.lobby, host=NET.role==='host';
    if(!L){ h=`<div class="lobby"><h2 class="center">Joining <span class="code">${NET.code}</span>…</h2><p class="muted center">Looking for the table.</p><button class="hlink" data-a="leave">Cancel</button></div>`; }
    else {
      const modeName=L.mode==='team'?'Team rules':'Normal';
      h=`<div class="lobby">
        <div class="lhead"><h2>Table <span class="code big">${NET.code}</span></h2><p class="lmode">${modeName}</p></div>
        ${host&&canLink()?'<button class="btn copybtn" data-a="copy" id="copyBtn">Copy invite link</button>':''}
        ${host&&!canLink()?`<p class="muted center sub">Friends join with code <b>${NET.code}</b></p>`:''}
        <div class="lteams">
          <div class="lteam a"><div class="lt">Team A</div>${lobbySeat(0)}${lobbySeat(2)}</div>
          <div class="lteam b"><div class="lt">Team B</div>${lobbySeat(1)}${lobbySeat(3)}</div>
        </div>
        ${host?'<button class="btn startbtn" data-a="start">Start game</button>':'<p class="muted center">Waiting for the host to start…</p>'}
        <button class="hlink" data-a="leave">Leave table</button>
      </div>`;
    }
  } else if(menuView==='notfound'){
    h=`<h2>Table not found</h2><p>No one is hosting table <span class="code">${NET?NET.code:''}</span> right now. Check the code, and make sure the host has the game open.</p><div class="col"><button class="btn" data-a="leaveback">Back</button></div>`;
  } else if(menuView==='neterr'){
    h=`<h2>Couldn't connect</h2><p>Check your internet connection and try again.</p><div class="col"><button class="btn" data-a="leaveback">Back</button></div>`;
  } else if(menuView==='hostgone'){
    h=`<h2>The host left</h2><p>The game was running on the host's phone, so it has stopped.</p><div class="col"><button class="btn" data-a="leaveback">Back to menu</button></div>`;
  } else if(menuView==='history'){
    const my=TEAM(Math.max(me,0)), hs=(G&&G.history)||[];
    const team=t=>G?`${esc(nm(t))} and ${esc(nm(t+2))}`:'';
    const cell=(e,t)=>(e.l!=null?e.l:1-e.w)===t?(e.stayed?'0 <small>closed</small>':`+${e.awarded}`):'';
    const rows=hs.map(e=>e.tie?`<tr><td>${e.r} <small>locked</small></td><td colspan="2" class="muted">Tied, replayed</td></tr>`
      :`<tr><td>${e.r}${e.type==='locked'?' <small>locked</small>':''}</td><td>${cell(e,my)}</td><td>${cell(e,1-my)}</td></tr>`).join('');
    h=`<h2>Score history</h2><p class="muted sub" style="margin-top:0">Points count against you. First team to ${TARGET} loses.</p>`+(hs.length?`<table class="hist"><thead><tr><th>Round</th><th>Your team<small>${team(my)}</small></th><th>Other team<small>${team(1-my)}</small></th></tr></thead>
      <tbody>${rows}</tbody><tfoot><tr><td>Total</td><td>${G.scores[my]}</td><td>${G.scores[1-my]}</td></tr></tfoot></table>`:'<p class="muted">No rounds finished yet.</p>')
      +`<div class="col"><button class="btn alt" data-a="close">Close</button></div>`;
  } else if(menuView==='rules'){
    const k=G&&G.mara?'marathon':isTeam()?'team':'normal';
    h=`<div class="rtop"><h2>${k==='marathon'?'Marathon':k==='team'?'Team rules':'Normal rules'}</h2><button class="xbtn" data-a="close" aria-label="Close">Close</button></div><div class="rules">${rulesHTML(k)}</div>`+(k==='marathon'?`<div class="rules">${rulesHTML(isTeam()?'team':'normal')}</div>`:'')+`<div class="col"><button class="btn alt" data-a="close">Close</button></div>`;
  }
  c.innerHTML=h;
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
    const name=$('nameIn').value; if(!name.trim()){ $('onErr').textContent='Enter your name first.'; return; }
    let code;
    if(a==='create') code=newCode();
    else { code=$('codeIn').value.toUpperCase().replace(/[^A-Z]/g,''); if(code.length!==4){ $('onErr').textContent='Enter the 4-letter table code.'; return; } }
    enterTable(a==='create'?'host':'guest',code,name);
  }
  else if(a==='start'){ startOnline(); }
  else if(a==='leave'){ leaveTable(); clearInvite(); showHome('main'); }
  else if(a==='leaveback'){ leaveTable(); showHome(inviteCode?'invite':'friends'); }
}


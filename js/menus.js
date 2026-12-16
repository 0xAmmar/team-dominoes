/* ================= menus ================= */
const RULES_TEAM=`<h2>Team rules</h2>
  <h3>Setup</h3><ul><li>Two teams; partners sit opposite. Double-six set, 7 tiles each, no draw pile.</li><li>The 0/0 is worth 20; every other tile is worth its pips. No signalling.</li></ul>
  <h3>Reshuffle</h3><ul><li>Anyone holding 5+ tiles with the same number must declare it before play; everything is redealt. 4 is allowed. The game checks this automatically.</li></ul>
  <h3>Starting</h3><ul><li>Round 1: the 6/6 holder opens with the 6/6. Later rounds: the player who went out opens with any tile. After a locked round, the player who locked it opens.</li></ul>
  <h3>Playing</h3><ul><li>Match an open end. Doubles don't branch. No take-backs.</li></ul>
  <h3>The Give Rule</h3><ul><li>Can't play? You don't draw — the player before you gives you a tile of their choice, and your turn passes.</li><li>Giving away your last tile ends the round (your team wins it).</li></ul>
  <h3>Locked round</h3><ul><li>4 passes in a row: the lower team total wins, and the other team adds its own total to its score. A tie is replayed with no score. Either way, the player who locked it starts the next round.</li></ul>
  <h3>Scoring</h3><ul><li>The losing team adds the pips left in its own hands to its score. The winning team adds nothing.</li><li>A team's first points must be 20+ to open its count; otherwise they don't count.</li><li>The first team to reach 151 loses.</li></ul>`;
const RULES_NORMAL=`<h2>Normal dominoes</h2>
  <h3>Setup</h3><ul><li>Two teams; partners sit opposite. Double-six set, 7 tiles each, no draw pile. Every tile is worth its pips (0/0 = 0).</li></ul>
  <h3>Play</h3><ul><li>Round 1: the 6/6 holder opens with the 6/6. Later rounds: the player who went out opens with any tile; after a locked round, the player who locked it opens.</li><li>Match an open end. If you can't play, you pass.</li></ul>
  <h3>Ending</h3><ul><li>First player out wins the round for their team. If all four pass in a row, the lower team total wins and the other team adds its own total; a tie is replayed.</li></ul>
  <h3>Scoring</h3><ul><li>The losing team adds the pips left in its own hands to its score. The winning team adds nothing.</li><li>The first team to reach 151 loses.</li></ul>`;
const RULES_MARATHON=`<h2>Marathon</h2>
  <h3>The run</h3><ul><li>You and a bot partner play round after round against two bots, with Team rules or Normal.</li><li>Lose any round and the run is over. Your result is how many rounds you won in a row.</li></ul>
  <h3>The line keeps going</h3><ul><li>Every round you win, pick one end of the line. That tile starts the next round, and the new line grows from it at 90 degrees.</li><li>The end you didn't pick is closed. Older rounds stay on the table, faded.</li></ul>
  <h3>Dealing</h3><ul><li>The starting tile is already on the table, so 27 tiles are dealt: one player on each team gets 6 and one tile stays face down.</li></ul>
  <h3>Points</h3><ul><li>The losing team adds the pips left in its own hands, as usual.</li><li>Each time the other team passes the limit (151, then 302, then 453 and so on), you win a game.</li></ul>`;
function startMarathon(mode){ leaveTable(); quitLocal(); menuView=null; renderMenu(); me=0; createGame(mode,['You','East','Partner','West'],['h','b','b','b'],{marathon:true}); }
function openMenu(v){menuView=v;renderMenu();}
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
    if(NET) h+=`<p>You're at table <span class="code">${NET.code}</span></p><div class="col"><button class="btn alt" data-a="close">Back to game</button><button class="btn alt" data-a="leave">Leave table</button></div>`;
    else h+=`<div class="col"><button class="btn" data-a="close">Resume</button>
      ${G?'<button class="btn alt" data-a="restart">Restart this game</button>':''}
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
    h=(isTeam()?RULES_TEAM:RULES_NORMAL)+`<div class="col"><button class="btn alt" data-a="close">Close</button></div>`;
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


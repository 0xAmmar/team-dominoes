/* ================= menus ================= */
const RULES_TEAM=`<h2>Team rules</h2>
  <h3>Setup</h3><ul><li>Two teams; partners sit opposite. Double-six set, 7 tiles each, no draw pile.</li><li>The 0/0 is worth 20; every other tile is worth its pips. No signalling.</li></ul>
  <h3>Reshuffle</h3><ul><li>Anyone holding 5+ tiles with the same number must declare it before play; everything is redealt. 4 is allowed. The game checks this automatically.</li></ul>
  <h3>Starting</h3><ul><li>Round 1: the 6/6 holder opens with the 6/6. Later rounds: last round's winner opens with any tile.</li></ul>
  <h3>Playing</h3><ul><li>Match an open end. Doubles don't branch. No take-backs.</li></ul>
  <h3>The Give Rule</h3><ul><li>Can't play? You don't draw — the player before you gives you a tile of their choice, and your turn passes.</li><li>Giving away your last tile ends the round (your team wins it).</li></ul>
  <h3>Locked round</h3><ul><li>4 passes in a row: lower team total wins. A tie is replayed with no score.</li></ul>
  <h3>Scoring</h3><ul><li>Winners score the losing team's remaining tiles.</li><li>A team's first score must be 20+ to open its count; otherwise it scores 0.</li><li>First to 151 wins.</li></ul>`;
const RULES_NORMAL=`<h2>Normal dominoes</h2>
  <h3>Setup</h3><ul><li>Two teams; partners sit opposite. Double-six set, 7 tiles each, no draw pile. Every tile is worth its pips (0/0 = 0).</li></ul>
  <h3>Play</h3><ul><li>Round 1: the 6/6 holder opens with the 6/6. Later rounds: last round's winner opens with any tile.</li><li>Match an open end. If you can't play, you pass.</li></ul>
  <h3>Ending</h3><ul><li>First player out wins the round for their team. If all four pass in a row, the lower team total wins; a tie is replayed.</li></ul>
  <h3>Scoring</h3><ul><li>Winners score the pips left in the losing team's hands. First to 151 wins.</li></ul>`;
function openMenu(v){menuView=v;renderMenu();}
function renderMenu(){
  const m=$('menu'), c=$('menuCard');
  if(!menuView){ m.classList.remove('show'); return; }
  m.classList.add('show');
  const onlineOK=!!ROOM, onlineNote=ROOM===undefined?'<p class="muted sub">Connecting…</p>':(!ROOM?'<p class="muted sub">Online play needs an internet connection.</p>':'');
  let h='';
  if(menuView==='start'||menuView==='ingame'){
    h=`<h2>${menuView==='start'?'Dominoes':'Menu'}</h2>`;
    if(NET) h+=`<p>You're at table <span class="code">${NET.code}</span></p><div class="col"><button class="btn alt" data-a="leave">Leave table</button><button class="btn alt" data-a="close">Back to game</button></div>`;
    else h+=`<p class="muted">Play against the computer${menuView==='ingame'?' (starts a new game)':''}:</p>
      <div class="col"><button class="btn" data-a="team">Team rules<br><span class="sub">Give rule · 0/0 = 20 · open with 20 · reshuffle</span></button>
      <button class="btn alt" data-a="normal">Normal<br><span class="sub">Classic block game · pass if you can't play</span></button></div>
      <p class="muted" style="margin-top:14px">Or play with friends on their own phones:</p>
      <div class="col"><button class="btn" data-a="online" ${onlineOK?'':'disabled'}>Play online</button></div>${onlineNote}
      ${menuView==='ingame'?'<div class="col"><button class="btn alt" data-a="close">Cancel</button></div>':''}`;
  } else if(menuView==='online'){
    h=`<h2>Play online</h2><p>Your name</p><input class="txt" id="nameIn" maxlength="16" placeholder="Your name" value="${esc(lsGet('domName'))}">
      <div class="col"><button class="btn" data-a="create">Create a table</button></div>
      <p style="margin-top:16px">Or join a friend's table</p><input class="txt" id="codeIn" maxlength="4" placeholder="Table code" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:.2em">
      <div class="col"><button class="btn alt" data-a="join">Join table</button><button class="btn alt" data-a="back">Back</button></div><p class="err" id="onErr"></p>`;
  } else if(menuView==='lobby'){
    const L=NET.lobby, host=NET.role==='host';
    if(!L){ h=`<h2>Joining <span class="code">${NET.code}</span>…</h2><p class="muted">Looking for the table.</p><div class="col"><button class="btn alt" data-a="leave">Cancel</button></div>`; }
    else {
      h=`<h2>Table <span class="code">${NET.code}</span></h2>
        <p class="sub muted">${host?'Send this code to your friends. They open this game, tap <b>Play online</b>, and join with it.':'Waiting for the host to start.'} Partners sit opposite each other; empty seats are played by bots.</p>
        <p><b>Mode:</b> ${host?`<button class="btn ${L.mode==='team'?'':'alt'}" data-a="mteam" style="padding:5px 10px;font-size:13px">Team rules</button> <button class="btn ${L.mode==='normal'?'':'alt'}" data-a="mnormal" style="padding:5px 10px;font-size:13px">Normal</button>`:(L.mode==='team'?'Team rules':'Normal')}</p>
        <div class="teams"><div><h3 style="margin:0">Team A</h3>${lobbySeat(0)}${lobbySeat(2)}</div><div><h3 style="margin:0;color:var(--them)">Team B</h3>${lobbySeat(1)}${lobbySeat(3)}</div></div>
        <div class="col">${host?'<button class="btn" data-a="start">Start game</button>':''}<button class="btn alt" data-a="leave">Leave</button></div>`;
    }
  } else if(menuView==='notfound'){
    h=`<h2>Table not found</h2><p>No one is hosting table <span class="code">${NET?NET.code:''}</span> right now. Check the code, and make sure the host has the game open.</p><div class="col"><button class="btn" data-a="leaveback">Back</button></div>`;
  } else if(menuView==='neterr'){
    h=`<h2>Couldn't connect</h2><p>Check your internet connection and try again.</p><div class="col"><button class="btn" data-a="leaveback">Back</button></div>`;
  } else if(menuView==='hostgone'){
    h=`<h2>The host left</h2><p>The game was running on the host's phone, so it has stopped.</p><div class="col"><button class="btn" data-a="leaveback">Back to menu</button></div>`;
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
  else if(a==='online'){ openMenu('online'); }
  else if(a==='back'){ openMenu('start'); }
  else if(a==='close'){ openMenu(null); }
  else if(a==='create'||a==='join'){
    const name=$('nameIn').value; if(!name.trim()){ $('onErr').textContent='Enter your name first.'; return; }
    let code;
    if(a==='create') code=newCode();
    else { code=$('codeIn').value.toUpperCase().replace(/[^A-Z]/g,''); if(code.length!==4){ $('onErr').textContent='Enter the 4-letter table code.'; return; } }
    enterTable(a==='create'?'host':'guest',code,name);
  }
  else if(a==='mteam'||a==='mnormal'){ NET.lobby.mode=a==='mteam'?'team':'normal'; broadcast(); renderMenu(); }
  else if(a==='start'){ startOnline(); }
  else if(a==='leave'){ leaveTable(); openMenu('start'); }
  else if(a==='leaveback'){ leaveTable(); openMenu('online'); }
}


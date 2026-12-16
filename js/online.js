/* ================= online ================= */
const CODE_CHARS='ABCDEFGHJKMNPQRSTUVWXYZ';
const newCode=()=>Array.from({length:4},()=>CODE_CHARS[Math.floor(Math.random()*CODE_CHARS.length)]).join('');
const cleanName=s=>String(s||'').replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁯]/g,'').trim().slice(0,16)||'Player';
async function enterTable(role,code,name,mode){
  name=cleanName(name); lsSet('domName',name);
  let r;
  for(let tries=0;;tries++){
    try{ r=await ROOM.join('dom-'+code.toLowerCase(),role); break; }
    catch(e){
      if(ROOM.peers){ r=ROOM; break; }                       // Claude room without named rooms
      if(role==='host'&&e&&e.type==='unavailable-id'&&tries<4){ code=newCode(); continue; }
      menuView='neterr'; NET={code}; renderMenu(); NET=null; return;
    }
  }
  NET={role,code,name,r,actN:0,seen:{},myPeer:null,hostPeer:null,found:false};
  G=null; me=0; pending=false; selKey=null;
  if(role==='host'){
    NET.lobby={mode:mode==='normal'?'normal':'team',started:false,seats:[{peer:'HOST',name},null,null,null]};
    await r.presence({code,name,host:true,want:null,act:null,st:{lobby:NET.lobby,g:null}}).catch(()=>{});
  } else {
    await r.presence({code,name,host:null,want:null,act:null,st:null}).catch(()=>{});
    setTimeout(()=>{ if(NET&&NET.role==='guest'&&!NET.found){ menuView='notfound'; renderMenu(); } },20000);
  }
  NET.unsub=r.onPeers(ch=>{ if(!NET||NET.r!==r) return; role==='host'?hostPeers(ch.peers):guestPeers(ch.peers); });
  menuView='lobby'; renderMenu(); render();
}
function leaveTable(){
  if(!NET) return;
  try{NET.unsub&&NET.unsub();}catch(e){}
  const r=NET.r; NET=null;
  if(r&&r!==ROOM&&r.leave) r.leave().catch(()=>{}); else if(r) r.presence({code:null,host:null,st:null,want:null,act:null}).catch(()=>{});
  G=null; me=0; render();
}
function broadcast(){
  if(!NET||NET.role!=='host') return;
  const g=G?{...G,log:G.log.slice(-6)}:null;
  NET.r.presence({st:{lobby:NET.lobby,g}}).catch(()=>{});
}
function hostSeat(){return NET.lobby.seats.findIndex(x=>x&&x.peer==='HOST');}
function hostPeers(peers){
  const L=NET.lobby, seats=L.seats, started=L.started;
  const guests=peers.filter(p=>!(p.isMe&&p.sameTab)&&p.kind==='viewer'&&p.presence&&p.presence.code===NET.code&&!p.presence.host);
  const live=new Set(guests.map(p=>p.peer));
  let changed=false;
  seats.forEach((x,s)=>{ if(x&&x.peer!=='HOST'&&!x.left&&!live.has(x.peer)){
    if(!started) seats[s]=null;
    else { // give them 60s to come back (rejoining with the code returns the seat); then a bot takes over
      x.left=true; addLog(`${x.name} disconnected — waiting ${TURN_MS/1000}s for them to return.`); const pid=x.peer;
      setTimeout(()=>{ if(!NET||NET.lobby!==L||!G) return; const y=seats[s];
        if(y&&y.left&&y.peer===pid&&G.ctrl[s]!=='b'){ G.ctrl[s]='b'; addLog(`${y.name} didn't return — a bot plays for them.`); commit(); } },TURN_MS);
    }
    changed=true; }});
  const free=s=>!seats[s]||seats[s].left;
  for(const p of guests){
    const pr=p.presence, name=cleanName(pr.name);
    let cur=seats.findIndex(x=>x&&!x.left&&x.peer===p.peer);
    const want=Number.isInteger(pr.want)&&pr.want>=0&&pr.want<4?pr.want:null;
    if(cur<0||(want!==null&&want!==cur&&!started)){
      let target=want!==null&&free(want)?want:(cur<0?[0,1,2,3].find(free):undefined);
      if(target!==undefined&&target!==cur){
        if(cur>=0) seats[cur]=null;
        seats[target]={peer:p.peer,name}; cur=target; changed=true;
        if(started){ G.ctrl[target]='h'; G.names[target]=name; addLog(`${name} joined.`); }
      }
    }
    const a=pr.act;
    if(started&&cur>=0&&a&&typeof a==='object'&&Number.isInteger(a.n)&&a.n>(NET.seen[p.peer]||0)){
      NET.seen[p.peer]=a.n; applyAct(cur,a); changed=false;
    } else if(a&&Number.isInteger(a.n)&&!(p.peer in NET.seen)) NET.seen[p.peer]=a.n;
  }
  if(changed){ if(started){ commit(); } else { broadcast(); if(menuView==='lobby') renderMenu(); } }
}
function guestPeers(peers){
  const mine=peers.find(p=>p.isMe&&p.sameTab); if(mine) NET.myPeer=mine.peer;
  const host=peers.find(p=>p.kind==='viewer'&&p.presence&&p.presence.host&&p.presence.code===NET.code&&p.presence.st);
  if(!host){ if(NET.found){ NET.hostGone=true; menuView='hostgone'; renderMenu(); } return; }
  NET.found=true; NET.hostGone=false;
  const st=host.presence.st; if(!st||!st.lobby) return;
  NET.lobby=st.lobby;
  const seat=st.lobby.seats.findIndex(x=>x&&!x.left&&x.peer===NET.myPeer);
  if(st.lobby.started&&st.g){
    const g=st.g;
    if(g.seq!==lastSeq){ pending=false; lastSeq=g.seq; }
    G=g; me=seat;
    if(menuView==='lobby'||menuView==='notfound'){ menuView=null; renderMenu(); }
    render();
  } else { G=null; me=0; render(); if(menuView==='lobby') renderMenu(); }
}
function lobbySeat(s){
  const L=NET.lobby, x=L&&L.seats[s];
  const mineSeat=NET.role==='host'?x&&x.peer==='HOST':x&&x.peer===NET.myPeer;
  const free=!x||x.left;
  if(free) return `<button class="seat2 empty" data-sit="${s}"><span class="av">+</span><span>Sit here</span></button>`;
  return `<div class="seat2${mineSeat?' me':''}"><span class="av">${esc(x.name.trim().charAt(0).toUpperCase()||'?')}</span><span class="nm2">${esc(x.name)}${mineSeat?' <small>(you)</small>':''}</span></div>`;
}
function startOnline(){
  const L=NET.lobby;
  const names=L.seats.map((x,s)=>x?x.name:['Bot 1','Bot 2','Bot 3','Bot 4'][s]);
  const ctrl=L.seats.map(x=>x?'h':'b');
  L.started=true; me=hostSeat(); menuView=null; renderMenu();
  createGame(L.mode,names,ctrl);
}



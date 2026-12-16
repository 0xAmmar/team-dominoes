/* ================= transport: phone-to-phone (PeerJS) ================= */
// TURN relay (Metered.ca) so phones behind carrier NAT can reach each other.
// PeerJS's built-in relay hosts no longer exist, so without this most mobile joins fail.
const ICE_SERVERS=[
  {urls:'stun:stun.relay.metered.ca:80'},
  {urls:'stun:stun.l.google.com:19302'},
  {urls:['turn:global.relay.metered.ca:80','turn:global.relay.metered.ca:80?transport=tcp','turn:global.relay.metered.ca:443','turns:global.relay.metered.ca:443?transport=tcp'],
   username:'cb47cc769e992978f23c51b0',credential:'2jN6cTeGU+GqNYI6'}
];
const PEER_OPTS={config:{iceServers:ICE_SERVERS,sdpSemantics:'unified-plan'}};
function peerRoom(){
  return { join:(name,role)=>new Promise((res,rej)=>{
    const hostId='tdomino-'+name, subs=[]; let own={}, opened=false;
    let peersList=()=>[];
    const notify=()=>{ const ps=peersList(); subs.forEach(f=>{ try{ f({peers:ps,joined:[],left:[],updated:[]}); }catch(e){ console.error(e); } }); };
    const timers=[], HB=10000, DEAD=30000;   // heartbeat every 10s; a silent peer is dropped after 30s (phones rarely send a clean close)
    const api={ presence:async()=>{}, onPeers:(f)=>{ subs.push(f); setTimeout(notify,0); return ()=>{ const i=subs.indexOf(f); if(i>=0) subs.splice(i,1); }; }, leave:async()=>{ timers.forEach(clearInterval); try{peer.destroy();}catch(e){} } };
    const merge=patch=>{ for(const k in patch){ if(patch[k]===null) delete own[k]; else own[k]=patch[k]; } };
    let peer;
    if(role==='host'){
      peer=new Peer(hostId,PEER_OPTS);
      const conns=new Map();
      peersList=()=>[{peer:hostId,isMe:true,sameTab:true,kind:'viewer',presence:own},
        ...[...conns.entries()].filter(([,c])=>c.open).map(([pid,c])=>({peer:pid,isMe:false,sameTab:false,kind:'viewer',presence:c.presence}))];
      api.presence=async patch=>{ merge(patch); for(const c of conns.values()) if(c.open) try{ c.conn.send({t:'p',p:own}); }catch(e){} };
      peer.on('connection',conn=>{
        const rec={conn,presence:{},open:false,seen:Date.now()}; conns.set(conn.peer,rec);
        conn.on('open',()=>{ rec.open=true; rec.seen=Date.now(); try{conn.send({t:'p',p:own});}catch(e){} notify(); });
        conn.on('data',d=>{ rec.seen=Date.now(); if(d&&d.t==='p'&&d.p&&typeof d.p==='object'){ rec.presence=d.p; notify(); } });
        conn.on('close',()=>{ conns.delete(conn.peer); notify(); });
        conn.on('error',()=>{});
      });
      timers.push(setInterval(()=>{                       // host heartbeat out, and drop guests that went silent
        const now=Date.now(); let ch=false;
        for(const [pid,c] of conns){
          if(c.open&&now-c.seen>DEAD){ try{c.conn.close();}catch(e){} conns.delete(pid); ch=true; continue; }
          if(c.open) try{ c.conn.send({t:'h'}); }catch(e){}
        }
        if(ch) notify();
      },HB));
    } else {
      peer=new Peer(PEER_OPTS);
      let conn=null, hostP=null, myId=null;
      peersList=()=>[{peer:myId,isMe:true,sameTab:true,kind:'viewer',presence:own},...(hostP?[{peer:hostId,isMe:false,sameTab:false,kind:'viewer',presence:hostP}]:[])];
      api.presence=async patch=>{ merge(patch); if(conn&&conn.open) try{ conn.send({t:'p',p:own}); }catch(e){} };
      peer.on('open',id=>{
        myId=id;
        conn=peer.connect(hostId,{reliable:true});
        let seenHost=Date.now();
        conn.on('open',()=>{ seenHost=Date.now(); try{conn.send({t:'p',p:own});}catch(e){} });
        conn.on('data',d=>{ seenHost=Date.now(); if(d&&d.t==='p'&&d.p&&typeof d.p==='object'){ hostP=d.p; notify(); } });
        timers.push(setInterval(()=>{                     // guest heartbeat out; if the host goes silent, treat it as gone
          if(conn&&conn.open) try{ conn.send({t:'h'}); }catch(e){}
          if(hostP&&Date.now()-seenHost>DEAD){ hostP=null; notify(); }
        },HB));
        conn.on('close',()=>{ hostP=null; notify(); });
        conn.on('error',()=>{});
      });
    }
    peer.on('open',()=>{ opened=true; res(api); });
    peer.on('disconnected',()=>{ try{ if(!peer.destroyed) peer.reconnect(); }catch(e){} });
    peer.on('error',e=>{ if(!opened) rej(e); });
  }) };
}


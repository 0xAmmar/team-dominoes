/* ================= sound effects =================
   Every sound is made on the spot with Web Audio, so there are no sound files to load.
   A sound is a function (audio context, start time, output) that schedules its own notes; the same
   functions can be rendered to a file for listening tests. Sounds follow the game state (sfxCheck, called
   from render), so the host, the guests and a game against the computer all hear the same things. */
let soundOn=lsGet('domSound')!=='off', ACX=null, AOUT=null;
const NOISE=new WeakMap();
function noiseBuf(c){ let b=NOISE.get(c); if(!b){ b=c.createBuffer(1,c.sampleRate,c.sampleRate); const d=b.getChannelData(0); let s=1234567;
  for(let i=0;i<d.length;i++){ s=(s*1103515245+12345)&0x7fffffff; d[i]=s/0x3fffffff-1; } NOISE.set(c,b); } return b; }
// a burst of filtered noise: the "tick" of a tile
function tick(c,t,out,{f=2500,q=1.2,g=.5,d=.04,off=0}={}){
  const s=c.createBufferSource(), bp=c.createBiquadFilter(), a=c.createGain(); s.buffer=noiseBuf(c);
  bp.type='bandpass'; bp.frequency.value=f; bp.Q.value=q; a.gain.setValueAtTime(g,t); a.gain.exponentialRampToValueAtTime(.0001,t+d);
  s.connect(bp); bp.connect(a); a.connect(out); s.start(t,off%0.9,d+.02);
}
// a tone that drops or holds: the "body" of a knock, or a note
function tone(c,t,out,{f=200,f2=null,g=.5,d=.1,type='sine',a=.002}={}){
  const o=c.createOscillator(), v=c.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+d);
  v.gain.setValueAtTime(.0001,t); v.gain.exponentialRampToValueAtTime(g,t+a); v.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(v); v.connect(out); o.start(t); o.stop(t+d+.02);
}
const SFX={
  // a tile laid on the table
  place(c,t,o){ tick(c,t,o,{f:2600,g:1.3,d:.035}); tone(c,t,o,{f:190,f2:95,g:.75,d:.07}); },
  // a tile slammed down: heavier, with a small bounce
  slam(c,t,o){ tick(c,t,o,{f:1700,q:.8,g:1.8,d:.06}); tone(c,t,o,{f:130,f2:48,g:1.1,d:.16}); tick(c,t+.085,o,{f:3000,g:.6,d:.025,off:.3}); tone(c,t+.085,o,{f:170,f2:100,g:.3,d:.05}); },
  // two knocks on the table: can't play
  knock(c,t,o){ for(const [dt,g] of [[0,.6],[.17,.48]]){ tone(c,t+dt,o,{f:230,f2:120,g,d:.09}); tick(c,t+dt,o,{f:900,q:2,g:g*.5,d:.03,off:dt}); } },
  // tiles being mixed and dealt
  shuffle(c,t,o){ let s=7; for(let i=0;i<16;i++){ s=(s*16807)%2147483647; const r=s/2147483647, dt=i*.045+r*.03; tick(c,t+dt,o,{f:1500+r*2600,q:1.5,g:.45+r*.45,d:.03,off:r*.8}); if(i%3===0) tone(c,t+dt,o,{f:210+r*80,f2:120,g:.22,d:.05}); } },
  // a tile pushed across the table to another player
  slide(c,t,o){ const s=c.createBufferSource(), bp=c.createBiquadFilter(), a=c.createGain(); s.buffer=noiseBuf(c); bp.type='bandpass'; bp.Q.value=1.4;
    bp.frequency.setValueAtTime(500,t); bp.frequency.exponentialRampToValueAtTime(2200,t+.22); a.gain.setValueAtTime(.0001,t); a.gain.exponentialRampToValueAtTime(.8,t+.08); a.gain.exponentialRampToValueAtTime(.0001,t+.26);
    s.connect(bp); bp.connect(a); a.connect(o); s.start(t,.1,.3); tick(c,t+.25,o,{f:2400,g:.8,d:.03}); },
  // your turn: one soft note
  turn(c,t,o){ tone(c,t,o,{f:880,g:.22,d:.16,a:.01}); tone(c,t,o,{f:1320,g:.08,d:.12,a:.01}); },
  // round won: three notes going up
  win(c,t,o){ [523.25,659.25,783.99].forEach((f,i)=>{ tone(c,t+i*.11,o,{f,g:.3,d:.32,type:'triangle',a:.008}); tone(c,t+i*.11,o,{f:f*2,g:.06,d:.2,a:.008}); }); },
  // game won: the same, carried up to the top
  gamewin(c,t,o){ [523.25,659.25,783.99,1046.5,1318.5].forEach((f,i)=>{ tone(c,t+i*.12,o,{f,g:.3,d:i===4?.7:.34,type:'triangle',a:.008}); tone(c,t+i*.12,o,{f:f*2,g:.05,d:.25,a:.008}); }); },
  // round lost: two notes going down
  lose(c,t,o){ tone(c,t,o,{f:392,g:.28,d:.3,type:'triangle',a:.01}); tone(c,t+.2,o,{f:311.13,g:.28,d:.5,type:'triangle',a:.01}); },
};
function audioCtx(){
  if(ACX) return ACX;
  const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return null;
  try{ ACX=new AC(); const comp=ACX.createDynamicsCompressor(); AOUT=ACX.createGain(); AOUT.gain.value=.8; AOUT.connect(comp); comp.connect(ACX.destination); }catch(e){ ACX=null; }
  return ACX;
}
// phones only let sound start from a touch, so the first touch anywhere wakes the audio up
function wakeAudio(){ if(!soundOn) return; const c=audioCtx(); if(c&&c.state!=='running') c.resume().catch(()=>{}); }
function sfx(name,delay){
  if(!soundOn||!SFX[name]) return;
  const c=audioCtx(); if(!c) return;
  if(c.state!=='running'){ c.resume&&c.resume().catch(()=>{}); return; }   // not woken yet: stay silent, don't queue
  try{ SFX[name](c,c.currentTime+.02+(delay||0),AOUT); }catch(e){}
}
function setSound(on){
  soundOn=!!on; lsSet('domSound',soundOn?'on':'off');
  const b=$('soundBtn'); if(b) b.textContent=t('sound',{s:t(soundOn?'snd_on':'snd_off')});
  if(soundOn){ wakeAudio(); sfx('place'); }
}
/* What changed since the last look at the game decides the sound. The first look at a game is silent
   if the round is already under way (joining a table late). */
let sfxPrev=null;
function sfxCheck(){
  if(!G||G.phase==='idle'){ sfxPrev=null; return; }
  const cur={id:G.round+'|'+G.deal+'|'+(G.mara?G.mara.step:''),n:G.line.length,phase:G.phase,passes:G.passes,
    give:G.phase==='give'?G.giver+'>'+G.receiver+'|'+G.line.length+'|'+G.hands[G.receiver].length:'',
    recv:G.recv?G.recv.seat+':'+tkey(G.recv.tile):'',turn:G.phase==='play'?G.turn:-1};
  const p=sfxPrev; sfxPrev=cur;
  if(!p&&(cur.n||cur.phase==='roundEnd')) return;   // a game already under way
  if(!p||cur.id!==p.id||cur.n<p.n){ sfx('shuffle'); if(cur.turn===me) sfx('turn',.85); return; }
  let wait=0;
  if(cur.n>p.n){ sfx(G.slam?'slam':'place'); wait=.3; }
  if(cur.give&&cur.give!==p.give) sfx('knock'); else if(cur.passes>p.passes&&cur.phase==='play') sfx('knock',wait);
  if(cur.recv&&cur.recv!==p.recv) sfx('slide');
  if(cur.phase==='roundEnd'&&p.phase!=='roundEnd'){
    const r=G.result||{}, won=!r.tie&&r.w===TEAM(Math.max(me,0));
    if(G.mara&&r.runOver) sfx('lose',.45); else if(G.mara&&r.gameWon) sfx('gamewin',.45);
    else if(r.over) sfx(won?'gamewin':'lose',.45); else if(!r.tie) sfx(won?'win':'lose',.45);
  } else if(cur.turn===me&&p.turn!==me) sfx('turn',wait);
}
if(typeof module!=='undefined') module.exports={SFX};

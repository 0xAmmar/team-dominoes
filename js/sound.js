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
// ceramic against ceramic: a hard click and a few ringing notes that die in a few hundredths of a second
function clack(c,t,out,{modes,d,g=.5,det=0}){
  tick(c,t,out,{f:5200,q:.5,g:g*1.2,d:.006,off:det});
  modes.forEach((f,i)=>tone(c,t,out,{f:f*(1+det*.06),g:g/(1+i*.55),d:d/(1+i*.35),a:.0006}));
}
// three tiles that sound a little different (bright, deep, and one that tips flat with a double tap); one is picked at random each time
const CLACKS=[{modes:[2200,3600,5300,7100],d:.03},{modes:[1400,2500,3900,5600],d:.045},{modes:[1800,2950,4400,6300],d:.035,dbl:true}];
function tileHit(c,t,out,g,det){ const v=CLACKS[Math.floor(Math.random()*CLACKS.length)]; det=det===undefined?Math.random()*.5:det;
  clack(c,t,out,{...v,g,det}); if(v.dbl) clack(c,t+.011,out,{...v,g:g*.55,det:det+.3}); }
// what the table adds under the tile. Each board skin names its material (js/skins.js); felt is a soft, muffled pat.
const TABLE={
  felt(c,t,out,g){ const s=c.createBufferSource(), lp=c.createBiquadFilter(), a=c.createGain(); s.buffer=noiseBuf(c); lp.type='lowpass'; lp.frequency.value=420; lp.Q.value=.4;
    a.gain.setValueAtTime(g*1.6,t); a.gain.exponentialRampToValueAtTime(.0001,t+.07); s.connect(lp); lp.connect(a); a.connect(out); s.start(t,.2,.09); tone(c,t,out,{f:105,f2:58,g:g*.7,d:.08}); },
};
const tableHit=(c,t,out,g)=>(TABLE[typeof BOARD_MATERIAL!=='undefined'&&BOARD_MATERIAL[SKIN.board]]||TABLE.felt)(c,t,out,g);
const SFX={
  // a tile laid on the table, touching the tile next to it
  place(c,t,o){ tileHit(c,t,o,.5); tableHit(c,t,o,.3); },
  // a tile slammed down: harder, the table takes the blow, and the tile rattles twice as it settles
  slam(c,t,o){ tileHit(c,t,o,.9); tableHit(c,t,o,.95); tileHit(c,t+.07,o,.3); tileHit(c,t+.115,o,.14); },
  // a button pressed: one light tap
  tap(c,t,o){ tick(c,t,o,{f:3400,q:1.1,g:1.1,d:.012}); tone(c,t,o,{f:1500,g:.2,d:.025,a:.0006}); tone(c,t,o,{f:240,f2:150,g:.25,d:.03}); },
  // the title tile lifted off the table: a short rush of air going up
  lift(c,t,o){ const s=c.createBufferSource(), bp=c.createBiquadFilter(), a=c.createGain(); s.buffer=noiseBuf(c); bp.type='bandpass'; bp.Q.value=1;
    bp.frequency.setValueAtTime(350,t); bp.frequency.exponentialRampToValueAtTime(2600,t+.22); a.gain.setValueAtTime(.0001,t); a.gain.exponentialRampToValueAtTime(.65,t+.12); a.gain.exponentialRampToValueAtTime(.0001,t+.26);
    s.connect(bp); bp.connect(a); a.connect(o); s.start(t,.3,.3); },
  // the title tile slammed back down: a big heavy tile, the table booms and the dust hisses out
  bigslam(c,t,o){ clack(c,t,o,{modes:[900,1500,2300,3400],d:.07,g:.7}); tableHit(c,t,o,1.05); tone(c,t,o,{f:85,f2:38,g:.85,d:.3});
    tileHit(c,t+.09,o,.25); tileHit(c,t+.15,o,.12);
    const s=c.createBufferSource(), hp=c.createBiquadFilter(), a=c.createGain(); s.buffer=noiseBuf(c); hp.type='highpass'; hp.frequency.value=2500;
    a.gain.setValueAtTime(.0001,t+.02); a.gain.exponentialRampToValueAtTime(.16,t+.08); a.gain.exponentialRampToValueAtTime(.0001,t+.55); s.connect(hp); hp.connect(a); a.connect(o); s.start(t+.02,.4,.55); },
  // two knocks on the table: can't play
  knock(c,t,o){ for(const [dt,g] of [[0,.6],[.17,.48]]){ tone(c,t+dt,o,{f:230,f2:120,g,d:.09}); tick(c,t+dt,o,{f:900,q:2,g:g*.5,d:.03,off:dt}); } },
  // tiles being mixed on the table: many small clacks over a soft rustle
  shuffle(c,t,o){ for(let i=0;i<18;i++){ const r=Math.random(); tileHit(c,t+i*.042+r*.03,o,.07+r*.12); if(i%4===0) tableHit(c,t+i*.042,o,.07); } },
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
  const go=()=>{ try{ SFX[name](c,c.currentTime+.02+(delay||0),AOUT); }catch(e){} };
  if(c.state==='running'){ go(); return; }
  // not woken yet: play only if the audio wakes within a moment (the very first tap); never queue sounds up
  const t0=Date.now(); if(c.resume) c.resume().then(()=>{ if(Date.now()-t0<300) go(); }).catch(()=>{});
}
function setSound(on){
  soundOn=!!on; lsSet('domSound',soundOn?'on':'off');
  const b=$('soundBtn'); if(b) b.textContent=t('sound',{s:t(soundOn?'snd_on':'snd_off')});
  if(soundOn){ wakeAudio(); sfx('tap'); }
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
// every button gives a light tap, except the ones that bring their own sound (tiles, Play / Give, the language switch)
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('button'); if(!b||b.disabled) return;
  if(b.closest('#hand,#actions')||b.dataset.lang!==undefined||b.id==='soundBtn'||b.dataset.sound!==undefined) return; sfx('tap'); },true);
if(typeof module!=='undefined') module.exports={SFX};

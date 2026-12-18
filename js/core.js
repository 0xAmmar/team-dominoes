/* ================= basics ================= */
const TARGET=151;
let G=null, me=0, NET=null, ROOM, selKey=null, pending=false, lastSeq=-1, menuView=null;
let SPEEDS=[['Slow',1500],['Normal',900],['Fast',380]],speedIx=1;
const delay=()=>SPEEDS[speedIx][1];
const TEAM=p=>p%2;
const isTeam=()=>!G||G.mode!=='normal';
const val=t=>(t[0]===0&&t[1]===0&&isTeam())?20:t[0]+t[1];
const has=(t,n)=>t[0]===n||t[1]===n;
const sumHand=h=>h.reduce((s,t)=>s+val(t),0);
const tkey=t=>t[0]+'-'+t[1];
const engine=()=>!NET||NET.role==='host';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const nm=s=>s===me?t('you'):seatName(G.names[s]);
const nmH=s=>esc(nm(s));
const lsGet=k=>{try{return localStorage.getItem(k)||''}catch(e){return ''}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};

/* ================= tile drawing =================
   Every colour of a tile is a CSS variable, so a tile skin (css/style.css, js/skins.js) recolours all tiles at once. */
const PIPS={0:[],1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8]};
function pipIdx(n,v){ if(n===6) return v?[0,2,3,5,6,8]:[0,1,2,6,7,8]; return PIPS[n]; }
function tileSVG(a,b,v,u){
  const W=v?u:2*u,H=v?2*u:u;
  let s=`<svg class="t" width="${W}" height="${H}" viewBox="0 0 ${v?20:40} ${v?40:20}">`;
  s+=`<rect x=".6" y=".6" width="${v?18.8:38.8}" height="${v?38.8:18.8}" rx="3" fill="var(--tile)" stroke="var(--tile-edge)" stroke-width="1"/>`;
  s+=v?`<line x1="3" y1="20" x2="17" y2="20" stroke="var(--line)" stroke-width="1"/>`:`<line x1="20" y1="3" x2="20" y2="17" stroke="var(--line)" stroke-width="1"/>`;
  const half=(n,ox,oy)=>{for(const k of pipIdx(n,v)){s+=`<circle cx="${ox+[4.6,10,15.4][k%3]}" cy="${oy+[4.6,10,15.4][Math.floor(k/3)]}" r="1.9" fill="var(--pip)"/>`;}};
  half(a,0,0); v?half(b,0,20):half(b,20,0);
  if(a===0&&b===0&&isTeam()) s+=`<text x="${v?10:20}" y="${v?21.8:12}" font-size="5" text-anchor="middle" fill="var(--mark)" font-weight="700">20</text>`;
  return s+'</svg>';
}


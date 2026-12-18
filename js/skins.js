/* ================= skins: tile colours and boards =================
   A skin is only a name here. What it looks like is a block of CSS variables in css/style.css
   ([data-tiles="…"] for tiles, [data-board="…"] for the board), switched on by an attribute on <html>.
   The choice is kept on this device and never sent to the other players, so everyone sees their own.
   To add a skin: add its block of variables to the CSS, its name here, and its label (sk_…) to js/i18n.js. */
const SKINS={tiles:['classic','onyx'], board:['felt','royal']};
const BOARD_MATERIAL={felt:'felt', royal:'felt'};   // what the table is made of: decides how a tile sounds when it lands (js/sound.js)
const SKIN_KEYS={tiles:'domTiles', board:'domBoard'};
const SKIN={tiles:'classic', board:'felt'};
function applySkin(kind,k){
  if(!SKINS[kind].includes(k)) k=SKINS[kind][0];
  SKIN[kind]=k; document.documentElement.setAttribute('data-'+kind,k);
  return k;
}
function setSkin(kind,k){ lsSet(SKIN_KEYS[kind],applySkin(kind,k)); }
function initSkins(){ for(const kind in SKINS) applySkin(kind,lsGet(SKIN_KEYS[kind])); }

/* The picker: every choice is shown as a piece of the table, two tiles lying on the felt. A tile skin is
   shown on the board you have now, and a board is shown under the tiles you have now. */
function skinsHTML(){
  const pair=`<span class="skpair" dir="ltr">${tileSVG(6,3,false,30)}${tileSVG(3,3,true,30)}</span>`;
  const group=kind=>`<h3 class="sklab">${t('sk_'+kind)}</h3><div class="skgrid" role="radiogroup" aria-label="${t('sk_'+kind)}">`+
    SKINS[kind].map(k=>{ const on=SKIN[kind]===k;
      return `<button class="skopt${on?' on':''}" role="radio" aria-checked="${on}" data-pick="${kind}:${k}"><span class="skpic feltbg" data-${kind}="${k}" aria-hidden="true">${pair}</span><span class="sknm">${t('sk_'+k)}</span></button>`; }).join('')+`</div>`;
  return `<div class="skins">${group('tiles')}${group('board')}</div>`;
}
function bindSkins(root){
  root.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{
    const [kind,k]=b.dataset.pick.split(':'); setSkin(kind,k);
    root.querySelectorAll(`[data-pick^="${kind}:"]`).forEach(x=>{ const on=x===b; x.classList.toggle('on',on); x.setAttribute('aria-checked',on); });
  });
}

/* ================= marathon board: one table that keeps growing =================
   Every round of a marathon is laid on the same table, attached to the tile the player picked.
   The line may wander anywhere (straight, left or right at random), inside these rules:

   1. Gap: tiles that aren't neighbours stay one tile-width apart (half beside a crosswise double).
   2. One round, one screen: a round is kept inside a screen-sized patch (the "frame") chosen where
      the table is emptiest around its start tile.
   3. Two ways out: after every tile, each end of the line must still have its own path to open
      table that doesn't need the other end's path. This is what stops the line trapping itself.
   4. Room for the next round: each end is steered to stay somewhere a new round could start from,
      more strictly once someone is down to two tiles.

   Units: h = half a tile-width. A tile is 4h x 2h. Coordinates are whole numbers of h, y grows down.
   Directions: 0 east, 1 south, 2 west, 3 north. */
const MDX=[1,0,-1,0],MDY=[0,1,0,-1],MGN=512,MOFF=256,MMV=['S','L','R'];
const mOpp=d=>(d+2)&3,mLeft=d=>(d+3)&3,mRight=d=>(d+1)&3;

class MaraLayout{
  constructor(){
    this.P={g:2,needK:6,AL:156,thrEarly:.6,cap:2.2};
    this.Wf=26;this.Hf=48;this.tiles=[];this.links=[];
    this.blk=new Uint8Array(MGN*MGN);this.st=new Uint32Array(MGN*MGN);this.st4=new Uint32Array(MGN*MGN*4);this.par=new Int32Array(MGN*MGN*4);this.q=new Int32Array(MGN*MGN);
    this.sid=0;this.ox=0;this.oy=0;this.round=0;this.bbox=null;this.all=null;this.F=null;this.sky=null;this.firstOfRound=0;
  }
  /* ---- the occupancy grid (each tile blocks its own cells plus half a tile-width around it) ---- */
  raster(r,dv){const lo=-MOFF,hi=MOFF,x0=Math.max(lo,r.x0-2-this.ox),x1=Math.min(hi,r.x1+2-this.ox),y0=Math.max(lo,r.y0-2-this.oy),y1=Math.min(hi,r.y1+2-this.oy);
    for(let y=y0;y<y1;y++){let i=(y+MOFF)*MGN+x0+MOFF;for(let x=x0;x<x1;x++,i++)this.blk[i]+=dv;}}
  recenter(cx,cy){this.ox=cx;this.oy=cy;this.blk.fill(0);for(const t of this.tiles)this.raster(t,1);}
  clampWin(w){const m=6;return {x0:Math.max(w.x0,this.ox-MOFF+m),y0:Math.max(w.y0,this.oy-MOFF+m),x1:Math.min(w.x1,this.ox+MOFF-m),y1:Math.min(w.y1,this.oy+MOFF-m)};}
  setSky(){const A=this.all;this.sky=this.clampWin({x0:A.x0-10,y0:A.y0-10,x1:A.x1+10,y1:A.y1+10});}
  /* ---- tile shapes ---- */
  // a tile attached to a port: straight on, or bent left / right (its second half sits beside the first)
  mk(port,mv){const f=port.f,c1x=port.x+2*MDX[f],c1y=port.y+2*MDY[f],t=mv==='S'?f:mv==='L'?mLeft(f):mRight(f),c2x=c1x+2*MDX[t],c2y=c1y+2*MDY[t];
    return {dbl:false,x0:Math.min(c1x,c2x),y0:Math.min(c1y,c2y),x1:Math.max(c1x,c2x)+2,y1:Math.max(c1y,c2y)+2,c1x,c1y,c2x,c2y,f,t,mv,from:port};}
  // a double laid crosswise
  mkD(port){const f=port.f,vx=port.x+2*MDX[f],vy=port.y+2*MDY[f],hz=(f&1)===0;
    return {dbl:true,x0:hz?vx:vx-1,y0:hz?vy-1:vy,x1:hz?vx+2:vx+3,y1:hz?vy+3:vy+2,vx,vy,f,t:f,mv:'S',from:port};}
  legal(c,g){const A=this.tiles[c.from.tile],kin=A.nb;
    for(const O of this.tiles){const gx=Math.max(O.x0-c.x1,c.x0-O.x1),gy=Math.max(O.y0-c.y1,c.y0-O.y1);
      if(gx>=4||gy>=4)continue;if(gx<0&&gy<0)return false;
      if(O===A){if(!c.dbl){const hx=Math.max(O.x0-(c.c2x+2),c.c2x-O.x1),hy=Math.max(O.y0-(c.c2y+2),c.c2y-O.y1);if((hx<0&&hy<0)||(hx===0&&hy<0)||(hy===0&&hx<0))return false;}continue;}
      if(kin.has(O.id)){if((gx===0&&gy<-1)||(gy===0&&gx<-1))return false;continue;}
      if(Math.max(gx,gy)<(c.dbl?Math.min(g,1):g))return false;}
    return true;}
  commit(c,arm,pm,po){const id=this.tiles.length,A=this.tiles[c.from.tile];
    const t={id,dbl:c.dbl,x0:c.x0,y0:c.y0,x1:c.x1,y1:c.y1,nb:new Set([A.id]),round:this.round,ports:[],mv:c.mv,from:c.from,n0:pm,n1:po};
    if(c.dbl){const f=c.f,l=mLeft(f),r=mRight(f);
      t.ports.push({tile:id,half:2,x:c.vx,y:c.vy,f,num:pm,used:false,front:true},{tile:id,half:2,x:c.vx,y:c.vy,f:mOpp(f),num:pm,used:true,front:false},
        {tile:id,half:0,x:c.vx+MDX[l],y:c.vy+MDY[l],f:l,num:pm,used:false,front:false},{tile:id,half:1,x:c.vx+MDX[r],y:c.vy+MDY[r],f:r,num:pm,used:false,front:false});
      t.a=pm;t.b=pm;t.vert=(c.x1-c.x0)<(c.y1-c.y0);
    }else{for(let d=0;d<4;d++){if(d!==c.t)t.ports.push({tile:id,half:0,x:c.c1x,y:c.c1y,f:d,num:pm,used:d===mOpp(c.f),front:false});
        if(d!==mOpp(c.t))t.ports.push({tile:id,half:1,x:c.c2x,y:c.c2y,f:d,num:po,used:false,front:d===c.t});}
      t.vert=(c.c1x===c.c2x);const first=t.vert?c.c1y<c.c2y:c.c1x<c.c2x;t.a=first?pm:po;t.b=first?po:pm;}
    this.tiles.push(t);A.nb.add(id);c.from.used=true;this.raster(t,1);
    const sv={num:arm.num,tile:arm.tile,len:arm.len};arm.num=po;arm.tile=id;arm.len++;return {t,A,c,arm,sv};}
  undo(u){this.tiles.pop();this.raster(u.t,-1);u.A.nb.delete(u.t.id);u.c.from.used=false;Object.assign(u.arm,u.sv);}
  grow(r){for(const b of [this.bbox,this.all]){if(!b)continue;b.x0=Math.min(b.x0,r.x0);b.y0=Math.min(b.y0,r.y0);b.x1=Math.max(b.x1,r.x1);b.y1=Math.max(b.y1,r.y1);}}
  /* ---- where lines can grow from ---- */
  sib(q){const T=this.tiles[q.tile];return T.ports.filter(p=>T.dbl||p.half===q.half);}
  // Where each number of a start tile can grow from: its own half, plus (for the attached half) the
  // neighbour's half that shows the same number.
  joint(id){const T=this.tiles[id],back=T.from?this.sib(T.from):[];
    return T.dbl?[T.ports.concat(back),T.ports.concat(back)]:[T.ports.filter(p=>p.half===0).concat(back),T.ports.filter(p=>p.half===1)];}
  ports(arm){return arm.len===0?arm.jports.filter(p=>!p.used):this.tiles[arm.tile].ports.filter(p=>!p.used&&p.front);}
  inF(c){const F=this.F;return c.x0>=F.x0&&c.y0>=F.y0&&c.x1<=F.x1&&c.y1<=F.y1;}
  cands(list,inFrame){const out=[];for(const p of list)for(const mv of MMV){const c=this.mk(p,mv);if(inFrame&&!this.inF(c))continue;if(this.legal(c,this.P.g))out.push(c);}return out;}
  seedsOf(cs){const s=[];for(const c of cs)s.push(c.c2x,c.c2y,c.t);return s;}
  /* ---- looking ahead ---- */
  // How many squares a line could still reach from the given starts, walking tile by tile through
  // squares with air around them, without leaving the window.
  flood(s,w){w=this.clampWin(w);const wx0=w.x0,wy0=w.y0,wx1=w.x1,wy1=w.y1,ox=this.ox-MOFF,oy=this.oy-MOFF,sid=++this.sid,q=this.q,blk=this.blk,st=this.st4,sn=this.st;let qh=0,qt=0,nodes=0;
    for(let k=0;k<s.length;k+=3){const x=s[k],y=s[k+1],d=s[k+2];if(x<wx0||x+2>wx1||y<wy0||y+2>wy1)continue;const i=(y-oy)*MGN+x-ox,v=i*4+d;if(st[v]!==sid){st[v]=sid;q[qt++]=v;if(sn[i]!==sid){sn[i]=sid;nodes++;}}}
    while(qh<qt){const v=q[qh++],d=v&3,i=v>>>2,x=i%MGN+ox,y=(i/MGN|0)+oy,c1x=x+2*MDX[d],c1y=y+2*MDY[d];
      if(c1x<wx0||c1x+2>wx1||c1y<wy0||c1y+2>wy1)continue;
      const c1=i+2*(MDX[d]+MDY[d]*MGN);if(blk[c1]|blk[c1+1]|blk[c1+MGN]|blk[c1+MGN+1])continue;
      if(sn[c1]!==sid){sn[c1]=sid;nodes++;}
      for(let k=0;k<3;k++){const t=k===0?d:k===1?(d+3)&3:(d+1)&3,c2x=c1x+2*MDX[t],c2y=c1y+2*MDY[t];
        if(c2x<wx0||c2x+2>wx1||c2y<wy0||c2y+2>wy1)continue;
        const c2=c1+2*(MDX[t]+MDY[t]*MGN);if(blk[c2]|blk[c2+1]|blk[c2+MGN]|blk[c2+MGN+1])continue;
        const u=c2*4+t;if(st[u]!==sid){st[u]=sid;q[qt++]=u;if(sn[c2]!==sid){sn[c2]=sid;nodes++;}}}}
    return nodes;}
  roomIn(arm){const cs=this.cands(this.ports(arm),true);return cs.length?this.flood(this.seedsOf(cs),this.F):0;}
  // A way out to open table for a line starting with one of the given options, as a list of tiles.
  escape(cs){if(!cs.length)return null;const W=this.sky,wx0=W.x0,wy0=W.y0,wx1=W.x1,wy1=W.y1,ox=this.ox-MOFF,oy=this.oy-MOFF,sid=++this.sid,q=this.q,blk=this.blk,st=this.st4,par=this.par;let qh=0,qt=0,end=-1;
    for(let k=0;k<cs.length;k++){const c=cs[k];if(c.c2x<wx0||c.c2x+2>wx1||c.c2y<wy0||c.c2y+2>wy1)return [{x0:c.x0,y0:c.y0,x1:c.x1,y1:c.y1}];
      const i=(c.c2y-oy)*MGN+c.c2x-ox,v=i*4+c.t;if(st[v]!==sid){st[v]=sid;par[v]=-1-k;q[qt++]=v;}}
    while(qh<qt&&end<0){const v=q[qh++],d=v&3,i=v>>>2,x=i%MGN+ox,y=(i/MGN|0)+oy,c1x=x+2*MDX[d],c1y=y+2*MDY[d];
      if(c1x<wx0||c1x+2>wx1||c1y<wy0||c1y+2>wy1){end=v;break;}
      const c1=i+2*(MDX[d]+MDY[d]*MGN);if(blk[c1]|blk[c1+1]|blk[c1+MGN]|blk[c1+MGN+1])continue;
      for(let k=0;k<3;k++){const t=k===0?d:k===1?(d+3)&3:(d+1)&3,c2x=c1x+2*MDX[t],c2y=c1y+2*MDY[t];
        if(c2x<wx0||c2x+2>wx1||c2y<wy0||c2y+2>wy1){end=v;break;}
        const c2=c1+2*(MDX[t]+MDY[t]*MGN);if(blk[c2]|blk[c2+1]|blk[c2+MGN]|blk[c2+MGN+1])continue;
        const u=c2*4+t;if(st[u]!==sid){st[u]=sid;par[u]=v;q[qt++]=u;}}}
    if(end<0)return null;const path=[];let v=end;
    while(par[v]>=0){const t=v&3,i=v>>>2,x=i%MGN+ox,y=(i/MGN|0)+oy,c1x=x-2*MDX[t],c1y=y-2*MDY[t];path.push({x0:Math.min(x,c1x),y0:Math.min(y,c1y),x1:Math.max(x,c1x)+2,y1:Math.max(y,c1y)+2});v=par[v];}
    const c=cs[-1-par[v]];path.push({x0:c.x0,y0:c.y0,x1:c.x1,y1:c.y1});return path;}
  // Can both lines get out to open table without needing each other's way out?
  twoWaysOut(ca,cb){const g=this.P.g,far=(c,p)=>p.every(r=>Math.max(r.x0-c.x1,c.x0-r.x1,r.y0-c.y1,c.y0-r.y1)>=g);
    for(let o=0;o<2;o++){const A=o?cb:ca,B=o?ca:cb,pa=this.escape(A);if(!pa)continue;for(const r of pa)this.raster(r,1);const pb=this.escape(B.filter(c=>far(c,pa)));for(const r of pa)this.raster(r,-1);if(pb)return true;}
    return false;}
  // Could the next round start from this tile? Both of its numbers need a way out that doesn't cross
  // the other's, and there should be a screenful of open table around it. Also picks that screen.
  bestFrame(id,K){const T=this.tiles[id],jt=this.joint(id),e0=this.cands(jt[0].filter(p=>!p.used)),e1=this.cands(jt[1].filter(p=>!p.used));
    const valid=e0.length>0&&e1.length>0&&this.twoWaysOut(e0,e1),s0=this.seedsOf(e0),s1=this.seedsOf(e1);
    const Wf=this.Wf,Hf=this.Hf,cx=(T.x0+T.x1)/2,cy=(T.y0+T.y1)/2;let best=-1,bs=-1e9,bx=Math.round(cx-Wf/2),by=Math.round(cy-Hf/2);
    if(e0.length&&e1.length)for(let i=0;i<K;i++)for(let j=0;j<K;j++){const x0=Math.round(T.x1+1-Wf+(T.x0-1-(T.x1+1-Wf))*i/(K-1)),y0=Math.round(T.y1+1-Hf+(T.y0-1-(T.y1+1-Hf))*j/(K-1)),w={x0,y0,x1:x0+Wf,y1:y0+Hf};
      const a=Math.min(this.flood(s0,w),this.flood(s1,w)),sc=Math.min(a,this.P.cap*this.P.AL)-0.12*(Math.abs(x0+Wf/2-cx)+Math.abs(y0+Hf/2-cy));
      if(sc>bs){bs=sc;best=a;bx=x0;by=y0;}}
    return {valid,area:Math.max(best,0),x0:bx,y0:by,x1:bx+Wf,y1:by+Hf};}
  endGood(id){this.setSky();const f=this.bestFrame(id,3);return f.valid&&f.area>=0.8*this.P.AL;}
  /* ---- placing a tile ---- */
  evalCands(cands,arm,other,pm,po,nRem,closing,style){
    const P=this.P,need=P.needK*nRem,thr=(closing?1:P.thrEarly)*P.AL,Fa=this.Wf*this.Hf/4;let bestTier=9,pool=[];
    const oLost=!this.escape(this.cands(this.ports(other))); // an end that is already boxed in can't be saved by this move
    for(const c of cands){const u=this.commit(c,arm,pm,po),frameOK=this.inF(c);let safe=true,roomOK=true,room=1;
      if(nRem>0){const ca=this.cands(this.ports(arm));safe=oLost?!!this.escape(ca):this.twoWaysOut(ca,this.cands(this.ports(other)));
        const ra=this.roomIn(arm),ro=oLost?1e9:this.roomIn(other);roomOK=ra>=need&&ro>=need;room=Math.min(ra,ro,Fa)/Fa;}
      const lo=this.bestFrame(arm.tile,3),lt=other.len>0?this.bestFrame(other.tile,3):{valid:true,area:P.AL};
      const okO=lo.valid&&lo.area>=thr,okT=other.len>0&&lt.valid&&lt.area>=thr;
      const tier=!safe?5:!frameOK?4:!roomOK?3:okO&&(okT||other.len===0)?0:(okO||okT)?1:2;
      const A1=this.tiles[arm.tile],B1=this.tiles[other.tile],sep=0.4+Math.min(24,Math.max(Math.abs(A1.x0-B1.x0),Math.abs(A1.y0-B1.y0)))/24; // keep the two ends apart
      this.undo(u);
      if(tier<bestTier){bestTier=tier;pool=[];}
      if(tier===bestTier)pool.push({c,w:style(c.mv)*(c.inl?0.12:1)*(0.3+Math.min(lo.area,lt.area,P.AL)/P.AL)*(0.2+room)*sep});}
    return {bestTier,pool};}
  // Put the tile [pm|po] (pm matches the arm's open number) on this arm. Always succeeds.
  place(arm,other,pm,po,nRem,closing,style){
    const P=this.P;let cands=[];
    for(const g of [P.g,1,0]){for(const p of this.ports(arm)){
        if(pm===po){const c=this.mkD(p);if(this.legal(c,g))cands.push(c);} // a double sits crosswise when it can, in line when that works better
        for(const mv of MMV){const c=this.mk(p,mv);if(pm===po)c.inl=true;if(this.legal(c,g))cands.push(c);}}
      if(cands.length)break;}
    if(!cands.length)return this.force(arm,pm,po);
    this.setSky();
    let ev=this.evalCands(cands,arm,other,pm,po,nRem,closing,style);
    if(ev.bestTier>=3&&ev.bestTier<=4){ // the round is running out of screen: slide the screen over it if it still fits
      const b=this.bbox,Wf=this.Wf,Hf=this.Hf,F0=this.F;let best=ev,bF=F0;
      if(b.x1-b.x0<=Wf&&b.y1-b.y0<=Hf)for(let i=0;i<3;i++)for(let j=0;j<3;j++){const x0=Math.round(b.x1-Wf+(b.x0-(b.x1-Wf))*i/2),y0=Math.round(b.y1-Hf+(b.y0-(b.y1-Hf))*j/2);
        this.F={x0,y0,x1:x0+Wf,y1:y0+Hf};const e=this.evalCands(cands,arm,other,pm,po,nRem,closing,style);if(e.bestTier<best.bestTier){best=e;bF=this.F;}}
      this.F=bF;ev=best;}
    const pool=ev.pool;let tot=0;for(const p of pool)tot+=p.w;let r=Math.random()*tot,ch=pool[pool.length-1];for(const p of pool){r-=p.w;if(r<=0){ch=p;break;}}
    this.commit(ch.c,arm,pm,po);this.grow(ch.c);return {tier:ev.bestTier,mv:ch.c.mv};}
  /* ---- tiles set down on their own ---- */
  spawn(a,b,x,y){const id=this.tiles.length;let t;
    if(a===b)t={id,dbl:true,x0:x-1,y0:y,x1:x+3,y1:y+2,nb:new Set(),round:this.round,a,b,n0:a,n1:b,vert:false,mv:'S',from:null,ports:[
      {tile:id,half:2,x,y,f:1,num:a,used:false,front:true},{tile:id,half:2,x,y,f:3,num:a,used:false,front:false},
      {tile:id,half:0,x:x+1,y,f:0,num:a,used:false,front:false},{tile:id,half:1,x:x-1,y,f:2,num:a,used:false,front:false}]};
    else{t={id,dbl:false,x0:x,y0:y,x1:x+4,y1:y+2,nb:new Set(),round:this.round,a,b,n0:a,n1:b,vert:false,mv:'S',from:null,ports:[]};
      for(const d of [1,2,3])t.ports.push({tile:id,half:0,x,y,f:d,num:a,used:false,front:false});
      for(const d of [0,1,3])t.ports.push({tile:id,half:1,x:x+2,y,f:d,num:b,used:false,front:false});}
    this.tiles.push(t);this.raster(t,1);return id;}
  // nearest free spot around a tile, walking outwards in rings; ok(id) may veto a spot
  spawnNear(T,a,b,gap,ok){const cx=T.x0,cy=T.y0;
    for(let r=gap+2;r<=120;r+=2)for(let k=0;k<8*r;k+=2){
      const side=Math.floor(k/(2*r)),o=k%(2*r)-r,x=cx+(side===0?o:side===1?r:side===2?-o:-r),y=cy+(side===0?-r:side===1?o:side===2?r:-o);
      let free=true;for(const O of this.tiles){if(Math.max(O.x0-(x+4),x-1-O.x1,O.y0-(y+2),y-O.y1)<gap){free=false;break;}}
      if(!free)continue;const id=this.spawn(a,b,x,y);if(!ok||ok(id)){this.grow(this.tiles[id]);return id;}
      const t=this.tiles.pop();this.raster(t,-1);}
    const id=this.spawn(a,b,cx+244,cy);this.grow(this.tiles[id]);return id;}
  // Neither end of a finished round has room: the next round starts from a copy of the tile on a fresh patch nearby.
  hop(fromId){const T=this.tiles[fromId],r0=this.round;this.round=r0+1;
    const id=this.spawnNear(T,T.n0,T.n1,6,i=>{this.setSky();const f=this.bestFrame(i,3);return f.valid&&f.area>=this.P.AL;});
    this.round=r0;this.links.push({from:fromId,to:id});return id;}
  // No legal spot next to the line at all (should be very rare): set the tile down right beside it and carry on from there.
  force(arm,pm,po){const id=this.spawnNear(this.tiles[arm.tile],pm,po,3,i=>this.cands(this.tiles[i].ports.filter(p=>pm===po||p.half===1)).length>0),t=this.tiles[id];
    this.links.push({from:arm.tile,to:id});arm.tile=id;arm.len=0;arm.num=po;arm.jports=pm===po?t.ports:t.ports.filter(p=>p.half===1);return {tier:6,mv:'S'};}
  /* ---- rounds ---- */
  open(a,b){this.round=1;const id=this.spawn(a,b,0,0),t=this.tiles[id];this.round=0;this.all={x0:t.x0,y0:t.y0,x1:t.x1,y1:t.y1};return id;}
  startRound(J){this.round++;this.firstOfRound=this.tiles.length;const T=this.tiles[J];this.bbox={x0:T.x0,y0:T.y0,x1:T.x1,y1:T.y1};
    if(Math.abs(T.x0-this.ox)>140||Math.abs(T.y0-this.oy)>140)this.recenter(T.x0,T.y0);
    this.setSky();const f=this.bestFrame(J,5);this.F={x0:f.x0,y0:f.y0,x1:f.x1,y1:f.y1};
    const jt=this.joint(J);
    return T.dbl?[{num:T.a,tile:J,len:0,jports:jt[0]},{num:T.a,tile:J,len:0,jports:jt[1]}]:[{num:T.n0,tile:J,len:0,jports:jt[0]},{num:T.n1,tile:J,len:0,jports:jt[1]}];}
  // The round is being replayed (a tied lock): take its tiles off the table again.
  resetRound(){while(this.tiles.length>this.firstOfRound){const t=this.tiles.pop();this.raster(t,-1);if(t.from){this.tiles[t.from.tile].nb.delete(t.id);t.from.used=false;}}
    this.links=this.links.filter(l=>l.from<this.tiles.length&&l.to<this.tiles.length);this.round--;
    this.all=null;for(const t of this.tiles){if(!this.all)this.all={x0:t.x0,y0:t.y0,x1:t.x1,y1:t.y1};else{const A=this.all;A.x0=Math.min(A.x0,t.x0);A.y0=Math.min(A.y0,t.y0);A.x1=Math.max(A.x1,t.x1);A.y1=Math.max(A.y1,t.y1);}}}
}
// Each end gets a "mood" for the round, so the shapes vary: long runs, staircases, curls or a wander.
function maraStyle(){const kind=['lanes','stairs','curl','wander'][Math.floor(Math.random()*4)],hand=Math.random()<.5?'L':'R';let last=null,run=0;
  const f=mv=>{let w;if(kind==='lanes')w=mv==='S'?5:1;else if(kind==='stairs')w=mv==='S'?1:(last&&mv!==last?5:last?0.6:3);else if(kind==='curl')w=mv==='S'?3:mv===hand?3:.5;else w=mv==='S'?2:1.5;
    if(mv==='S'&&run>=3)w*=.3;return w;};
  f.note=mv=>{if(mv==='S')run++;else{run=0;last=mv;}};return f;}
if(typeof module!=='undefined')module.exports={MaraLayout,maraStyle};

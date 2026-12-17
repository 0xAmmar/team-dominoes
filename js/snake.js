/* ================= table layout for an ordinary round =================
   The table is a grid of half-tile units: columns 0..Wn-1 along its long side, lanes across it
   (lane j is the row y=2j; the rows in between take the corner tiles and the ends of doubles).
   The opening tile lies in lane 0. The right end grows towards the high columns and turns 90° into
   lane 1, 2, ... at the edge of the table; the left end grows the other way and turns into lane -1, -2, ...
   Where a tile goes depends only on the tiles between it and the opening tile, and the frame (tile
   size, number of columns) is fixed for the whole round, so a tile that is down never moves or turns. */
const SNAKE_UMAX=38, SNAKE_UMIN=14, SNAKE_ARM=16;
function snakeLayout(line,anchor,F){
  const n=line.length,items=[],Wn=F.Wn,isD=t=>t[0]===t[1];
  let A=Number.isInteger(anchor)?anchor:Math.floor(n/2); A=Math.min(Math.max(A,0),n-1);
  // a double lies across the line, except in an outer lane where it would stick out of the table
  const cross=(t,j)=>isD(t)&&Math.abs(j)<=F.Kx;
  const a0=line[A],x0=cross(a0,0),w0=x0?1:2,c0=Math.min(Math.max(F.c0,1),Wn-1-w0);
  items.push(x0?{x:c0,y:-.5,w:1,h:2,a:a0[0],b:a0[1],v:true,k:A}:{x:c0,y:0,w:2,h:1,a:a0[0],b:a0[1],v:false,k:A});
  const walk=side=>{
    const R=side==='R',vy=R?1:-1; let dir=R?1:-1,j=0,x=R?c0+w0:c0-1,turned=false;
    const xd=new Set(x0?['0:'+c0]:[]);   // crosswise doubles so far (lane:column), the opening tile included
    for(let k=R?A+1:A-1;R?k<n:k>=0;k+=R?1:-1){
      // A double lies across the line only where a whole tile still fits after it. Right before a corner it lies
      // in line (or is the corner tile itself), and right after one too: a crosswise tile next to the corner looks crooked.
      // It also lies in line where its end would touch the end of another crosswise double in the lane beside it
      // (that would read as a join): beside one of this end's own, or anywhere beside the other end's stretch of lane 0.
      const t=line[k],by=2*j,room=dir>0?Wn-2-x:x-1,back=R?t[0]:t[1],fwd=R?t[1]:t[0];
      const cr=cross(t,j)&&!turned&&room>=2&&!xd.has((j-vy)+':'+x)&&!(j===vy&&(R?x<c0:x>=c0+w0)),w=cr?1:2;
      const fits=dir>0?x+w-1<=Wn-2:x-w+1>=1;        // the outer column is kept for the corner tile
      if(!fits){                                      // 90° corner: this tile stands upright and leads into the next lane
        const cx=Math.min(Math.max(x,0),Wn-1);
        items.push({x:cx,y:vy>0?by:by-1,w:1,h:2,a:vy>0?back:fwd,b:vy>0?fwd:back,v:true,k});
        j+=vy; dir=-dir; x=cx; turned=true; continue; // the next tile hangs off the corner, in the new lane
      }
      if(cr){ items.push({x,y:by-.5,w:1,h:2,a:t[0],b:t[1],v:true,k}); xd.add(j+':'+x); x+=dir; }
      else { items.push({x:dir>0?x:x-1,y:by,w:2,h:1,a:dir>0?back:fwd,b:dir>0?fwd:back,v:false,k}); x+=2*dir; }
      turned=false;
    }
    items.push({chip:side,x:Math.min(Math.max(x,0),Wn-1),y:2*j,w:1,h:1});
  };
  walk('R'); walk('L');
  let minY=1e9,maxY=-1e9; for(const it of items){ minY=Math.min(minY,it.y); maxY=Math.max(maxY,it.y+it.h); }
  return {items,minY,maxY};
}
// How many tiles one end can take before the chain needs more room than the table shows (opening tile in the middle).
function snakeCap(F,dbl){
  const lo=.5-F.A/2-1e-6,hi=.5+F.A/2+1e-6,a0=dbl?[6,6]:[0,1],t=[0,1];
  const ok=(side,m)=>{ const line=[a0]; for(let i=0;i<m;i++) side==='R'?line.push(t):line.unshift(t);
    const l=snakeLayout(line,side==='R'?0:m,F); return l.minY>=lo&&l.maxY<=hi; };
  let cap=99;
  for(const side of ['R','L']){ let a=-1,b=25; while(b-a>1){ const m=(a+b)>>1; if(ok(side,m)) a=m; else b=m; } cap=Math.min(cap,a); }
  return cap;
}
/* The frame for a round on a W x H table: the largest tiles for which either end can take SNAKE_ARM
   tiles without the chain having to move (longer ends are rare; then the chain glides as one piece). */
const snakeFrames={};
function snakeFrame(W,H,dbl,arm){
  const M=arm||SNAKE_ARM,key=W+'x'+H+':'+M; let fr=snakeFrames[key];
  if(!fr){
    const vertical=H>=W,along=vertical?H:W,across=vertical?W:H; let best=null;
    for(let u=SNAKE_UMAX;u>=SNAKE_UMIN;u--){
      const Wn=Math.max(4,Math.floor(along/u)),A=across/u,Kx=Math.floor((A-2)/4+1e-9);
      const pair=[false,true].map(d=>{ const w0=d&&Kx>=0?1:2,mid=Math.floor((Wn-w0)/2); let f=null;   // one frame for a plain opening tile, one for a double
        for(const c0 of [mid,mid+1,mid-1]){ if(c0<1||c0+w0>Wn-1) continue;
          const F={u,Wn,A,Kx,c0,vertical,W,H}; F.cap=snakeCap(F,d); if(!f||F.cap>f.cap) f=F; }
        return f||{u,Wn,A,Kx,c0:Math.max(1,Math.min(mid,Wn-1-w0)),vertical,W,H,cap:-1}; });
      const cap=Math.min(pair[0].cap,pair[1].cap);
      if(!best||cap>best.cap) best={cap,pair};
      if(cap>=M) break;
    }
    fr=snakeFrames[key]=best.pair;
  }
  return fr[dbl?1:0];
}
/* Where the table is looked at from: c is the lane coordinate in the middle of the view, s the zoom.
   The view stays put while the chain fits; otherwise it shifts by the least that shows everything,
   and only a chain too long for the table at this tile size makes it zoom out. */
function snakeView(F,lay,prev){
  const ext=lay.maxY-lay.minY,s=Math.min(1,F.A/ext),Av=F.A/s,lo=lay.maxY-Av/2,hi=lay.minY+Av/2;
  let c=prev?prev.c:.5;
  if(lo>hi-1e-9) c=(lay.minY+lay.maxY)/2; else c=Math.min(Math.max(c,lo),hi);
  return {c,s};
}
if(typeof module!=='undefined') module.exports={snakeLayout,snakeCap,snakeFrame,snakeView};

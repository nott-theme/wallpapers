// Vindr: the night wind over the sea. Evenly spaced streamlines (Jobard and Lefer, 1997)
// of a gentle flow that curls around two slow vortices. Each line is a filled ribbon that
// swells and tapers like an engraved stroke. One short thread is rose.
import {N,D,ink,random,round} from './base.mjs'
export const seed=470113

const rng=random(seed), table=Float64Array.from({length:65536},()=>rng()*2-1)
const fade=t=>t*t*t*(t*(t*6-15)+10)
function noise(x,y){
  const i=Math.floor(x), j=Math.floor(y), u=fade(x-i), v=fade(y-j)
  const at=(a,b)=>table[(a&255)+((b&255)<<8)]
  const a=at(i,j)+(at(i+1,j)-at(i,j))*u, b=at(i,j+1)+(at(i+1,j+1)-at(i,j+1))*u
  return a+(b-a)*v
}

// The flow in desktop coordinates (3840 x 2400). A steady breeze rising to the right,
// meanders on two scales, and two vortices: one turning left, one turning right.
// The phone keeps the first vortex and moves the second into its lower half.
const DESKTOP=[[1720,880,560,2.3],[3050,1760,640,-2.1]], PHONE=[[1720,880,560,2.3],[1380,2480,600,-2.1]]
function flow(X,Y,VORTICES){
  let a=-.27+.95*noise(X/1500+3.1,Y/1500-1.7)+.32*noise(X/640-5.3,Y/640+2.2)
  let vx=Math.cos(a), vy=Math.sin(a)
  for(const [cx,cy,R,s] of VORTICES){
    const dx=X-cx, dy=Y-cy, d=Math.hypot(dx,dy)+1e-6, f=s*Math.exp(-((d/R)**2))
    // Tangential, with a slight pull inward so the lines spiral.
    vx+=f*(-dy/d)-Math.abs(f)*.18*dx/d
    vy+=f*(dx/d)-Math.abs(f)*.18*dy/d
  }
  const m=Math.hypot(vx,vy)
  return m<1e-4?null:[vx/m,vy/m]
}
// Engraving weight: a slow field that thickens and brightens some currents.
const weight=(X,Y)=>.5+.5*noise(X/900+11.3,Y/900-4.1)

export function design(w,h,phone){
  const k=w/3840, zoom=phone?.78:1, left=phone?820:0, top=phone?-180:0
  const toWorld=(x,y)=>[left+x/zoom,top+y/zoom]
  const vortices=phone?PHONE:DESKTOP
  const field=(x,y)=>flow(...toWorld(x,y),vortices)
  const sep=(phone?25:29), test=sep*.52, step=2.6, margin=60
  const cell=sep, cols=Math.ceil((w+2*margin)/cell)+1, rows=Math.ceil((h+2*margin)/cell)+1
  const grid=Array.from({length:cols*rows},()=>[])
  const key=(x,y)=>{
    const i=Math.floor((x+margin)/cell), j=Math.floor((y+margin)/cell)
    return i<0||j<0||i>=cols||j>=rows?-1:i+j*cols
  }
  const inside=(x,y)=>x>-margin&&y>-margin&&x<w+margin&&y<h+margin
  function near(x,y,limit,line,index){
    const i=Math.floor((x+margin)/cell), j=Math.floor((y+margin)/cell)
    for(let b=j-1;b<=j+1;b++)for(let a=i-1;a<=i+1;a++){
      if(a<0||b<0||a>=cols||b>=rows)continue
      for(const p of grid[a+b*cols]){
        if(p[2]===line&&Math.abs(p[3]-index)<40)continue
        if((p[0]-x)**2+(p[1]-y)**2<limit*limit)return true
      }
    }
    return false
  }
  // Integrate one direction with the midpoint method.
  function grow(x,y,dir,line){
    const out=[]
    for(let n=0;n<4000;n++){
      const f=field(x,y); if(!f)break
      const mx=x+dir*f[0]*step/2, my=y+dir*f[1]*step/2
      const g=field(mx,my); if(!g)break
      const nx=x+dir*g[0]*step, ny=y+dir*g[1]*step
      if(!inside(nx,ny)||near(nx,ny,test,line,dir*(n+1)))break
      out.push([nx,ny]); x=nx; y=ny
    }
    return out
  }
  const lines=[]
  function add(x,y){
    if(!inside(x,y)||near(x,y,sep*.98,-1,0))return null
    const id=lines.length
    const back=grow(x,y,-1,id).reverse(), fwd=grow(x,y,1,id)
    const pts=[...back,[x,y],...fwd]
    if(pts.length*step<sep*5)return null
    pts.forEach((p,i)=>{const c=key(p[0],p[1]); if(c>=0)grid[c].push([p[0],p[1],id,i-back.length])})
    lines.push(pts)
    return pts
  }
  // Seed from a regular lattice, then from both sides of every line, until the plane is full.
  const queue=[]
  const r=random(seed+7)
  for(let y=sep*1.5;y<h;y+=sep*7)for(let x=sep*1.5;x<w;x+=sep*7){
    const p=add(x+(r()-.5)*sep,y+(r()-.5)*sep); if(p)queue.push(p)
  }
  while(queue.length){
    const pts=queue.shift()
    for(let i=0;i<pts.length;i+=4){
      const a=pts[Math.max(0,i-1)], b=pts[Math.min(pts.length-1,i+1)]
      let tx=b[0]-a[0], ty=b[1]-a[1]; const m=Math.hypot(tx,ty)||1; tx/=m; ty/=m
      for(const s of [-1,1]){
        const p=add(pts[i][0]-ty*sep*s,pts[i][1]+tx*sep*s); if(p)queue.push(p)
      }
    }
  }

  // A ribbon: the centreline offset both ways by a width that swells and tapers.
  function ribbon(pts,wmax,taper){
    const len=[0]; for(let i=1;i<pts.length;i++)len.push(len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
    const L=len[len.length-1], left=[], right=[]
    for(let i=0;i<pts.length;i+=2){
      const a=pts[Math.max(0,i-2)], b=pts[Math.min(pts.length-1,i+2)]
      let tx=b[0]-a[0], ty=b[1]-a[1]; const m=Math.hypot(tx,ty)||1; tx/=m; ty/=m
      const s=len[i], t=Math.min(1,s/taper)*Math.min(1,(L-s)/taper)
      const [X,Y]=toWorld(...pts[i])
      const half=wmax*(.55+.45*weight(X,Y))*Math.pow(t,.65)/2
      left.push(round(pts[i][0]-ty*half)+' '+round(pts[i][1]+tx*half))
      right.push(round(pts[i][0]+ty*half)+' '+round(pts[i][1]-tx*half))
    }
    return 'M'+left.join('L')+'L'+right.reverse().join('L')+'Z'
  }
  const wide=2.5*k*(phone?1.9:1), taper=170*k*(phone?2.2:1)
  // Group the lines into three brightness steps by the engraving weight at their middle.
  const groups=[[],[],[]]
  for(const pts of lines){
    const [X,Y]=toWorld(...pts[pts.length>>1])
    const g=weight(X,Y)
    groups[g<.42?0:g<.62?1:2].push(ribbon(pts,wide,taper))
  }
  // The rose thread: a short curl of the line that circles nearest the eye of the first vortex,
  // the calm centre of the wind.
  const [ex,ey]=vortices[0], gx=(ex+165-left)*zoom, gy=(ey-top)*zoom
  let best=null, bestD=Infinity
  for(const pts of lines)for(let i=0;i<pts.length;i++){
    const d=(pts[i][0]-gx)**2+(pts[i][1]-gy)**2; if(d<bestD){bestD=d;best=[pts,i]}
  }
  const [bp,bi]=best, span=Math.round((phone?120:150)/step)
  const thread=ribbon(bp.slice(Math.max(0,bi-span),bi+span),wide*1.05,taper*.9)

  return variant=>{
    const day=variant==='dagr'
    const pen=day?D.blue:ink(variant).line
    const alpha=day?[.2,.3,.42]:[.55,.8,1]
    let art=groups.map((g,i)=>`<path d="${g.join('')}" fill="${pen}" fill-opacity="${alpha[i]}" stroke="none"/>`).join('')
    art+=`<path d="${thread}" fill="${N.core}" stroke="none"/>`
    return art
  }
}

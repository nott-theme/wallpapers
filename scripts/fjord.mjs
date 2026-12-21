import {N,D,ink,random,point,stroke,path} from './base.mjs'
export const seed=821507
const rng=random(seed),table=Float64Array.from({length:65536},()=>rng()*2-1)
const smooth=t=>t*t*(3-2*t)
const lerp=(a,b,t)=>a+(b-a)*t
function noise(x,y){
  let i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j)
  const at=(a,b)=>table[(a&255)+((b&255)<<8)]
  return lerp(lerp(at(i,j),at(i+1,j),u),lerp(at(i,j+1),at(i+1,j+1),u),v)
}
// A submerged glacial trough with tapering tributaries. Distances are
// measured to the centreline and corrected by the local half-width.
const troughs=[
 [[-600,2210,560],[420,1640,395],[1080,1220,293],[1680,1240,202],[2170,1360,187],[2660,970,138],[3090,610,140],[4210,270,240]],
 [[1050,1300,225],[790,740,151],[240,530,93],[-300,620,85]],
 [[1380,1260,158],[1510,1810,105],[1290,2320,60],[1350,2630,8]],
 [[2180,1360,175],[2770,1640,148],[3100,2060,130],[3000,3040,226]],
 [[2680,960,126],[2520,370,76],[1930,-270,28]],
 [[3010,605,104],[3620,960,63],[3850,1280,10]],
 [[2900,1930,98],[2320,2210,42],[2150,2650,12]],
 [[850,830,110],[1120,430,77],[880,-410,42]],
 [[1690,1250,95],[1480,1000,45],[1530,690,5]]
]
const segments=troughs.flatMap(line=>line.slice(1).map(([x,y,r],i)=>{
  let [a,b,c]=line[i],dx=x-a,dy=y-b
  return {a,b,c,dx,dy,dr:r-c,k:1/(dx*dx+dy*dy)}
}))
function height(X,Y){
  const n=(s,t)=>noise((X+.47*Y)/s+t,(Y-.47*X)/s-t)
  const u=X+151*n(470,32)+66*n(218,12)+14*n(95,54)
  const v=Y+140*n(416,44)+55*n(191,48)+12*n(86,96)
  let d=1e5
  for(const s of segments){
    const x=u-s.a,y=v-s.b,t=Math.max(0,Math.min(1,(x*s.dx+y*s.dy)*s.k))
    const dx=x-t*s.dx,dy=y-t*s.dy
    const q=Math.sqrt(dx*dx+dy*dy)-.81*(s.c+t*s.dr)
    d=Math.min(d,q)-Math.max(0,1-Math.abs(q-d)/74)**2*18.5
  }
  const crag=(x,y,w,h)=>Math.exp(-(((u-x)/w)**2+((v-y)/h)**2))
  const relief=208*crag(1900,770,235,201)+248*crag(600,1520,224,132)+125*crag(2200,1330,125,110)
    +210*crag(860,1440,97,77)+135*crag(2900,791,96,59)+128*crag(1220,1250,86,44)
  return 322*Math.tanh(d/363)+relief+64*noise(u/376,v/332)+26*noise((u+v)/240,(v-u)/310)+7*n(104,32)+2*n(51,19)
}
// Intersections are keyed by grid edge, shared between neighbouring cells.
function trace(z,cols,step,level,minSize=0){
  const adj=new Map(), pts=new Map()
  function link(i,j){
    if(!adj.has(i))adj.set(i,[])
    if(!adj.has(j))adj.set(j,[])
    adj.get(i).push(j);adj.get(j).push(i)
  }
  for(let i=0;i<z.length-cols;i++){
    if(i%cols===cols-1)continue
    let a=z[i]-level,b=z[i+1]-level,c=z[i+1+cols]-level,d=z[i+cols]-level
    const code=(a>0)*8+(b>0)*4+(c>0)*2+(d>0)
    if(code===0||code===15)continue
    let x=i%cols,y=Math.floor(i/cols),ids=[]
    function hit(id,u,v){pts.set(id,[(x+u)*step-32,(y+v)*step-32]);ids.push(id)}
    if((a>0)!==(b>0))hit(2*i,a/(a-b),0)
    if((b>0)!==(c>0))hit(2*i+3,1,b/(b-c))
    if((c>0)!==(d>0))hit(2*(i+cols),d/(d-c),1)
    if((d>0)!==(a>0))hit(2*i+1,0,a/(a-d))
    if(ids.length===4 && a*c<b*d)ids.unshift(ids.pop())
    link(ids[0],ids[1])
    if(ids.length===4)link(ids[2],ids[3])
  }
  let lines=''
  function walk(id){
    let route=[],start=id
    while(adj.has(id)){
      route.push(pts.get(id))
      let n=adj.get(id)
      adj.delete(id)
      id=n.find(k=>adj.has(k))??(n.includes(start)?start:-1)
    }
    const closed=id===start
    if(route.length<(closed?10:3))return
    if(closed&&minSize){
      let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity
      for(const [x,y] of route){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
      if(Math.max(x1-x0,y1-y0)<minSize)return
    }
    // Quadratic B-spline, equivalent to repeated Chaikin subdivision.
    const mid=([a,b],[x,y])=>point((a+x)/2,(b+y)/2)
    if(closed)route.push(route[0])
    lines+='M'+mid(route[0],route[1])+'Q'
    for(let i=1;i<route.length-1;i++)lines+=point(...route[i])+' '+mid(route[i],route[i+1])+' '
    if(closed)lines+=point(...route[0])+' '+mid(route[0],route[1])+'Z'
  }
  for(const [id,n] of adj)if(n.length===1)walk(id)
  for(const id of adj.keys()) walk(id)
  return lines
}
// The chart. Land carries contours every 24 units, with every fifth an index contour.
// The coast is the strongest line. Water carries waterlines: thin lines that follow the
// coast at widening intervals, as on engraved sea charts, and fade into open water.
const INTERVAL=30, LAND=16
const WATER=[-8,-18,-31]
export function design(w,h,phone){
  const zoom=phone?.81:1, left=phone?1110:0,top=phone?-754:0
  const step=4,cols=Math.ceil((w+64)/step)+1,rows=Math.ceil((h+64)/step)+1
  const k=w/3840
  let peak=-Infinity, summit
  const z=Float64Array.from({length:cols*rows},(_,i)=>{
    let x=(i%cols)*step-32,y=Math.floor(i/cols)*step-32,X=left+x/zoom,Y=top+y/zoom
    let value=height(X,Y)
    if(Math.hypot(X-1900,Y-770)<290&&value>peak){peak=value;summit=[x,y]}
    return value
  })
  const min=70*Math.max(k,.5)
  const contour=[],index=[]
  for(let i=1;i<=LAND;i++)(i%5===0?index:contour).push(trace(z,cols,step,i*INTERVAL,min))
  const coast=trace(z,cols,step,0,min*.6)
  const water=WATER.map(l=>trace(z,cols,step,l,min))
  return variant=>{
    const day=variant==='dagr', K=ink(variant)
    const s=phone?.86:1
    const pen=day?D.comment:K.line
    const sea=day?D.blue:K.line
    let art=''
    // Waterlines fade with distance from the coast.
    water.forEach((d,j)=>{art+=path(d,stroke(sea,1.6*s,(day?[.42,.3,.2]:[.9,.62,.4])[j]))})
    art+=path(contour.join(''),stroke(pen,1.8*s,day?.3:.72))
    art+=path(index.join(''),stroke(pen,2.7*s,day?.5:1))
    art+=path(coast,stroke(day?D.comment:K.muted,3.2*s,day?.8:.8))
    // The summit carries a survey mark: a small rose triangle, the only rose.
    const [x,y]=summit, r=(phone?10:13)
    art+=`<path d="M${point(x,y-r)}L${point(x+r*.866,y+r*.5)}L${point(x-r*.866,y+r*.5)}Z" fill="${N.core}" stroke="none"/>`
    return art
  }
}

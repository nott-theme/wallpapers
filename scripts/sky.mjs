import {N,D,ink,random,point,path,circle,stroke,round} from './base.mjs'
import assert from 'node:assert/strict'
export const seed=642317
const rad=Math.PI/180
const sin=a=>Math.sin(rad*a),cos=a=>Math.cos(rad*a)
const segment=(a,b)=>'M'+point(...a)+'L'+point(...b)
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])

// Each entry is [stars, chains of indices, principal star]. A branch shares
// its junction with the parent chain. No stacked dots at the junctions.
const figures={
  // Muzzle, chin, jaw, throat, brow, ear, crest and falling mane.
  horse:[[[-1,.22],[-.82,.52],[-.16,.11],[-.31,.91],[-.36,-.49],
          [-.27,-.92],[.32,-.4],[.88,.81]],['32104567'],4],
  caret:[[[-1,.61],[-.56,.04],[-.05,-.65],[.54,.01],[1,.59]],['01234'],2],
  mug:[[[-.92,-.62],[.43,-.57],[.28,.6],[-.71,.66],[.92,-.43],[.95,.05],[.38,.29]],
       ['016230','1456'],0],
  cart:[[[-1,-.63],[-.68,-.54],[-.57,-.26],[-.4,.31],[.68,.29],[.96,-.3],[-.34,.66],[.62,.61]],
        ['0123452','36','47'],5],
  key:[[[-1,.03],[-.62,-.4],[-.22,-.02],[-.56,.4],[.59,.01],[.99,-.01],[.95,.36],[.58,.27]],
       ['01230','2456','47'],2]
}
const desktop={
  horse:[1800,1270,262,-5], caret:[3290,310,215,7], mug:[673,865,199,-11],
  cart:[2085,261,231,6], key:[2195,1950,232,-31]
}
const portrait={
  horse:[252,1505,150,-6], caret:[945,2250,183,-6], mug:[310,776,152,-12],
  cart:[870,981,167,4], key:[546,1978,227,-31]
}

function atlas(w,h,phone,unit){
  const anchors=[],edges=[]
  let links='',whole=[]
  for(const [name,[x,y,s,a]] of Object.entries(phone?portrait:desktop)){
    const [nodes,chains,lead]=figures[name]
    assert(nodes.length>=4&&nodes.length<=8)
    const group=nodes.map(([u,v],i)=>{
      const p=[x+s*(u*cos(a)-v*sin(a)),y+s*(u*sin(a)+v*cos(a))]
      anchors.push({p,r:unit*(i===lead?8.6:5.2+(i*7%5)*.49)})
      return p
    })
    for(const chain of chains){
      const pts=[...chain].map(i=>group[i])
      links+='M'+pts.map(p=>point(...p)).join('L')
      for(let i=1;i<pts.length;i++)edges.push([pts[i-1],pts[i]])
    }
    // The tightest horizontal and vertical bounds occur at opposite
    // endpoints of the aspect range. This covers the continuum in between.
    if(group.every(([u,v])=>Math.abs(u-w/2)+23<Math.min(w,h*9/19.5)/2 &&
                             Math.abs(v-h/2)+23<Math.min(h,w*9/21)/2))whole.push(name)
  }
  assert(whole.includes('horse'),'No complete figure in common crop')
  return {anchors,edges,links}
}
function nearLink(p,[a,b],gap){
  const dx=b[0]-a[0],dy=b[1]-a[1]
  const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)))
  return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t)<gap
}

export function design(w,h,phone){
  const [cx,cy,R,meridian]=phone?[-108,2876,2360,14]:[382,2645,3348,28]
  const unit=phone?.81:1
  const xy=(r,a)=>[cx+r*sin(a),cy-r*cos(a)]
  const {anchors,edges,links}=atlas(w,h,phone,unit)
  const latitude=63
  function project(hour,dec){
    const u=sin(latitude)*cos(dec)*cos(hour)-cos(latitude)*sin(dec)
    const v=cos(dec)*sin(hour)
    const z=cos(latitude)*cos(dec)*cos(hour)+sin(latitude)*sin(dec)
    return xy(R*Math.acos(z)/(Math.PI/2),meridian+Math.atan2(v,u)/rad)
  }
  const now=phone?9:10,tilt=23.44,solar=-4.5
  const ra=Math.asin(Math.tan(solar*rad)/Math.tan(tilt*rad))/rad
  const ecliptic=t=>project(t,Math.atan(Math.tan(tilt*rad)*sin(ra+now-t))/rad)
  const orbit=(t,day)=>project(t,day?solar:solar+5)
  const positions=[orbit(now,false),orbit(now,true)]
  // Hash short segments of the three tracks to keep field stars from
  // masquerading as hour ticks or nodes on either edition of the chart.
  const tracks=new Map(),cell=50*unit
  for(const trace of [ecliptic,t=>orbit(t,true),t=>orbit(t,false)]){
    for(let i=-720;i<720;i++){
      const a=trace(i/4),b=trace((i+1)/4)
      if(a[0]<-50||a[0]>w+50||a[1]<-50||a[1]>h+50)continue
      const u=Math.floor(a[0]/cell),v=Math.floor(a[1]/cell)
      for(let x=u-1;x<=u+1;x++)for(let y=v-1;y<=v+1;y++){
        const key=x+','+y
        if(!tracks.has(key))tracks.set(key,[])
        tracks.get(key).push([a,b])
      }
    }
  }
  const offset=phone?3:4
  function hourTick(t,day){
    const [x,y]=orbit(t,day),[x1,y1]=orbit(t+.01,day)
    const len=23*unit/Math.hypot(x1-x,y1-y)
    const dx=(y1-y)*len,dy=(x-x1)*len
    return [[x-dx,y-dy],[x+dx,y+dy]]
  }
  const ticks=[]
  for(let t=-180;t<180;t+=15)ticks.push(hourTick(t,false),hourTick(t,true))
  const rng=random(seed)
  // Inverse CDF for cumulative counts N(>r) proportional to r^-2.6,
  // truncated before field stars can outshine a principal star.
  const stars=[],cells=new Map()
  const count=Math.floor(w*h/(unit*unit*2210))
  for(let i=0;stars.length<count;i++){
    assert(i<count*12)
    const x=rng()*w
    // A broad tilted stream, sampled in addition to the uniform field.
    const band=stars.length>=count*.54
    const y=band?h*(.91-.81*x/w+.085*Math.sqrt(-2*Math.log(1-rng()))*cos(360*rng())):rng()*h
    const p=[x,y],size=(1-rng()*(1-5**-2.6))**(-1/2.6),r=size*1.14*unit
    if(y<0||y>h||positions.some(q=>distance(p,q)<53*unit))continue
    const radius=Math.hypot(x-cx,y-cy)
    if(radius>R-75*unit&&radius<R+16*unit)continue
    if(anchors.some(q=>distance(p,q.p)<37*unit)||edges.some(e=>nearLink(p,e,11*unit)))continue
    const u=Math.floor(x/cell),v=Math.floor(y/cell)
    if(radius<R){
      if(ticks.some(e=>nearLink(p,e,8*unit+r)))continue
      if(tracks.get(u+','+v)?.some(e=>nearLink(p,e,8*unit+r)))continue
      const angle=Math.atan2(x-cx,cy-y)/rad-offset
      const toSpoke=radius*Math.abs(sin(angle-15*Math.round(angle/15)))
      const toRing=Math.abs(radius-R/6*Math.round(radius*6/R))
      if(toRing<r+3*unit||radius>=R/6&&toSpoke<r+3*unit)continue
      if(toSpoke<16*unit&&radius>R/6&&Math.abs(radius-R/18*Math.round(radius*18/R))<9*unit)continue
    }
    let crowded=false
    for(let a=u-1;a<=u+1;a++)for(let b=v-1;b<=v+1;b++)
      if(cells.get(a+','+b)?.some(q=>distance(p,q.p)<7*unit+3*(r+q.r)))crowded=true
    if(crowded)continue
    const star={p,r,level:size<1.38?0:size<2.1?1:2}
    stars.push(star)
    const key=u+','+v
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push(star)
  }
  return variant=>{
    const day=variant==='dagr', K=ink(variant)
    // Group opacity keeps crossings within one layer at the same density.
    const tones=day?[[D.blue,.16],[D.blue,.29],[D.comment,.49]]:
                     [[K.base,1],[K.raised,1],[K.line,1]]
    const layer=(i,draw,dots='')=>{
      const [color,alpha]=tones[i]
      return `<g opacity="${alpha}"><g ${stroke(color,[1.6,2.25,2.85][i]*unit)}>${draw}</g><g fill="${color}">${dots}</g></g>`
    }
    let grid='',degrees=''
    for(let i=0;i<360;i++){
      const a=i+offset
      const len=(i%10===0?48:i%5===0?30:14)*unit
      degrees+=segment(xy(R-len,a),xy(R,a))
      if(i%15)continue
      grid+=segment(xy(R/6,a),xy(R-62*unit,a))
      for(let j=20;j<90;j+=5){
        if(j%15===0)continue
        const at=xy(R*j/90,a),t=unit*10
        grid+=segment([at[0]-t*cos(a),at[1]-t*sin(a)],[at[0]+t*cos(a),at[1]+t*sin(a)])
      }
    }
    let net=path(grid)+circle(cx,cy,R-62*unit)
    for(let k=1;k<=5;k++)net+=circle(cx,cy,k*R/6)
    const [X,Y]=positions[+day]
    // Centre a dash on each hour by measuring arc length separately for
    // each 15° interval. End half-dashes join at the perpendicular ticks.
    let route='',hours='',mesh=''
    for(let t=-180;t<180;t+=15){
      const pts=Array.from({length:61},(_,i)=>orbit(t+i/4,day))
      hours+=segment(...hourTick(t,day))
      const length=pts.slice(1).reduce((s,p,i)=>s+distance(p,pts[i]),0)
      const step=length/Math.round(length/(39*unit))
      route+=path('M'+pts.map(p=>point(...p)).join('L'),
        `stroke-dasharray="${round(step*.59)} ${round(step*.41)}" stroke-dashoffset="${round(step*.295)}"`)
      for(let i=0;i<60;i++)mesh+=(mesh?'L':'M')+point(...ecliptic(t+i/4))
    }
    // Clear the interior of the sight ring so both paths terminate cleanly.
    const hole=28*unit
    let art=`<defs><clipPath id="sight"><path clip-rule="evenodd" d="M0 0H${w}V${h}H0Z M${point(X-hole,Y)}a${hole} ${hole} 0 1 0 ${2*hole} 0a${hole} ${hole} 0 1 0 ${-2*hole} 0Z"/></clipPath><clipPath id="sky">${circle(cx,cy,R-62*unit)}</clipPath></defs>`
    const dots=['','','']
    for(const {p,r,level} of stars)dots[level]+=circle(...p,r)
    for(const {p,r} of anchors)dots[2]+=circle(...p,r)
    art+='<g clip-path="url(#sight)">'+layer(0,net,dots[0])
    art+=layer(1,circle(cx,cy,R)+path(degrees)+'<g clip-path="url(#sky)">'+path(mesh+'Z')+route+path(hours)+'</g>',dots[1])
    art+=layer(2,path(links),dots[2])+'</g>'
    return art+layer(0,circle(X,Y,hole))+circle(X,Y,8*unit,`fill="${N.core}"`)
  }
}

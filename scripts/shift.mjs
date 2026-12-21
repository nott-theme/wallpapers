import {N,D,ink,random,round,point,path,circle,stroke,pixels,raster,svg} from './base.mjs'
import assert from 'node:assert/strict'
export const seed=315009
const W=1920,H=1200
const rays=(r,R,n,skip=[])=>path(Array.from({length:n},(_,i)=>{
  let a=i*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a)
  return skip.includes(i)?'':'M'+point(c*r,s*r)+'L'+point(c*R,s*R)
}).join(''))
function star(x,y,r){
  const pt=(a,b)=>point(x+a*r,y+b*r)
  return path('M'+pt(0,-1)+'Q'+pt(.1,-.12)+' '+pt(.86,0)+'Q'+pt(.1,.12)+' '+pt(0,1)+
              'Q'+pt(-.1,.12)+' '+pt(-.86,0)+'Q'+pt(-.1,-.12)+' '+pt(0,-1)+'Z')
}
function monitor(variant){
  const day=variant==='dagr', K=ink(variant)
  // The head leans forward. The side tapers into the top of the case,
  // with a second return along the lower edge and a short spring lead.
  const casework=path('M-18 -62C-38 -65 -50 -55 -58 -34L-72 -23Q-77 -19 -78 -10L-81 17Q-82 23 -77 27L-62 36Q-59 42 -52 44Q14 61 39 62Q52 63 61 58 M-62 36Q-62 6 -55 -24 M-78 26L-62 20')+
    path('M-72 -12l10 -5 M-73 -4l10 -5 M-74 4l10 -5 M-75 12l10 -5')
  const bezel=path('M-34 -51Q-32 -65 -17 -62C12 -57 53 -44 71 -34Q81 -29 79 -17Q74 19 67 50Q65 59 58 58Q10 49 -36 38Q-46 36 -45 24Q-43 -6 -34 -51Z','stroke-width="4.25"')
  const glass=path('M-21 -37Q-19 -47 -10 -45Q28 -38 60 -25Q68 -22 66 -13L57 34Q55 44 47 42Q2 33 -23 26Q-31 24 -30 16Q-27 -12 -21 -37Z')
  const face='<g transform="translate(22 -1) rotate(12.8)">'+
    path('M-11 -12V12',stroke(N.core,6.6))+
    path('M5 4Q15 -11 25 4',stroke(day?D.comment:K.muted,5,day?.91:.66))+'</g>'
  const lead=path('M-70 31C-82 44 -79 61 -65 64C-53 66 -54 52 -61 56C-70 61 -61 75 -48 71C-35 67 -42 56 -48 62C-55 70 -41 81 -30 73L-22 67 M-25 63L-19 71')
  return `<g opacity="${day?.61:1}" ${stroke(day?D.comment:K.line,3.2)}>${casework+bezel+glass+lead}</g>`+face
}

const key=(x,y,a)=>`<g transform="translate(${x} ${y})">`+
  path('M-12 -18H12Q18 -18 18 -12V7Q18 13 12 13H-12Q-18 13 -18 7V-12Q-18 -18 -12 -18Z M-18 7V14Q-18 20 -12 20H12Q18 20 18 14V7')+
  path('M-8 -2H8 M2 -8L8 -2L2 4',`transform="rotate(${a} 0 -2)"`)+'</g>'

// Nominal span of each original drawing, for optical sizing.
const spans={phase:83,weather:85,coffee:83,keys:90,tag:83,barcode:88,parcel:85,trolley:92,
  trend:80,slip:89,dial:85,cord:102,spark:74,caret:76,lens:84}
export function vocabulary(variant){
  const day=variant==='dagr'
  return {
    crt:monitor(variant),
    phase:day?circle(0,0,24)+rays(33,43,12):
      path('M-3 -39A39 39 0 1 0 38 9C10 22 -17 -11 -3 -39Z')+star(20,-19,13),
    weather:day?path('M-27 24A18 18 0 0 1 -27 -12C-19 -42 22 -40 26 -9A16.5 16.5 0 1 1 29 24Z M-27 -12Q-20 -12 -15 -7 M26 -9Q21 -9 18 -6'):
      star(16,-14,25)+path('M-6 -21L-39 9 M1 -10L-30 20 M9 2L-30 39'),
    coffee:path('M-36 -9H22V18Q22 38 3 38H-16Q-36 38 -36 18Z M22 -2H30C50 -2 43 24 22 24 M-24 -21C-31 -28 -17 -33 -23 -40 M-8 -21C-15 -28 0 -35 -7 -46 M8 -21C1 -27 16 -34 9 -40 M-26 4V14Q-26 21 -22 24'),
    keys:key(-23,22,180)+key(23,22,0)+key(0,-24,-90),
    tag:path('M-39 1L-9 -29Q-6 -32 0 -32H22Q29 -32 29 -25V-3Q29 2 25 6L-5 36Q-10 41 -15 36L-39 12Q-44 6 -39 1Z M12 -15C16 -25 34 -47 42 -40C50 -32 40 -23 35 -20')+circle(12,-15,6),
    barcode:path('M-43 -17V-30H-30 M30 -30H43V-17 M43 17V30H30 M-30 30H-43V17')+
      [-33,-27,-18,-12,-3,3,11,20,27,33].map((x,i)=>path('M'+x+' -18V'+([0,1,4,5,8,9].includes(i)?18:12))).join(''),
    parcel:path('M0 -42L38 -23V20L0 41L-38 20V-23Z M-38 -23L0 -3L38 -23 M0 -3V41 M-24 -30L14 -10V5L20 -2L26 -1V-17L-12 -36 M-28 11L-15 18'),
    trolley:path('M-47 -35H-38Q-34 -35 -33 -30L-22 12Q-21 17 -15 17H28Q33 17 34 12L43 -19H-30 M-14 -7L-11 5 M5 -7V5 M24 -7L21 5')+circle(-13,31,6.5)+circle(25,31,6.5),
    trend:path('M-40 23L-14 -3Q-11 -6 -8 -3L3 8Q6 11 9 8L41 -24 M20 -24H41V-3 M-38 36H42'),
    slip:path('M-29 -42H29V42L19 35L10 42L0 35L-10 42L-19 35L-29 42Z M-17 -24H1 M12 -24H17 M-17 -11H-5 M12 -11H17 M-17 4H-13 M-3 4H1 M11 4H16 M4 19H17'),
    // Same hour, different half of the dial.
    dial:circle(0,0,41)+rays(30,34,12,[0,9])+path('M0 -30V0H21')+
      (day?circle(-12,12,4)+`<g transform="translate(-12 12)">${rays(8.5,10,6)}</g>`:path('M-13 4A8 8 0 1 0 -4 15Q-14 14 -13 4Z')),
    cord:path('M-43 15V8Q-43 -16 -22 -16C-3 -16 -17 29 -25 14C-30 4 -14 -16 -2 -16C17 -16 3 29 -5 14C-10 4 6 -16 18 -16C37 -16 23 29 15 14C10 4 26 -16 36 -16Q43 -16 43 -24 M-51 15H-35V29H-51Z M-47 29V37 M-39 29V37 M36 -24H50V-36H36Z'),
    spark:star(-6,1,35)+path('M-34 -29L-27 -22 M18 21L25 28 M19 -23H35M27 -31V-15'),
    caret:path('M-21 -38H-12Q0 -38 0 -28Q0 -38 12 -38H21 M0 -28V28 M-21 38H-12Q0 38 0 28Q0 38 12 38H21'),
    lens:circle(-10,-10,29)+path('M-27 -12Q-25 -23 -14 -26 M11 11L17 17 M13 22L22 13L41 32Q46 37 41 42Q37 46 32 41Z')
  }
}
function dist(a,b){
  const u=Math.abs(a.x-b.x),v=Math.abs(a.y-b.y)
  return Math.hypot(Math.min(u,W-u),Math.min(v,H-v))
}
export function scatter(){
  const rng=random(seed),sites=[{x:1285,y:694,k:'crt',angle:0}]
  // Best-candidate Poisson sampling on a torus, with extra clearance
  // around the housing. The least crowded sites take the larger drawings.
  while(sites.length<64){
    let best,d=0
    for(let j=0;j<600;j++){
      const p={x:round(rng()*W),y:round(rng()*H)}
      let near=Infinity
      for(const q of sites)if((near=Math.min(near,dist(p,q)-(q.k==='crt'?46:0)))<d)break
      if(near>d){best=p;d=near}
    }
    sites.push(best)
  }
  // A few local relaxation passes ease tight pairs, including neighbours
  // across a seam. The CRT stays on the common crop of both layouts.
  for(let pass=0;pass<8;pass++){
    const wrap=(v,m)=>v-m*Math.round(v/m)
    const moves=sites.map(p=>{
      let x=0,y=0
      for(const q of sites)if(p!==q){
        const d=dist(p,q)
        const force=.22*Math.max(0,(q.k==='crt'?224:178)-d)/d
        x+=force*wrap(p.x-q.x,W)
        y+=force*wrap(p.y-q.y,H)
      }
      return [x,y]
    })
    for(let i=1;i<sites.length;i++){
      const p=sites[i]
      p.x=round((p.x+moves[i][0]+W)%W)
      p.y=round((p.y+moves[i][1]+H)%H)
    }
  }
  const names=Object.keys(spans)
  for(const [i,p] of sites.entries()){
    if(!i)continue
    const rank=names.map(k=>{
      const same=sites.filter(q=>q.k===k)
      const gap=Math.min(685,...same.map(q=>dist(p,q)))
      return {k,score:gap-85*same.length+rng()*85-Math.max(0,460-gap)*6}
    }).sort((a,b)=>b.score-a.score)
    p.k=rank[0].k
    p.angle=round((rng()-.5)*(p.k==='caret'?14:p.k==='dial'?7:34))
    p.size=i<=32?96:72
    p.scale=p.size/spans[p.k]
  }
  assert(names.every(k=>sites.some(p=>p.k===k)))
  assert.equal(sites.filter(p=>p.k==='crt').length,1)
  let gap=Infinity
  const radius=p=>p.k==='crt'?109:p.size===96?74:57
  for(const a of sites)for(const b of sites)if(a!==b){
    gap=Math.min(gap,dist(a,b))
    assert(dist(a,b)>radius(a)+radius(b))
  }
  assert(gap>=155)
  return sites
}
export function icon(p,icons,variant){
  if(p.k==='crt')return icons.crt
  const day=variant==='dagr'
  const pen=stroke(day?D.blue:ink(variant).line,2.85/p.scale,day?.275:.88)
  return `<g transform="scale(${p.scale})" ${pen}>${icons[p.k]}</g>`
}
function repeat(sites,variant,width,height,scale,X,Y){
  let items='',icons=vocabulary(variant)
  for(const p of sites){
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      let u=p.x+i*W,v=p.y+j*H
      if(u< -110||u>W+110||v< -110||v>H+110)continue
      items+=`<g transform="translate(${point(u,v)}) rotate(${p.angle})">${icon(p,icons,variant)}</g>`
    }
  }
  return `<defs><pattern id="crew" patternUnits="userSpaceOnUse" width="${W}" height="${H}" patternTransform="scale(${scale}) translate(${X} ${Y})"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${items}</g></pattern></defs><rect width="${width}" height="${height}" fill="url(#crew)"/>`
}
function check(sites,variant,scale){
  // Compare translated strips that straddle each tile boundary.
  const m=110,a=W*scale,b=H*scale,w=a+2*m,h=b+2*m
  const {data,bpp}=pixels(raster(svg(w,h,variant,repeat(sites,variant,w,h,scale,m/scale,m/scale))))
  for(let y=0;y<h;y++){
    const offset=y*w*bpp, right=offset+a*bpp
    assert(data.subarray(offset,offset+2*m*bpp).equals(data.subarray(right,right+2*m*bpp)),'horizontal seam')
  }
  assert(data.subarray(0,2*m*w*bpp).equals(data.subarray(b*w*bpp)),'vertical seam')
}
export function design(w,h,phone){
  const sites=scatter(),scale=phone?.875:1
  return variant=>{
    check(sites,variant,scale)
    return repeat(sites,variant,w,h,scale,phone?-544:300,phone?-288:40)
  }
}

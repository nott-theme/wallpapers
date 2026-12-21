// Checks the wallpapers against Telegram's service-text rule.
//
// When a picture is the chat background, Telegram for macOS writes service messages in white
// on a pill: the picture's mean colour with saturation raised (s + 0.1 + 0.1·(1 − s)) and
// brightness at 65 %, laid at 50 % opacity over the ground. White on that pill must reach
// 4.5:1 on Nótt and Rökkr and 3:1 on Dagr, where a lighter sky would lose the text.
import {readFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {pixels,ink,D,VARIANTS} from './base.mjs'
const root=fileURLToPath(new URL('../',import.meta.url))
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
const lin=c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4}
const lum=([r,g,b])=>.2126*lin(r)+.7152*lin(g)+.0722*lin(b)
const contrast=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function hsv([r,g,b]){
  r/=255;g/=255;b/=255
  const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m
  let h=0
  if(d)h=(M===r?((g-b)/d)%6:M===g?(b-r)/d+2:(r-g)/d+4)*60
  return [(h+360)%360,M?d/M:0,M]
}
function fromHsv(h,s,v){
  const c=v*s,x=c*(1-Math.abs((h/60)%2-1)),m=v-c
  const [r,g,b]=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x]
  return [(r+m)*255,(g+m)*255,(b+m)*255]
}
// The Dagr sky: Blue at 38 % over Night, as paper() in base.mjs draws it.
const sky=rgb(D.night).map((n,i)=>rgb(D.blue)[i]*.38+n*.62)
let failed=0
for(const variant of VARIANTS)for(const file of readdirSync(root+variant).filter(f=>f.endsWith('.png')).sort()){
  const {data,bpp}=pixels(readFileSync(root+variant+'/'+file))
  const sum=[0,0,0]
  for(let i=0;i<data.length;i+=bpp){sum[0]+=data[i];sum[1]+=data[i+1];sum[2]+=data[i+2]}
  const mean=sum.map(x=>x/(data.length/bpp)), [h,s,v]=hsv(mean)
  const pill=fromHsv(h,Math.min(1,s+.1+.1*(1-s)),.65*v)
  const day=variant==='dagr', ground=day?sky:rgb(ink(variant).night)
  const r=contrast([255,255,255],pill.map((p,i)=>p*.5+ground[i]*.5))
  const need=day?3:4.5
  if(r<need)failed++
  console.log(`${r<need?'FAIL':'ok  '} ${variant}/${file}: white service text ${r.toFixed(2)}:1, needs ${need}:1`)
}
if(failed)process.exit(1)

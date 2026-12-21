import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {inflateSync} from 'node:zlib'
// The palette is palette.json in this repository, a copy of palette/palette.json from
// nott-theme/nott, or the file named in NOTT_PALETTE.
const source=process.env.NOTT_PALETTE||new URL('../palette.json',import.meta.url)
const {nott,rokkr,dagr}=JSON.parse(readFileSync(source)).variants
export const N=nott.colors, R=rokkr.colors, D=dagr.colors
// The variants, each drawn into its own folder. Rökkr is Nótt on graphite: the same
// drawings and the same roles, inked in Rökkr's own greys.
export const VARIANTS=['nott','rokkr','dagr']
// The colours that ink a dark variant: Nótt's on Night, Rökkr's on graphite.
export const ink=variant=>variant==='rokkr'?R:N
export function random(seed){
  let x=seed>>>0
  return ()=>{ x^=x<<13; x^=x>>>17; x^=x<<5; return (x>>>0)/4294967296 }
}
export const round=x=>Math.round(x*100)/100
export const point=(x,y)=>round(x)+' '+round(y)
export const circle=(x,y,r,attr='')=>`<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}" ${attr}/>`
export const rect=(x,y,w,h,r,fill,alpha=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" opacity="${alpha}"/>`
export const stroke=(color,width,opacity=1)=>`stroke="${color}" stroke-width="${round(width)}" stroke-opacity="${opacity}"`
export const path=(d,attr='')=>`<path d="${d}" ${attr}/>`
export function paper(variant){
  const sheet=(color,alpha)=>rect(0,0,'100%','100%',0,color,alpha)
  // Dagr: the day sky, Blue at 38 % over Night (#ACBDE6). The lightest daylight tone that keeps
  // Telegram's white service text at 3:1 on its pill.
  return variant==='dagr' ? sheet(D.night,1)+sheet(D.blue,.38) : sheet(ink(variant).night,1)
}
export function svg(w,h,variant,art,preview=false){
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${preview?1600:w}" height="${preview?1000:h}" viewBox="0 0 ${w} ${h}">${paper(variant)}<g fill="none" stroke-linecap="round" stroke-linejoin="round">${art}</g>${preview?chat(variant):''}</svg>`
}
function chat(variant){
  let c=variant==='dagr'?D:ink(variant), result='<g transform="scale(2.4)">'
  function bubble(right,y,width,lines,quote=false){
    const x=right?1572-width:28, h=32+20*(lines.length-1)+12+(quote?56:0)
    result+=rect(x,y,width,h,16,right?c.selection:c.base)
    if(quote){
      result+=rect(x+13,y+10,width-26,48,6,c.blue,.10)+rect(x+13,y+10,4,48,2,c.blue,.8)
      result+=rect(x+28,y+20,102,8,4,c.blue,.77)+rect(x+28,y+37,width*.69,8,4,c.fg,.5)
    }
    lines.forEach((v,i)=>result+=rect(x+16,y+17+i*20+(quote?56:0),Math.round((width-32)*v),9,4.5,c.fg,.59))
    result+=rect(x+width-49,y+h-17,34,6,3,c.fg2,.72)
  }
  bubble(false,78,428,[.96,.68])
  bubble(false,148,280,[.72])
  bubble(true,228,537,[.94,.52],true)
  bubble(true,354,260,[.65])
  bubble(false,451,486,[.98,.85,.53])
  bubble(true,578,373,[.74])
  bubble(true,628,212,[.55])
  bubble(false,725,405,[.70],true)
  bubble(false,831,246,[.64])
  bubble(true,912,346,[.73])
  return result+'</g>'
}
export function raster(xml,file){
  const data=execFileSync(process.env.RSVG_CONVERT||'rsvg-convert',file?['-o',file]:[],{input:xml,maxBuffer:40e6})
  return file?readFileSync(file):data
}
// Read only the non-interlaced RGB(A) output of our own renderer.
export function pixels(buf){
  const w=buf.readUInt32BE(16),h=buf.readUInt32BE(20),bpp=buf[25]===2?3:4, row=w*bpp
  if(buf[24]!==8||![2,6].includes(buf[25])||buf[28]) throw Error('Unsupported PNG')
  let chunks=[]
  for(let i=8;i<buf.length;){
    const n=buf.readUInt32BE(i)
    if(buf.toString('ascii',i+4,i+8)==='IDAT')chunks.push(buf.subarray(i+8,i+8+n))
    i+=12+n
  }
  const raw=inflateSync(Buffer.concat(chunks)), data=Buffer.alloc(row*h)
  for(let i=0,j=0;j<data.length;){
    const f=raw[i++]
    for(let k=0;k<row;k++,j++){
      const a=k<bpp?0:data[j-bpp], b=j<row?0:data[j-row], c=k<bpp||j<row?0:data[j-row-bpp]
      let p=0
      if(f===1)p=a
      if(f===2)p=b
      if(f===3)p=(a+b)>>1
      if(f===4){
        const x=Math.abs(b-c),y=Math.abs(a-c),z=Math.abs(a+b-2*c)
        p=x<=y&&x<=z?a:y<=z?b:c
      }
      data[j]=raw[i++]+p
    }
  }
  return {w,h,data,bpp}
}

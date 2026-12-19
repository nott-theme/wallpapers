// Draws every wallpaper from code: plain Node.js writes SVG, rsvg-convert makes the PNG.
//
//   node scripts/draw.mjs               all four sets, both variants, desktop and phone
//   node scripts/draw.mjs sky vindr     only the sets named
//   node scripts/draw.mjs preview       also write previews with mock chat messages to .preview/
//
// Needs rsvg-convert (librsvg) on the PATH, or its path in RSVG_CONVERT.
import {svg,raster} from './base.mjs'
import {mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
export const SETS=['fjord','shift','sky','vindr']
const args=process.argv.slice(2)
const preview=args.includes('preview')
for(const v of ['nott','dagr'])mkdirSync(v,{recursive:true})
if(preview)mkdirSync('.preview',{recursive:true})
for(const name of SETS){
  if(args.some(a=>SETS.includes(a))&&!args.includes(name))continue
  const {design}=await import('./'+name+'.mjs')
  for(const phone of [false,true]){
    const [w,h]=phone?[1290,2796]:[3840,2400]
    const paint=design(w,h,phone)
    for(const day of [false,true]){
      const variant=day?'dagr':'nott'
      const art=paint(day)
      raster(svg(w,h,day,art),`${variant}/${name}-${phone?'phone':'desktop'}.png`)
      if(preview&&!phone)raster(svg(w,h,day,art,true),`.preview/${name}-${variant}.png`)
    }
  }
}

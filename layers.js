import {firstGun,gunSize} from './guns.js'
import {tonePixels} from './tones.js'
import {sizes,firstPanel} from './panels.js'
import {firstScreen} from './screens.js'
import {render} from './effects.js'
import {strToU8} from './fflate.js'

export function extent(i,s){
  if(i>=firstGun)return gunSize
  if(i>=firstScreen)return [320,180]
  if(i>=firstPanel&&s.wide)return [384,216]
  return sizes[i-firstPanel]||[]
}
function surface(w,h){
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  return el
}
export function drawLayout(el,i,t,s){
  const [w,h]=extent(i,s)
  el.width=w;el.height=h
  if(i>=firstScreen||!s.wide)return render(el,i,t,s)
  const [nw,nh]=sizes[i-firstPanel]
  const inner=surface(nw,nh)
  const layout=render(inner,i,t,s)
  const x=(w-nw)/2,y=i===78||i===79?h-nh-8:(h-nh)/2
  el.getContext('2d').drawImage(inner,x,y)
  for(const rect of [...layout.slots,...(layout.borders||[])]){
    rect.x+=x;rect.y+=y
  }
  return {...layout,width:w,height:h,content:{x,y,w:nw,h:nh}}
}
function bytes(url){
  return Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0))
}
// A boundary flushes the previous element before the next one draws. Never
// subtract a flattened background, which would leave holes in covered elements.
export async function layerFiles(id,name,s,frames,index,animated){
  const {width,height,layout}=frames[0]
  const offset=layout.content||{x:0,y:0,w:width,h:height}
  const canvas=surface(offset.w,offset.h)
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  const blank=ctx.createImageData(canvas.width,canvas.height)
  const crop=surface(1,1),files={},seen=new Map()
  const manifest={name,width,height,origin:'top-left',blend:'source-over',fps:s.fps,animated,layout,settings:s,frames:[]}
  const keys=animated?frames.map((_,i)=>i):[index]
  for(const frame of keys){
    const layers=[]
    let title='base',z=0
    function next(label){
      const data=ctx.getImageData(0,0,canvas.width,canvas.height)
      let x=data.width,y=data.height,right=-1,bottom=-1
      for(let n=3;n<data.data.length;n+=4){
        if(!data.data[n])continue
        const i=(n>>2)%data.width,j=Math.floor((n>>2)/data.width)
        x=Math.min(x,i);y=Math.min(y,j);right=Math.max(right,i);bottom=j
      }
      if(right>=0){
        if(title!=='reflection')tonePixels(data.data,s.tone)
        crop.width=right-x+1;crop.height=bottom-y+1
        crop.getContext('2d').putImageData(data,-x,-y)
        const key=String(z).padStart(3,'0')+'-'+title.toLowerCase().replace(/[^a-z0-9]+/g,'-')
        const url=crop.toDataURL()
        let file=seen.get(key+url)
        if(!file){
          file='layers/'+key+(animated?'-f'+String(frame).padStart(2,'0'):'')+'.png'
          seen.set(key+url,file);files[file]=bytes(url)
        }
        layers.push({name:title,z,file,x:x+offset.x,y:y+offset.y,w:crop.width,h:crop.height})
      }
      ctx.putImageData(blank,0,0)
      title=label;z++
    }
    render(canvas,id,frame/frames.length,{...s,layer:next,reference:frames[frame],offset})
    next('end')
    manifest.frames.push({frame,duration:1000/s.fps,layers})
    if(frame%4===3)await new Promise(resolve=>setTimeout(resolve,0))
  }
  files['preview.png']=bytes(frames[keys[0]].toDataURL())
  files['layers.json']=strToU8(JSON.stringify(manifest,null,2))
  files['README.txt']=strToU8('Use layers.json. For each frame, clear a width by height transparent canvas and draw the listed PNGs in order at x,y from the top left. Use normal alpha blending and nearest sampling. Unchanged layers reuse files. The preview shows the first exported frame. Sizes and positions are in native pixels.')
  return files
}

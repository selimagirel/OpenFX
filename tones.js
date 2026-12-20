// Quantize perceived brightness after compositing so baked-in colors are covered too.
const ramps={
 graphite:'101010 202020 353535 505050 737373 a0a0a0 cccccc f5f5f5',
 sage:'10201d 1f3830 345549 50735e 7a9975 a2bb90 c8d9aa f1f4d1',
 paper:'191816 484641 96938a eeeadd'
}
const tables={}
for(const [name,ramp] of Object.entries(ramps)){
 const colors=ramp.split(' ').map(hex=>hex.match(/../g).map(v=>parseInt(v,16)))
 tables[name]=Array.from({length:256},(_,i)=>colors[Math.min(colors.length-1,Math.floor(i/256*colors.length))])
}
export function tonePixels(data,style){
 const table=tables[style]
 if(!table)return
 for(let i=0;i<data.length;i+=4){
   if(!data[i+3])continue
   const color=table[(data[i]*54+data[i+1]*183+data[i+2]*19)>>8]
   data[i]=color[0];data[i+1]=color[1];data[i+2]=color[2]
 }
}
export function tint(canvas,style){
 if(!tables[style])return
 const ctx=canvas.getContext('2d')
 const img=ctx.getImageData(0,0,canvas.width,canvas.height)
 tonePixels(img.data,style)
 ctx.putImageData(img,0,0)
}

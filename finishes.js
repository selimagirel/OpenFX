// Ink, body, raised control, rim, trim, lettering, enamel, positive, inset, heading, warning, mana, magic.
export const finishes={
  'Royal Ivy':'171d1d 2f322b 34352e 9b8976 c8a777 e6ddc9 3c5874 98c087 191f1e 17202e d96b53 77b6dc c999c1',
  'Blue Stone':'151522 3a3b4d 4b5066 91909f c3a585 e0dace 265572 93c58a 202332 282233 f57867 84c6dc c6a1db',
  'Sea Glass':'090c14 152028 32474a 819793 c5ab7d d6dcd5 315e61 9ed7ab 10171f 25303a dc725b 86c7de b6a2c9',
  'Rosewood':'201717 43322d 634536 a77b55 cfa577 e4d3bd 325d68 b2cf8b 211e21 282128 eb7660 89bdcc d0a6c9',
  'Nightfall':'100f14 242426 413c3c 826c5d b39a79 ddd0bb 603435 a8bd87 171518 37191c f37965 7f9eaf b99dba',
  'Winter Pine':'101917 213630 3a4238 9f8872 beaa7c dcd8c9 58423a acc98a 131e20 41262b ef856d 8ac2d8 c5abda',
  'Cloud Steel':'111b26 27333f 40556a 799dae c8af82 dedccc 355f7b 9cce9d 17232b 1e2932 ec8265 94cde2 b6afdc'
}
import {guild} from './guild.js'
export const signature=['Blue Stone','Royal Ivy','Rosewood','Sea Glass','Blue Stone','Royal Ivy','Rosewood','Cloud Steel','Sea Glass','Rosewood','Nightfall','Royal Ivy','Cloud Steel','Blue Stone','Royal Ivy','Rosewood','Sea Glass','Winter Pine','Sea Glass','Blue Stone','Nightfall',...guild.map(row=>row[1])]
export const swatches=name=>finishes[name].split(' ').map(hex=>'#'+hex)

// Each character here is one native pixel. Mirror one quadrant to keep the
// stepped corners aligned even on odd-sized frames.
const motifs={
 'Royal Ivy':['..ttht....','..t..ht..t','tt.ht.tth.','t.h..t.t..','h.t.th..t.','th.th...t.','.tt...th..','..tt.th...','..h.tt....','.t........'],
 'Blue Stone':['..mmmmttt','..hhhttt.','mhrrrt...','mhrhtrm..','mhrtrm...','mtt.r....','tt.m.....','t........','t........'],
 'Sea Glass':['...mhtt','..th...','.tm..tt','mh..t..','h..t...','t.t....','t.t....'],
 'Rosewood':['..tttt....','.th..ht...','th.t..tht.','t.tht..t..','t..t..t...','th...t....','.tt.t.....','..ht......','..t.......'],
 'Nightfall':['.httttt','ttrr...','trt...t','tr...t.','t...t..','t..t...','t.t....','.r.....','.r.....'],
 'Winter Pine':['...h..h..','..hh.hh..','.hmmtm...','hhmtm..h.','..ttrth..','.hmttr...','hh..h....','...h.....'],
 'Cloud Steel':['..hhhtt','.ht....','ht.....','h..mt..','h..t...','t......','t......']
}
export function decorate(dot,x,y,w,h,name,colors){
 const glyph=motifs[name], [m,t,hue,r]=colors
 const pixels={m,t,h:hue,r}
 for(const dx of [1,-1])for(const dy of [1,-1]){
   const u=dx>0?x:x+w-1,v=dy>0?y:y+h-1
   const put=(a,b,c)=>dot(u+dx*a,v+dy*b,c)
   glyph.forEach((row,j)=>[...row].forEach((ch,i)=>{if(pixels[ch])put(i,j,pixels[ch])}))
   for(let i=10;i<w/2;i++){
     if(name==='Royal Ivy'||name==='Winter Pine'){
       put(i,1,i%4<2?t:r);put(i,2,i%4<2?r:t)
     }else if(name==='Blue Stone'||name==='Rosewood'){
       if(i%23===6){put(i,1,m);put(i+1,2,m)}
       else if(i%23===7)put(i,1,hue)
     }else if(name==='Nightfall'&&i%29===0)for(let j=1;j<=3+i%5;j++)put(i,j,j===1?t:r)
     else if(i%11===0)put(i,2,m)
   }
   for(let j=10;j<h/2;j++){
     if(name==='Royal Ivy'||name==='Winter Pine'){
       put(1,j,j%4<2?t:r);put(2,j,j%4<2?r:t)
     }else if(j%15===0){put(1,j,m);put(2,j+1,m);put(1,j+1,hue)}
   }
 }
}

// Re-ink only the art layers, before drawing type or controls. No interpolation
// across adjacent pixels. Preserve the source alpha for transparent exports.
const tables=new Map()
export function patina(ctx,ramp,keep){
 const key=ramp.join()+keep
 let table=tables.get(key)
 if(!table){
   const rgb=ramp.map(v=>v.slice(1).match(/../g).map(h=>parseInt(h,16)))
   table=Array.from({length:256},(_,l)=>rgb[Math.min(rgb.length-1,Math.floor(l*rgb.length/256))])
   if(tables.size>32)tables.clear()
   tables.set(key,table)
 }
 const image=ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height),d=image.data
 for(let i=0;i<d.length;i+=4){
   if(!d[i+3])continue
   const tone=table[(54*d[i]+183*d[i+1]+19*d[i+2])>>8]
   for(let k=0;k<3;k++)d[i+k]=Math.round((d[i+k]*keep+tone[k]*(1-keep))/4)*4
 }
 ctx.putImageData(image,0,0)
}

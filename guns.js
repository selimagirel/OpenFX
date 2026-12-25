import {names,types,imgs,paint} from './fieldkit.js'
import {discharge} from './shots.js'
import {lighting} from './radiance.js'
export const firstGun=118
export const gunPresets=names.map((name,i)=>[name,types[i],i>=12?
 '1a0e31 782077 ff137c ff50ab ffbcff ffffff':'291626 9e3832 f97022 ffb039 ffe989 ffffff',.22])
export const gunSize=[160,64]
const patterns=['heavy','heavy','heavy','heavy','heavy','burst','scatter','burst','burst','sidearm','sidearm','sidearm','pulse','beam','pulse']
export function drawGun(canvas,i,t,s){
  const img=imgs[i],kind=patterns[i],burst=kind==='burst'
  const ctx=canvas.getContext('2d'),x=92,edge=[]
  for(let j=0;j<img.h;j++)if(img.p[(j+1)*img.w-1])edge.push(j)
  const y0=Math.floor((edge[0]+edge.at(-1))/2)
  const y=32-Math.floor(img.h/2)+y0
  ctx.clearRect(0,0,...gunSize)
  // Snap release to a real frame even at low animation counts.
  const count=s.count||24
  const shots=(burst?[.12,.27,.42]:[.12]).map(u=>Math.round(u*count)/count)
  const life=(1-1/count)-shots.at(-1)
  const age=t-shots.filter(a=>a<=t).at(-1)
  const back=age>=0&&age<.14?Math.round((burst?3:5)*(1-age/.14)**2):0
  if(s.mode!==1)paint(ctx,img,x-img.w-(s.mode===3?0:back),y-y0)
  if(s.mode<2){
    const {light,finish}=lighting(ctx,s.colors,s.glow,1,x,y)
    function dot(u,v,k,r=.5,a=1){
      ctx.globalAlpha=Math.max(0,Math.min(1,a));ctx.fillStyle=typeof k==='string'?k:s.colors[k]
      ctx.fillRect(x+Math.round(u),y+Math.round(v),1,1)
    }
    function line(u,v,U,V,...args){
      const n=Math.ceil(Math.max(1,Math.abs(u-U),Math.abs(v-V)))
      for(let j=0;j<=n;j++)dot(u+(U-u)*j/n,v+(V-v)*j/n,...args)
    }
    function disc(u,v,r,k,a,ry=r){
      for(let j=-Math.floor(ry);j<=ry;j++){
        const w=Math.floor(Math.sqrt(1-(j/ry)**2)*r)
        for(let l=-w;l<=w;l++)dot(u+l,v+j,k,.5,a)
      }
    }
    shots.forEach((start,j)=>{
      const rnd=n=>Math.abs(Math.sin(n*61.721+s.seed*17+i*41+j*5)*32171)%1
      discharge((t-start)/life,51,kind,{dot,line,disc,haze:light,rnd,density:s.density,dx:-back})
      const q=(t-start)/life
      if(i<12&&q>.04&&q<.93&&s.density>0){
        const u=-Math.floor(img.w*.58)-q*15,v=26*q*q-12*Math.sin(q*Math.PI)
        const U=u+3*Math.cos(19*q),V=v+3*Math.sin(19*q),a=Math.min(1,(.93-q)*6)
        line(u,v+1,U,V+1,1,.5,a)
        line(u,v,U,V,3,.5,a)
        dot(U,V,5,.5,a)
      }
    })
    ctx.globalAlpha=1
    finish()
  }
  if(s.flip){
    const pixels=ctx.getImageData(0,0,...gunSize),data=new Uint32Array(pixels.data.buffer)
    for(let row=0;row<64;row++)data.subarray(row*160,(row+1)*160).reverse()
    ctx.putImageData(pixels,0,0)
  }
  return {width:160,height:64,muzzle:{x:s.flip?159-x:x,y},pattern:kind}
}

import assert from 'node:assert/strict'
import {drawGun,gunPresets} from '../guns.js'
import {imgs} from '../fieldkit.js'
assert.equal(imgs.length,15)
let pixels
const ctx={clearRect(){pixels=new Set()},fillRect(x,y,w,h){
  assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<160&&y>=0&&y<64,`outside frame ${x} ${y}`)
  assert.equal(w*h,1)
  if(this.globalAlpha!==0)pixels.add(y*160+x)
}}
const canvas={width:160,height:64,getContext(){return ctx}}
ctx.canvas=canvas
let frames=0
for(const count of [12,24,48]){
 for(let i=0;i<imgs.length;i++){
  const colors=gunPresets[i][2].split(' ').map(x=>'#'+x)
  const state={count,seed:12,glow:0,density:2,colors}
  const layer=(t,mode)=>{
    ctx.globalAlpha=1
    drawGun(canvas,i,t,{...state,mode})
    return pixels
  }
  const still=layer(0,3)
  assert.ok(still.size>100)
  for(let j=0;j<count;j++){
    const t=j/count,fx=layer(t,1),gun=layer(t,2)
    assert.deepEqual(layer(t,0),new Set([...fx,...gun]))
    if(!j||j===count-1)assert.equal(fx.size,0)
    if(j===Math.round(count*.12))assert.ok(fx.size>30)
    frames++
  }
 }
}
console.log(frames,'weapon frames passed')

// Run with Node 22 or later. No browser or test dependencies.
import assert from 'node:assert/strict'
import {attack} from '../attacks.js'
import {motion,hits,phaseAt} from '../motion.js'
const sat=x=>Math.max(0,Math.min(x,1))
const smooth=x=>sat(x)**2*(3-2*sat(x))
let sampled=0
for(const count of [12,28,48])for(const timing of [.55,1,1.75]){
  const key=Math.round(hits[2]**(1/timing)*(count-1))
  assert.equal(phaseAt(12,key/(count-1),{count,timing}),hits[2])
  for(let f=0;f<count;f++){
    const t=phaseAt(12,f/(count-1),{count,timing})
    const {gx,gy}=motion(2,t)
    for(const size of [32,64,96,128,192,256]){
      const s=size/128,points=new Set()
      const dot=(x,y)=>{
        assert.ok(Number.isFinite(x+y))
        points.add(Math.floor(x*s)+','+Math.floor(y*s))
      }
      let spine=false
      const line=(x,y,u,v)=>{
        const len=Math.hypot(x-u,y-v)
        if(x===gx&&y===gy&&Math.abs(len-35)<1e-6)spine=true
        const n=Math.max(1,Math.ceil(len*s))
        for(let j=0;j<=n;j++)dot(x+(u-x)*j/n,y+(v-y)*j/n)
      }
      const noop=()=>{}
      attack(2,t,{dot,line,s,disc:noop,haze:noop,arc:noop,density:0,smooth,sat,out:x=>1-(1-sat(x))**3})
      assert.ok(spine)
      const queue=[[Math.floor(gx*s),Math.floor(gy*s)]],seen=new Set()
      let reach=0
      for(const [x,y] of queue){
        const k=x+','+y
        if(!points.has(k)||seen.has(k))continue
        seen.add(k);reach=Math.max(reach,Math.hypot(x/s-gx,y/s-gy))
        for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)queue.push([x+i,y+j])
      }
      assert.ok(reach>=35-1.5/s,'disconnected blade')
      sampled++
    }
  }
}
console.log(sampled,'sword frames passed')

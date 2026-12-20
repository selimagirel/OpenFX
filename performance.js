import {motion,hits,phaseAt} from './motion.js'
const onyx=new Image()
onyx.src=new URL('./onyx.png',import.meta.url).href
await onyx.decode()
const layer=document.createElement('canvas')
layer.width=192
layer.height=128
const paint=layer.getContext('2d')
paint.imageSmoothingEnabled=false

export function scene(canvas,fx,id,time,state){
  const c=canvas.getContext('2d'),i=id-10,t=phaseAt(id,time,state)
  const pose=motion(i,t)
  paint.clearRect(0,0,192,128)
  function actor(p,alpha=1){
    const n=i*60+p.frame
    paint.globalAlpha=alpha
    paint.drawImage(onyx,n%20*80,Math.floor(n/20)*80,80,80,56+p.x,p.y-4,80,80)
    paint.globalAlpha=1
  }
  if((i===1||i===8)&&t>.24&&t<.76){
    actor(motion(i,t-.14),.12)
    actor(motion(i,t-.075),.25)
  }
  const front=[1,4,8].includes(i)
  if(!front)actor(pose)
  const factor=2*Math.round(fx.width*(1-state.scale)/2)/fx.width
  const ax=i===1?pose.x:pose.gx,ay=i===4?30:pose.gy
  paint.save()
  paint.translate(96+Math.round(factor*ax),64+Math.round(factor*ay))
  if(state.flip)paint.scale(-1,1)
  paint.drawImage(fx,-64,-64,128,128)
  paint.restore()
  if(front)actor(pose)
  c.save()
  c.imageSmoothingEnabled=false
  c.clearRect(0,0,192,128)
  if(state.flip){c.translate(192,0);c.scale(-1,1)}
  // Ground contact only. Keep the selected backdrop visible.
  c.fillStyle='#80779440'
  c.fillRect(6,94,180,1)
  c.fillStyle='#08061799'
  c.fillRect(81+pose.x,93,30,2)
  c.drawImage(layer,0,0)
  c.restore()
}

export function contactFrame(id,state){
  if(id<10)return -1
  return Math.round((state.count-1)*hits[id-10]**(1/state.timing))
}

import {grips} from './anchors.js'
export const hits=[.37,.55,.46,.39,.41,.62,.67,.47,.46,.5]
export function motion(id,t){
  const frame=Math.round(59*t)
  const [hx,hy,ox,oy]=grips[id][frame]
  const ramp=(a,b)=>{
    const u=Math.min(1,Math.max(0,(t-a)/(b-a)))
    return u*u*(3-2*u)
  }
  let x=-40,y=30
  if(id===1||id===8)x=-43+Math.round((id===1?82:60)*ramp(.18,.72))
  if(id===4){
    x=-12
    y-=Math.round(27*(ramp(.09,.25)-ramp(.27,.41)))
  }
  if(id===7)x=-28
  return {x,y,gx:x+hx,gy:y+hy,ox:x+ox,oy:y+oy,frame}
}
// Retiming pins contact to a real frame, including short clips.
export function phaseAt(i,time,state){
  if(i<10)return time
  const hit=hits[i-10], n=state.count-1, raw=hit**(1/state.timing)
  const key=Math.max(1,Math.min(n-1,Math.round(raw*n)))/n
  if(Math.abs(time-key)<1e-8)return hit
  const warped=time<key?time*raw/key:raw+(time-key)*(1-raw)/(1-key)
  return warped**state.timing
}

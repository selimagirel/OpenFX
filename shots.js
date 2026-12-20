// Shared timeline in logical pixels. Flight stays on the release axis during recoil.
export function discharge(p, distance, kind, {dot,line,disc,haze,rnd,density,dx=0,dy=0}){
  if(p<0||p>=1)return
  const {min,max,sin,cos,PI,round}=Math
  const plasma=kind==='pulse'||kind==='beam', spread=kind==='scatter'
  const cap=a=>min(1,max(0,a)),cool=a=>1-cap(a)
  const travel=cap(p/.22),head=distance*travel,impact=(p-.22)/.68
  const heat=cool(p/.23)**1.45
  // A few shaded, rising smoke curls rather than a stationary cloud.
  if(!plasma)for(let j=0;j<10*density;j++){
    const q=cap((p-.05-rnd(32+j)*.19)*1.38)
    if(q<=0||q>=1)continue
    const u=4+9*rnd(j)+q*6+4*sin(q*6+j*.9)
    const v=-q*(12+10*rnd(62+j))+2*cos(j+q*4)
    const a=sin(PI*q)*.48,r=1+q*(1+rnd(91+j)*3)
    disc(u,v,r,'#6f697c',a,r*.78)
    disc(u-1,v-r*.4,r*.76,'#b4abc1',a*.65,r*.53)
    dot(u-1,v-r,4,.5,a*.42)
  }
  if(heat>0){
    haze(5+dx,dy,19,2,heat*.87)
    haze(4+dx,dy,9,4,heat)
    const rays=plasma?[0,-.75,.75]:spread?[0,.25,-.3,.54,-.63,1,-1.1]:[0,.35,-.46,.98,-1.1]
    rays.forEach((a,j)=>{
      const len=(j?6+rnd(200+j)*10:kind==='heavy'?28:21)*heat
      for(let k=0;k<len;k++){
        const x=dx+k*cos(a),y=dy+k*sin(a)
        const taper=1-k/len
        const w=round(heat*taper*(j?1.2:3.2)*(.72+.42*rnd(300+k)))
        for(let m=-w;m<=w;m++)dot(x,y+m,Math.abs(m)<w*.65?5:m===0?4:2,.5,min(1,heat*3))
      }
    })
  }
  if(plasma&&p<.39){
    for(let j=0;j<64;j++){
      const a=j*PI/32,r=3+p*29
      if(sin(3*a+p*8)<p*3-.8)continue
      dot(dx+4+p*24+cos(a)*r*.45,dy+sin(a)*r,j%7?3:5,.5,cool(p/.39))
    }
  }
  // Short broken streaks cool out behind the projectile.
  if(p<.37)for(let j=0;j<9*density;j++){
    const x=distance*rnd(j+81),age=p-.22*x/distance
    if(age<=0||age>.14)continue
    const y=(j%2?-1:1)*(1+age*30*rnd(j))
    line(x,y,x+2,y,3,.5,.73*(1-age/.14))
  }
  const tail=cap((p-(kind==='beam'?.3:.115))/.22)*distance
  for(let i=0;i<(spread?5:1);i++){
    const y=i?Math.sin(i*2.5)*travel*10:0
    for(let x=round(tail);x<head;x++){
      const q=(x-tail)/max(1,head-tail)
      if(q<.3&&rnd(x+90)>.56)continue
      const v=y*x/max(head,1)
      dot(x,v,q>.78?5:q>.43?4:2,.5,i?.78:1)
      if(!i&&q>.54){
        dot(x,v-1,3,.5,.65*q)
        dot(x,v+1,2,.5,.74*q)
        if(x%5===0)haze(x,v,9,2,.46*q, .58)
      }
      if(plasma&&x%3===0)dot(x,v+round(3*sin(.34*x+p*32)),3,.5,.75)
    }
  }
  if(impact>=0&&impact<.35&&plasma){
    const radius=2+impact*32
    for(let k=0;k<48;k++){
      if((k+round(impact*48))%12>7)continue
      dot(distance+cos(k*PI/24)*radius,sin(k*PI/24)*radius,4,.5,1-impact/.35)
    }
  }
  if(impact>=0&&impact<1){
    const h=cool(impact*4),x=distance
    haze(x,0,18,3,h*.93)
    if(h){
      disc(x,0,4*h,5)
      for(let j=0;j<7;j++){
        const a=j*.898+.22,r=(j%2?7:12)*h
        line(x,0,x+cos(a)*r,sin(a)*r,4+j%2,.5,h)
      }
    }
    for(let i=0;i<23*density;i++){
      const q=cap((impact-rnd(i+4)*.09)*(1.1+rnd(i+82)*.8))
      if(!q||q>=1)continue
      const angle=PI+(rnd(i+401)-.5)*3.45,r=8+16*rnd(i+6)
      const path=u=>[x+cos(angle)*r*u*(2-u),sin(angle)*r*u*(2-u)+6*u*u]
      const pos=path(q)
      line(...path(max(0,q-.11)),...pos,q<.3?4:2,.5,1-q)
      dot(...pos,q<.42?5:3,.5,1-q*q)
    }
  }
  for(let i=0;i<12*density;i++){
    const u=cap((p-rnd(i)*.075)*(1.8+1.2*rnd(i+26)))
    if(!u||u===1)continue
    const a=(rnd(51+i)-.5)*1.6,d=(9+25*rnd(i+19))*u*(2-u)
    const x=d*cos(a),y=d*sin(a)+4*u*u
    line(x-3*(1-u),y-2*a*(1-u),x,y,u<.38?4:2,.5,1-u)
  }
}

import {motion,hits} from './motion.js'
export const attacks = [
 ['Samurai Slash','Quickdraw','540f45 b31a56 ff2954 ff847b ffd9ac ffffff',.44],
 ['Dash','Movement','182b73 1156b4 139ee1 13faff adfff6 ffffff',.48],
 ['Sword Slash','Longsword','351175 6523dc aa5bff e5afff ffd46a ffffff',.46],
 ['Gunshot','Ballistic','482245 994344 ff7335 ffc037 fff59b ffffff',.29],
 ['Ground Pound','Impact','412137 913d32 d57938 ffb933 fff998 ffffff',.52],
 ['Arrow Shot','Archery','10414c 087b69 2ac778 acff77 fff09a ffffff',.5],
 ['Fireball','Projectile','660d49 c61035 ff4721 ffa020 fff877 ffffff',.52],
 ['Fire Fist','Melee','591549 a91248 ff4433 ff9540 fff066 ffffff',.53],
 ['Dash Strike','Piercing','370c64 821ec4 ef31d6 ff85d2 fff3ae ffffff',.47],
 ['Boomerang','Returning','133779 107496 29dedb 97fff1 ffba39 ffffff',.47],
]
const {sin,cos,PI,abs,max,min,exp}=Math,T=2*PI
export function attack(id,t,{dot,line,disc,haze,arc,rnd,density,s,smooth,out,sat}){
  const {gx:x,gy:y,x:root}=motion(id,t)
  const rise=(a,b)=>smooth((t-a)/(b-a))
  // Single logical pixel edges, with offset shadows and broken highlights.
  function thread(path,k,a=1,skip=0,join=false){
    const n=Math.ceil(140*s)
    let lastX,lastY
    for(let j=0;j<=n;j++){
      const u=j/n,[X,Y]=path(u)
      const ix=Math.floor(X*s),iy=Math.floor(Y*s)
      if(ix===lastX && iy===lastY)continue
      if(join&&lastX!==undefined&&max(abs(ix-lastX),abs(iy-lastY))>1){
        line((lastX+.5)/s,(lastY+.5)/s,X,Y,k,.5/s,a*(.2+.8*sin(PI*u)))
      }
      lastX=ix;lastY=iy
      if(!skip||j%skip>1)dot(X,Y,k,.48,a*(.2+.8*sin(PI*u)))
    }
  }
  function trace(path,k,power,r=6){
    for(let j=1;j<24;j++){
      const u=j/24
      haze(...path(u),r,k,power*sin(PI*u))
    }
  }
  function mist(X,Y,p,width){
    if(p<=0||p>=1)return
    for(let j=0;j<12*density;j++){
      const q=sat((p-.15*rnd(j))*1.25)
      const r=(2+5*rnd(j+37))*Math.sqrt(q)
      const U=X+(rnd(j+57)-.5)*width*out(q),V=Y-q*(5+14*rnd(j+21))
      const opacity=sin(q*PI)*.3
      disc(U,V,r,0,opacity)
      disc(U,V-r*.3,r*.83,2,opacity*.51)
      disc(U-r*.22,V-r*.71,r*.42,4,opacity*.48,r*.18)
    }
  }
  function glint(u,v,r,k=5){
    if(r<.5)return
    haze(u,v,18,k-3,.47)
    haze(u,v,6,k-2,1.05)
    line(u-r,v,u+r,v,k)
    line(u,v-r*.64,u,v+r*.64,k)
    if(r>5)disc(u,v,1.45,k)
  }
  function scatter(u,v,q,r,n=32,gravity=5){
    if(q<=0||q>=1)return
    for(let j=0;j<n*density;j++){
      const p=sat((q-.12*rnd(j))*(1.06+.49*rnd(j+65)))
      if(!p||p===1)continue
      const a=T*rnd(j+24),speed=r*(.42+.57*rnd(j+77))
      const path=f=>{
        const d=speed*(1-(1-f)**2.8)
        const h=v+sin(a)*d+gravity*f*f
        return [u+cos(a)*d,h>29 ? 29-(h-29)*.42 : h]
      }
      const [X,Y]=path(p),tail=path(max(0,p-.089))
      const fade=1-smooth((p-.48)/.52)
      line(...tail,X,Y,1+j%2,.45,fade*.84)
      dot(X,Y,3+j%3,.5,fade)
      haze(X,Y,3.4,2,fade*.63)
    }
  }
  function steel(angle,len){
    const at=(d,h=0)=>[x+cos(angle)*d-sin(angle)*h,y+sin(angle)*d+cos(angle)*h]
    // Test each pixel centre in blade coordinates. Forward-stepping the
    // cross sections left unpainted cells whenever the angle changed.
    const [tx,ty]=at(len),ca=cos(angle),sa=sin(angle)
    for(let j=Math.floor((min(y,ty)-3)*s);j<=Math.ceil((max(y,ty)+3)*s);j++){
      for(let i=Math.floor((min(x,tx)-3)*s);i<=Math.ceil((max(x,tx)+3)*s);i++){
        const X=(i+.5)/s,Y=(j+.5)/s,dx=X-x,dy=Y-y
        const d=dx*ca+dy*sa,h=dy*ca-dx*sa
        const w=max(.56/s,min(2.1,(len-d)*.26))
        if(d>=0&&d<=len&&abs(h)<=w)dot(X,Y,h<0?5:h<w*.55?3:1,.5/s)
      }
    }
    line(x,y,tx,ty,5,.5/s)
    for(const side of [-1,1]){
      line(...at(1),...at(3,5*side),4)
      line(...at(3,5*side),...at(6,6*side),4)
    }
    dot(...at(3),2,1.3)
    return at(len)
  }
  if(id===0){
    // Drawing cut: a crossing pair of fine red filaments.
    const q=rise(.24,.4),a=.64-1.22*q+.89*rise(.59,.9)
    const tip=steel(a,31)
    if(t<.26)glint(...tip,5*rise(.08,.24))
    const fade=1-rise(.43,.71)
    if(q)trace(u=>[-49+99*u*q,22-49*u*q+4*sin(u*q*PI)],2,.68*fade,11)
    if(q)for(let j=-2;j<=2;j++){
      thread(u=>{
        const v=u*q
        return [-49+99*v,22-49*v+(j*1.5+4)*sin(PI*v)]
      },[1,2,5,3,1][j+2],fade*(j? .66:1),abs(j)===2?5:0)
    }
    // Split the severed edge into delayed, falling flecks.
    for(let j=0;j<28*density;j++){
      const u=rnd(j+73),age=sat((t-.27-.15*u)*2.55)
      if(!age||age===1)continue
      const X=99*u-49+age*8
      const Y=22-49*u+4*sin(PI*u)-age*24*rnd(j)+18*age*age
      line(X,Y,X-2,Y+.8,2+j%3,.48,1-age)
      haze(X,Y,3,2,.4*(1-age))
    }
    const p=sat((t-.37)/.57)
    if(p){
      arc(3,0,26*out(p*2),4*out(p*2),4,-1.13,t*9,4.2,.5,1-p)
      scatter(3,0,p,34)
      glint(3,0,13*(1-p)**5)
    }
  }
  if(id===1||id===8){
    const cut=id===8,q=rise(.14,.71),power=rise(.12,.28)*(1-rise(.52,.81))
    for(let j=0;j<4;j++){
      const u=sat((t-.13-j*.08)*2.1),r=sin(PI*u)*21
      if(r>.2){
        const X=-32+j*15+u*16
        arc(X,4,r*.29,r,2,-.25,u*6,4.5,.5,1-u)
        arc(X+1,4,r*.29,r,4,-.25,u*6+.2,1.6,.5,1-u)
      }
    }
    haze(root,28,26,2,power*.57,.21)
    mist(root-16,28,sat((t-.21)/.52),26)
    for(let j=0;j<23*density;j++){
      const h=rnd(j+9)*38-19,front=root-3-rnd(j)*12
      const len=max(0,min(56+front,(12+32*rnd(j+31))*power))
      if(len>1)thread(u=>[front-u*len,6+h+u*2*sin(q*9+j)],j%4+1,power)
    }
    for(let j=0;j<17*density;j++){
      const u=sat((t-.16-rnd(j)*.45)*3.8)
      if(!u||u===1)continue
      const X=root-8-u*18,Y=28-sin(u*PI)*(3+9*rnd(j+31))
      if(X>-60)line(X,Y,X+4*(1-u),Y-1,j%2+2,.5,1-u)
    }
    if(cut){
      const tip=steel(.46-.62*rise(.09,.37)+.61*rise(.55,.88),22)
      const z=sat((t-.46)/.44)
      if(t>.29 && power)thread(u=>[-48+(tip[0]+48)*u,tip[1]+4*sin(u*PI)],5,power)
      const impact=motion(id,.46)
      haze(impact.gx+22,impact.gy-3,23,2,exp(-abs(t-.46)*22))
      const ix=impact.gx+22,iy=impact.gy-3
      scatter(ix,iy,z,29)
      if(z>0 && z<1)for(const d of [-1,1]){
        const l=out(z*3)*20
        line(ix,iy,ix+d*l*.43,iy-d*l,3,.5,(1-z)**3)
        dot(ix+d*l*.43,iy-d*l,5,.5,1-z)
      }
      glint(...tip,7*power)
    }else scatter(-31,22,sat((t-.21)/.57),21,16)
  }
  if(id===2){
    const hit=hits[id],length=35
    const ease=(u,a,b)=>smooth((u-a)/(b-a))
    const angle=u=>.48-1.81*ease(u,.02,.29)+1.53*ease(u,.31,.505)+.28*ease(u,.6,.95)
    const tip=steel(angle(t),length)
    const charge=rise(.02,.29)*(1-rise(.30,.39))
    if(charge){
      arc(...tip,7*charge,2*charge,4,-.4,t*13,4.8)
      glint(...tip,4*charge)
    }
    // Follow the actual sampled wrist until impact. The energy wave is
    // released from the contact tip, independent of the recovering hand.
    if(t>.31&&t<hit+.13){
      const weight=rise(.31,.39)*(1-rise(hit,hit+.13))
      for(let j=0;j<6;j++){
        const path=u=>{
          const at=max(.31,min(t,hit)-(1-u)*.125)
          const wrist=motion(id,at),d=length-j*.65*sin(PI*u)
          return [wrist.gx+cos(angle(at))*d,wrist.gy+sin(angle(at))*d]
        }
        thread(path,[5,3,2,2,1,0][j],weight,0,true)
        if(!j)trace(path,2,.22*weight,6)
      }
    }
    const p=sat((t-hit)/.45)
    if(t>=hit&&p<1){
      const wrist=motion(id,hit),A=angle(hit),travel=out(p)
      const R=17+10*travel
      const X=wrist.gx+cos(A)*length-17+(45-wrist.gx-cos(A)*length)*travel
      const Y=wrist.gy+sin(A)*length
      const spread=smooth(p*4.7)
      const head=.12+1.34*spread,tail=-.14-1.82*spread+3.42*smooth((p-.37)/.66)
      const energy=1-smooth((p-.32)/.68)
      trace(u=>[X+R*cos(tail+(head-tail)*u),Y+R*sin(tail+(head-tail)*u)],2,energy*.32,10)
      for(let j=0;j<9;j++){
        const path=u=>{
          const f=tail+(head-tail)*u,r=R-j*.72*sin(PI*u)**.72*energy
          return [X+r*cos(f),Y+r*sin(f)]
        }
        thread(path,[4,5,5,3,2,2,1,1,0][j],energy,j>5?6:0)
      }
      arc(X,Y,R+3,R+3,3,0,tail+.2,head-tail,.5,energy*.63)
      arc(X,Y,R-6,R-6,3,0,tail+.1,head-tail,.45,energy*.68*spread)
      glint(X+R*cos(head),Y+R*sin(head),7*energy)
      // Rim chips peel away from the leading edge, carrying its tangent.
      for(let j=0;j<72*density;j++){
        const age=sat((p-.13-rnd(j)*.42)*2.3)
        if(!age||age===1)continue
        const f=-1.84+3.25*rnd(j+83)+age*.26
        const radius=R+age*min(9,4+7*rnd(j+51))
        const u=X+radius*cos(f),v=Y+radius*sin(f)
        if(u>60)continue
        dot(u,v,j%3+2,.5,1-age)
        if(j%4===0)line(u,v,u+2*sin(f),v-2*cos(f),4,.5,1-age)
      }
      for(let j=0;j<8;j++){
        const f=tail+(head-tail)*(j+.5)/8
        const u=X+(R-2)*cos(f),v=Y+(R-2)*sin(f)
        line(u,v,u-3*cos(f+.5),v-3*sin(f+.5),4,.48,.75*energy)
      }
      scatter(wrist.gx+cos(A)*length,Y,p,32,45)
    }
  }
  if(id===3){
    const q=sat((t-.25)/.14),p=sat((t-.25)/.55)
    const kick=rise(.25,.32)-rise(.32,.53),a=.49*(1-rise(0,.2)+rise(.66,.97))-.31*kick
    const u=x+13*cos(a),v=y-3+13*sin(a)
    line(x,y-2,u,v,0,2)
    line(x,y-3,u,v-1,3)
    line(x+2,y-1,u,v+1,1)
    if(t<.25)return
    const fire=motion(id,.25),muzzle=fire.gx+13,axis=fire.gy-3
    const heat=1-smooth(p*3.6)
    mist(muzzle+6,axis,p,19)
    haze(u+7,v,21,2,heat*.79)
    haze(44,axis,16,3,exp(-abs(t-.39)*34))
    if(heat){
      for(let j=0;j<8;j++){
        const f=(rnd(j)-.5)*1.5,l=(9+11*rnd(j+4))*heat
        line(u,v,u+l*cos(f),v+l*sin(f),j%3+2,.5,heat)
      }
      glint(u,v,7*heat)
    }
    if(q<1){
      const X=muzzle+(44-muzzle)*q
      line(max(muzzle,X-13),axis,X,axis,3)
      line(max(muzzle,X-5),axis,X,axis,5)
    }else{
      scatter(44,axis,(t-.39)*2,16,21)
      glint(44,axis,8*(1-rise(.39,.49)))
    }
    for(let j=0;j<7*density;j++){
      const h=p*18*rnd(j+7)
      disc(muzzle+p*16+sin(j+h)*2,axis-h,1+p*2,3,.24*(1-p))
    }
    const U=fire.gx-19*p,V=axis+24*p-23*sin(p*PI)
    const cu=U+4*cos(p*16),cv=V+4*sin(p*16)
    line(U,V,cu,cv,1,1,1-p)
    line(U,V,cu,cv,4,.5,1-p)
    dot(cu,cv,3,.75,1-p)
  }
  if(id===4){
    const p=sat((t-.41)/.59)
    if(t<.41){
      for(let j=0;j<5;j++){
        const X=x+3*j-6
        line(X,y,X-2,y-15*rnd(j),j%3+2,.48,rise(.12,.3))
      }
      arc(-4,30,18,3,2,0,t*10,4,.48,1-t)
      return
    }
    const r=54*out(p*1.6)
    haze(0,28,54,2,.83*(1-p),.33)
    for(const d of [-1,1])mist(d*r*.69,29,p,17)
    arc(0,29,r,r*.23,1,0,PI,PI,.48,1-p)
    arc(0,29,r,r*.23,4,0,0,PI,.48,1-p)
    arc(0,29,r*.91,r*.19,2,0,0,T,.48,1-p)
    for(let j=0;j<11;j++){
      const a=j*2.4
      thread(u=>[r*u*cos(a)+2*sin(u*16+j)*u,29+.34*r*u*sin(a)],j%3+1,1-p)
    }
    for(let j=0;j<24*density;j++){
      const age=p*(1.25+.67*rnd(j+50)),b=age>1
      const X=(rnd(j)-.5)*99*out(p),Y=28-(b?.23:1)*abs(sin(PI*age))*(6+29*rnd(j+8))
      dot(X,Y,0,1.4,1-p)
      dot(X+cos(age*12),Y-1,3,.6,1-p)
      line(X,Y,X*(.82+p*.18),Y+7*(1-p),1,.5,1-p)
    }
    for(const d of [-1,1]){
      for(let j=0;j<6;j++){
        const l=out(p*2)*(18+5*j)
        const v=27-(1-p)*(4+18*rnd(j))
        thread(f=>[d*l*f,29+(v-29)*f*f+1.6*sin(f*PI*3)],j%3+1,(1-p)**2)
      }
    }
    glint(0,28,23*(1-p)**5)
  }
  if(id===5){
    const release=.4,flight=sat((t-release)/.22)
    const hand=motion(id,t),loose=motion(id,release)
    const pull=rise(.16,.34)*(1-rise(.4,.46))
    const rebound=t<release?0:sin((t-release)*102)*exp(-(t-release)*26)*3
    const grip=rise(.06,.16)
    const nock=t<release?x-6+(hand.ox-x+6)*grip:x-6+(loose.ox-loose.gx+6)*exp(-90*(t-release))+rebound
    const level=t<release?y+(hand.oy-y)*grip:y+(loose.oy-loose.gy)*exp(-80*(t-release))
    // Recurved limbs, horn tips and a highlighted belly.
    for(const d of [-1,1]){
      const h=d*(19-2*pull),limb=u=>[x-6*u*u+1.6*sin(u*PI)-pull*sin(u*PI),y+h*u]
      thread(u=>{const [a,b]=limb(u);return [a-1,b]},0)
      thread(limb,4)
      line(x-6,y+h,nock,level,3,.5,.6)
      line(x-6,y+h,x-5,y+h+d*2,2)
      dot(x-6,y+h,5)
    }
    line(x,y-2,x,y+2,1,1)
    // The projectile starts at the last draw pose, independent of recovery.
    if(t<.1)return
    const start=t<release?nock:loose.ox
    const tx=start+29+(46-start-29)*flight
    const ty=t<release?y:loose.gy-2*sin(PI*flight)
    const slope=t<release?(y-level)/29:((loose.gy-loose.oy)/29)*(1-flight)-.06*sin(T*flight)
    const tilt=slope
    const fade=1-rise(.63,.78)
    if(t>=.62){
      scatter(46,ty,(t-.62)*3,14,22)
      glint(46,ty,6*(1-rise(.62,.72)))
    }
    if(!fade)return
    const point=(r,h=0)=>[tx-r,ty-r*tilt+h]
    // Linen binding, a dark spine and alternating vane highlights.
    line(...point(29),...point(0),4,.48,fade)
    line(...point(23,1),...point(7,1),0,.45,.65*fade)
    for(let r=6;r<10;r++)dot(...point(r),r%2?1:3,.5,fade)
    for(const d of [-1,1]){
      const flutter=flight>0?sin(flight*18+d):0
      for(let j=0;j<6;j++){
        const height=d*(1+(j>2?1:0)+flutter*.6)
        dot(...point(23+j,height),j%3===0?4:d<0?3:2,.5,fade)
      }
      line(...point(6,d*2),...point(0),d<0?5:2,.5,fade)
      dot(...point(4,d),3,.5,fade)
    }
    line(...point(5),...point(0),5,.5,fade)
    if(flight>0&&flight<1){
      thread(u=>point(30+u*min(16,flight*44)),3,.58)
      haze(tx,ty,8,3,.6)
      const trail=f=>point(5+32*f,sin(PI*f)*sin(7*f+flight*8)*2)
      trace(trail,2,.18)
      thread(trail,3,.62,5)
      for(let j=0;j<15*density;j++){
        const q=(flight+rnd(j))%1
        dot(...point(9+29*q,(rnd(j+31)-.5)*10*q),3+j%2,.5,1-q)
      }
    }
  }
  if(id===6||id===7){
    const fist=id===7,q=rise(.35,.67),p=sat((t-(fist?.47:.67))/.33)
    const launch=motion(id,.35)
    const X=fist?x+7:t<.35?x+5:launch.gx+5+(34-launch.gx)*q
    const Y=fist?y:t<.35?y:launch.gy*(1-q)-3*q-6*sin(PI*q)
    if(!p||(fist && t<.69)){
      const length=min(X+58,fist?13:5+37*q)
      for(let j=0;j<10;j++){
        const d=(rnd(j)-.5)*13
        thread(u=>[X-u*length*(.42+.58*rnd(j+7)),Y+d+u*(4*sin(u*8+j-t*20)-4)],1+j%3,.81)
      }
      haze(X,Y,23,2,.69)
      haze(X,Y,9,3,.63)
      haze(X,29,20,1,.39,.24)
      if(!fist && q>.1)mist(X-13,Y+.5,q,22)
      if(!fist && q>.06){
        for(let j=0;j<22*density;j++){
          const u=(t*2+rnd(j))%1
          dot(X-length*u,Y+sin(j*5+u*3)*(6+u*6),2+j%3,.5,1-u)
        }
      }
      if(fist){
        for(let j=0;j<4;j++){
          const v=Y+j*3-5,u=X-abs(j-1)
          line(u-7,v,u+3,v,1,1.22)
          line(u-6,v-1,u+3,v-1,3)
          dot(u+3,v-1,5)
        }
        line(X-6,Y+5,X+1,Y+1,2,1)
        line(X-6,Y+4,X+1,Y,4)
      }else{
        // Asymmetric curls peel back into a cooler wake.
        const r=3+4*rise(0,.32)
        for(let j=0;j<7;j++){
          const a=j*T/7+t*12
          const path=u=>[X+r*cos(a+u*1.7)*(1+u*.43)-u*(6+12*q),Y+r*sin(a+u*1.7)-4*u*u]
          thread(path,1+j%3,.83)
        }
        for(let j=0;j<4;j++){
          const size=r-j*1.45
          if(size<=0)continue
          for(let h=-Math.floor(size);h<=size;h++){
            const span=Math.sqrt(size*size-h*h)
            const edge=span*(.98+.26*sin(31*t+h*1.4+j))
            line(X+j*.6-edge,Y+h,X+j*.6+span*.88,Y+h,j+1)
          }
        }
        arc(X,Y,r,r,4,0,-1.3,2.1)
        glint(X+2,Y,3)
      }
    }
    if(p){
      const u=fist?motion(id,.47).gx+10:39,r=(fist?19:16)*out(p)
      mist(u,-2,p,20)
      for(let j=0;j<9;j++){
        const a=j*2.4,age=sat(p*(1+.55*rnd(j)))
        const R=out(age)*(8+8*rnd(j+75))
        const U=u+R*cos(a),V=-3+R*sin(a)-age*age*9
        const w=sin(PI*age)*(2+3*rnd(j+39))
        disc(U,V,w,1,.64*(1-age))
        arc(U,V,w,w,3,a,0,2.6,.5,(1-age)**2)
      }
      haze(u,-3,22,2,(1-p)**2)
      arc(u,-3,r*(fist?.3:1),r,3,0,p*9,4.9,.48,1-p)
      glint(u,-3,9*(1-p)**4)
      scatter(u,-3,p,fist?24:18,36)
    }
  }
  if(id===9){
    const q=rise(.25,.83),theta=q*T
    const launch=motion(id,.25),catcher=motion(id,.83)
    const origin=q===0||q===1?x:launch.gx+(catcher.gx-launch.gx)*q
    const height=q===0||q===1?y:launch.gy+(catcher.gy-launch.gy)*q
    const X=origin+30-30*cos(theta),Y=height-18*sin(theta)
    const path=f=>[origin+30-30*cos(f),height-18*sin(f)]
    const wake=rise(.25,.35)*(1-rise(.72,.83))
    if(wake){
      trace(u=>path(theta-min(theta,1.7)*(1-u)),2,.29*wake)
      thread(u=>path(theta-min(theta,1.7)*(1-u)),2,.56*wake)
      thread(u=>{
        const [a,b]=path(theta-min(theta,2)*(1-u))
        return [a,b+3*sin(PI*u)]
      },4,.48*wake,5)
    }
    for(let d of [-1,1]){
      const a=q*T*4+d*1.13-.65
      const blade=(u,h)=>{
        const v=3*sin(u*PI)*d+h*sin(PI*u)**.55
        return [X+u*13*cos(a)-v*sin(a),Y+u*13*sin(a)+v*cos(a)]
      }
      for(let j=-2;j<=2;j++)thread(u=>blade(u,j),[0,1,3,5,4][j+2])
      if(wake)arc(X,Y,13,13,3,0,a-1.34,1.3,.48,.67*wake)
      dot(...blade(.87,0),4)
    }
    haze(X,Y,11,2,.49*wake)
    disc(X,Y,2,4)
    dot(X,Y,1,1)
    if(t>.82){
      glint(x,y,5*(1-rise(.83,.91)))
      scatter(catcher.gx,catcher.gy,sat((t-.83)*6),11,12)
    }
    scatter(39,-3,sat((t-.5)*3),16)
  }
}

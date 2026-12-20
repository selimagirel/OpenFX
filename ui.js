export const alphabet=[
 '0e11131519110e','040c040404040e','0e11010204081f','1e01010e01011e','02060a121f0202',
 '1f10101e01011e','0e10101e11110e','1f010204080808','0e11110e11110e','0e11110f01010e',
 '0e11111f111111','1e11111e11111e','0f10101010100f','1e11111111111e','1f10101e10101f',
 '1f10101e101010','0f10101711110f','1111111f111111','0e04040404040e','0702020212120c',
 '11121418141211','1010101010101f','111b1515111111','11191513111111','0e11111111110e',
 '1e11111e101010','0e11111115120d','1e11111e141211','0f10100e01011e','1f040404040404',
 '1111111111110e','11111111110a04','1111111515150a','11110a040a1111','11110a04040404','1f01020408101f',
 '0004041f040400','0000001f000000','00000000000606'
 ]
import {materials} from './gui.js'
import {widgets,drawWidget} from './hud.js'
import {lighting} from './radiance.js'
const gold='281335 762b28 c86a19 ffb92c fff18d fffff6'
const rose='240f2c 641338 bf2046 ff435e ff9b81 fff7e5'
const aqua='101533 1f346c 106ea3 19d5c6 9effde ffffff'
const violet='180e31 372163 6834b9 b066ff f4b2ff ffffff'
const ice='0d132c 1f3560 417dd2 57c6ff b2f9ff ffffff'
export const hud=[
 ['Coin Collect','Loot',gold,.37,'120'],
 ['Score Multiplier','Score',violet,.52,'5'],
 ['Heart Restore','Health',rose,.56],
 ['Heart Break','Health',rose,.47],
 ['Scanline Shimmer','Button',aqua,.5,'PLAY'],
 ['Marching Brackets','Focus',gold,.38],
 ['Glitch Press','Button',violet,.46,'START'],
 ['Charge Fill','Meter',aqua,.61],
 ['Ghost Drain','Health',rose,.48],
 ['Overcharge Boil','Meter',aqua,.62],
 ['Low Health','Overlay',rose,.48],
 ['Odometer Snap','Score',ice,.55,'5000'],
 ['Crit Starburst','Combat',gold,.36,'248'],
 ['Shield Crack','Armor',ice,.49],
 ['Combo Flame','Score','300e41 831752 df3035 ff8522 fff17b ffffff',.78,'9'],
 ['Cooldown Wipe','Ability',ice,.58],
 ['Coin Glint','Loot',gold,.36],
 ['Rarity Pillar','Loot',violet,.51],
 ['Badge Stamp','Reward',gold,.42,'NEW'],
 ['CRT Boot','Panel',aqua,.19,'ONLINE'],
 ['Diamond Wipe','Transition',violet,.31],
 ['Dissolve Burn','Transition','200f32 48205b 9e3146 ff6039 ffd55d ffffff',.46],
 ...widgets
]
const chars='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ+-.'
const {round:R,floor:F,sin,cos,abs,min,max,PI}=Math,T=2*PI
const clamp=n=>max(0,min(1,n)),ease=n=>clamp(n)**2*(3-2*clamp(n))
const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
const buffer=document.createElement('canvas')
buffer.width=buffer.height=128
const c=buffer.getContext('2d',{willReadFrequently:true})
export function renderUI(dest,id,t,opts){
 const M=materials(opts)
 const {colors:C,glow=1,seed=1,density=1}=opts
 const label=opts.label||hud[id][4]
 const rand=j=>{const f=sin(j*67.1+seed*54.12)*47651;return f-F(f)}
 const step=(a,b)=>ease((t-a)/(b-a))
 const phase=(n,i=0)=>(t*n+i)%1
 const {light,finish:finishLight}=lighting(c,C,glow)
 c.clearRect(0,0,128,128)
 const box=(x,y,w,h,k,a=1)=>{
   if(w<=0||h<=0||a<=0)return
   c.globalAlpha=min(1,a);c.fillStyle=typeof k==='string'?k:C[k]
   c.fillRect(R(x),R(y),R(w),R(h))
 }
 const px=(x,y,k,a)=>box(x,y,1,1,k,a)
 const shine=(x,y,r,k=3,p=.6)=>light(x-64,y-64,r,k,p)
 function ray(x,y,u,v,k,a=1){
   const n=max(1,R(max(abs(u-x),abs(v-y))))
   for(let i=0;i<=n;i++)px(x+(u-x)*i/n,y+(v-y)*i/n,k,a)
 }
 function spark(x,y,r,diag=false,k=5){
   if(r<.6)return
   shine(x,y,r*2.5)
   for(let d of [-1,1])ray(x-d*r,y-(diag?r:0),x+d*r,y+(diag?r:0),k)
   if(!diag)ray(x,y-r*1.25,x,y+r*1.25,k)
   if(r>=4)box(x-1,y-1,3,3,k)
 }
 function ring(x,y,r,k,a=1,ratio=1){
   if(r<1)return
   for(let j=0;j<T*r;j++)px(x+r*cos(j/r),y+ratio*r*sin(j/r),k,a)
 }
 function burst(x,y,q,r,n=18,fall=12){
   if(q<=0||q>=1)return
   for(let i=0;i<n*density;i++){
     const z=clamp((q-rand(i)*.16)*(1.1+.4*rand(i+20)))
     if(!z||z===1)continue
     const f=T*rand(i+70),l=r*(1-(1-z)**3)*(.5+.5*rand(i+27))
     const u=x+l*cos(f),v=y+l*sin(f)+fall*z*z
     ray(u,v,u-cos(f)*7*(1-z)**3,v-sin(f)*7*(1-z)**3,2+i%3,1-z*z)
     if(i%4===0)spark(u,v,2*(1-z))
   }
 }
 function plate(x,y,w,h,k=2){
   w=R(w);h=R(h);x=R(x-w/2);y=R(y-h/2)
   const trim=k===4?M.Gold:M.Trim
   for(let i=0;i<h;i++){
     const edge=min(i,h-1-i),cut=max(0,3-edge)
     box(x+cut,y+i,w-2*cut,1,edge===0?M.Ink:edge===1?trim:edge===2?M.Ink:M.Panel)
   }
   box(x+2,y+2,w-4,h-4,M.Ink)
   box(x+3,y+3,w-6,h-6,M.Panel)
   box(x+3,y+3,w-6,F(h*.45)-3,M.Raised,.45)
   for(let d of [-1,1]){
     const u=d<0?x+1:x+w-2
     box(u,y+3,1,h-6,trim)
     for(const v of [y+2,y+h-3]){
       ray(u-d,v,u-3*d,v,trim)
       px(u-d,v,M.Gold)
       px(u-3*d,v+(v<y+h/2?2:-2),M.Trim)
     }
   }
   box(x+6,y+1,R(w*.25),1,M.Gold)
   box(x+w*.36,y+h-2,w*.28,1,M.Gold,.66)
 }
 // Narrow seven-row caps. Each character is a bit mask with chamfered corners.
 function text(value,x,y,z=2,k=5){
   const str=String(value),size=z>=5?3:z>=3?2:1
   const advance=size===1?(z===1?6:7):size*6
   const left=R(x-((str.length-1)*advance+5*size)/2),top=R(y-3.5*size)
   for(let pass=0;pass<2;pass++)for(let i=0;i<str.length;i++){
     const glyph=alphabet[chars.indexOf(str[i])]
     if(!glyph)continue
     for(let j=0;j<7;j++){
       const row=parseInt(glyph.slice(2*j,2*j+2),16)
       for(let h=0;h<5;h++)if(row&(16>>h)){
         const u=left+i*advance+h*size,v=top+j*size
         if(!pass){if(k!==M.Ink)box(u-1,v-1,size+2,size+3,M.Ink)}
         else{
           box(u,v,size,size,k===5?(j>4?M.Text:5):k)
           if(k===5&&size>1&&j===6)box(u,v+size-1,size,1,M.Trim)
         }
       }
     }
   }
 }
 function coin(x,y,r,angle){
   const w=max(1.3,r*abs(cos(angle)))
   for(let j=-r;j<=r;j++){
     const l=R(w*Math.sqrt(1-(j/(r+.35))**2))
     box(x-l-2,y+j,2*l+4,1,1)
     box(x-l,y+j,2*l+1,1,j<0?4:2)
     if(l>1&&abs(j)<r-1)box(x-l+1,y+j,l*2-1,1,j<-r*.3?2:3)
     if(l>3)px(x-l+2,y+j,4)
   }
   if(r>=10){
     for(let j=0;j<32;j++){
       const a=j*T/32
       px(x+(w-2)*cos(a),y+(r-2)*sin(a),j%2?2:5)
     }
     ring(x,y,r-4,2,.72)
   }
   if(w>3){
     const m=R(w*.3)
     for(let d of [-1,1]){
       ray(x,y-r*.53,x+d*m,y,d<0?5:2)
       ray(x,y+r*.53,x+d*m,y,d<0?4:1)
     }
   }
   shine(x,y,r*1.8,3,.28)
 }
 function heart(x,y,z,mode,q=0){
   const rows=[8,10,10,10,10,8,6,4,2]
   rows.forEach((w,j)=>{
     for(let i=-w/2;i<w/2;i++){
       if(j===0&&abs(i+.5)<2||j===1&&abs(i+.5)<.8)continue
       const side=i<(j%3===0?-1:0)?-1:1
       const edge=i===-w/2||i===w/2-1||j===0
       const k=edge?1:j===2&&i<=-2?5:j<3?4:j>5||i>=w/2-2?2:3
       const dx=mode==='split'?side*q*(11+j):0
       const dy=mode==='split'?q*q*41-q*11+side*i*q:0
       box(x+i*z+dx,y+(j-4)*z+dy,z,z,mode==='empty'?(edge?2:0):mode==='hit'?5:k,1-q*q)
     }
   })
 }
 function jewel(x,y,r,lit=true){
   for(let i=-r;i<=r;i++){
     const w=R((r-abs(i))*.74)
     box(x-w,y+i,2*w+1,1,i<0?4:2)
     box(x-w,y+i,w,1,i<0?3:1)
     box(x-R(w*.36),y+i,R(w*.68),1,i<0?5:3)
   }
   for(let d of [-1,1]){
     ray(x,y-r,x+d*r*.72,y,4)
     ray(x+d*r*.72,y,x,y+r,2)
     ray(x+d*r*.72,y,x,y+r*.32,3)
     ray(x+d*r*.29,y-r*.6,x,y+r*.32,4)
   }
   if(lit)shine(x,y,r*1.6,2,.44)
 }
 if(id>=22){
   drawWidget(id-22,t,opts,{box,px,ray,ring,text,coin,heart,jewel,plate,shine,spark,burst,step,rand,c,M})
   return finish()
 }
 if(id===0){
   const total=Number(label),landed=min(5,max(0,F((t-.46)*12.5+1)))
   const beat=landed?max(0,1-(t-.46-(landed-1)*.08)*18):0
   plate(81,27,80,22,3);coin(54,27,7,0)
   text(total+landed,88,27-beat*2,2)
   for(let i=0;i<5;i++){
     const q=clamp((t-.05-i*.08)/.41)
     if(q===1)continue
     const at=u=>[54+(i-2)*17*(1-u)+sin(PI*u)*(i-2)*6,94-67*u*u-12*sin(u*PI)-abs(i-2)*5*(1-u)]
     for(let j=1;j<7;j++)if(q>j*.02)px(...at(q-j*.02),4,1-j/7)
     coin(...at(q),7-i%2,q*10+i)
   }
   spark(59,20,6*beat);burst(54,27,(t-.78)*5,19)
 }
 if(id===1||id===14){
   const flame=id===14,tier=min(2,F(t*3)),value=flame?max(1,+label-2+tier):label
   const q=flame?phase(3):clamp((t-.09)*2.4),lift=flame?3*sin(PI*q):33*(1-q)**3
   if(flame){
     for(let j=0;j<32;j++){
       const x=33+j*2,h=R(22+9*sin(t*T*4+j*.68)+9*sin(j*.41+t*T*3)+5*rand(j))
       for(let k=0;k<h;k++){
         const u=x+3*sin(k*.25+t*T*2+j*.3),v=73-k
         box(u,v,2,1,min(5,1+tier+F(2*(1-k/h))),1-k/h*.65)
       }
     }
     for(let j=0;j<24*density;j++)px(31+rand(j)*66,61-42*phase(2,rand(j+8)),4)
   }else{
     for(let d of [-1,1])for(let j=0;j<6;j++){
       const x=64+d*(31+rand(j)*13),y=48+j*6
       ray(x,y,x+d*(6+9*sin(q*PI)),y-3,2+j%3)
     }
     burst(64,59,(t-.29)*1.6,48)
   }
   shine(64,60,46,flame?2:3,.65)
   const height=56+lift
   const center=64-10*String(value).length
   for(const d of [-1,1]){
     for(let b=-2;b<=2;b++)ray(center-6,height-6*d+b,center+6,height+6*d+b,0)
     for(let b=0;b<=1;b++)ray(center-6,height-6*d+b,center+6,height+6*d+b,5)
   }
   text(value,74,height,5)
   plate(64,83,52,15);text(flame?'COMBO':'SCORE',64,83,2)
   spark(85,44,5*sin(PI*q))
 }
 if(id===2||id===3){
   const loss=id===3,q=step(.35,.82)
   for(let j=0;j<3;j++)heart(32+j*32,65,2,j===2?'empty':'live')
   if(loss){
     heart(96,65,2,t<.24?'live':t<.31?'hit':'split',q)
     burst(96,65,(t-.31)*1.65,25)
   }else{
     const u=step(.08,.58),x=43+53*u,y=65-32*sin(u*PI)
     heart(x,y,2,'live');shine(x,y,21,3)
     burst(96,65,(t-.55)*2.3,24);spark(103,58,6*sin(u*PI))
     text('+1',96,44-12*step(.48,.92),2)
   }
 }
 if([4,6,19].includes(id)){
   const crt=id===19,glitch=id===6
   const hit=glitch?step(.28,.4)-step(.49,.68):0
   const h=crt?1+41*(1-step(.25,.46)+step(.7,.86)):32
   const w=crt?2+98*(1-step(.49,.58)+step(.6,.69)):94
   const y=64+R(hit*3)
   if(crt&&h<6){box(64-w/2,64,w,1,5);shine(64,64,24);return finish()}
   plate(64,y,w,R(h),3)
   if(!crt&&!glitch){
     box(22,y-11,84,22,M.Trim)
     box(23,y-10,82,2,M.Gold)
     box(23,y+9,82,2,M.Health,.57)
   }
   if(!crt||h>22)text(label,64,y,min(3,F(82/(label.length*4))),!crt&&!glitch?M.Text:hit>.94?4:5)
   if(crt)for(let j=1;j<h-3;j+=3)box(18,64-h/2+j,92,1,3,.19)
   if(glitch&&hit){
     const data=c.getImageData(16,46,96,40)
     c.clearRect(12,46,104,40)
     for(let j=0;j<40;j+=4){
       const shift=R(hit*24*(rand(j+F(t*21))-.5))
       c.putImageData(data,16+shift,46,0,j,96,4)
       if(j%12===0)box(17+shift,46+j,94,1,5,hit)
     }
   }
   if(id===4){
     const a=R(t*144)-8
     for(let j=-13;j<=13;j++){
       const x=a-F(j*.6)
       for(let k=0;k<15;k++)if(x+k>=21&&x+k<=107)px(x+k,64+j,5,k<3?.91:k<10?.37:.14)
     }
     if(a>20&&a<104)spark(a,51,4)
   }
 }
 if(id===5||id===15){
   plate(64,64,44,44)
   for(let i=0;i<24;i++){
     const a=T*i/24
     px(64+17*cos(a),64+17*sin(a),2)
   }
   jewel(64,64,14)
   if(id===5){
     const d=R(32-10*step(.21,.32)+3*step(.32,.42)+7*step(.76,.95))
     for(let i of [-1,1])for(let j of [-1,1]){
       const x=64+d*i,y=64+d*j
       for(let k=0;k<3;k++){
         ray(x,y-k*j,x-11*i,y-k*j,4-k)
         ray(x-k*i,y,x-k*i,y-11*j,4-k)
       }
       px(x-5*i,y-5*j,5)
     }
     for(let k=0;k<4;k++)for(let j=-18;j<18;j++)if((j+20+F(24*t))%6<3){
       const a=k*PI/2;px(64+j*cos(a)-d*sin(a),64+d*cos(a)+j*sin(a),3)
     }
   }else{
     const q=clamp(t/.76)
     for(let j=-18;j<=18;j++)for(let i=-18;i<=18;i++)
       if((Math.atan2(i,-j)+T)%T>q*T)px(64+i,64+j,0,.87)
     if(q<1)ray(64,64,64+17*sin(q*T),64-17*cos(q*T),5)
     else{
       const p=(t-.76)/.24
       ring(64,64,21+p*21,4,1-p)
       spark(64,64,16*(1-p));burst(64,64,p,39)
     }
   }
 }
 if(id===7){
   const q=step(.04,.72)
   plate(64,64,32,78)
   for(let j=0;j<68;j++)for(let i=0;i<22;i++){
     const z=q*71-j
     if(z>0&&z*4>bayer[j%4*4+i%4])px(53+i,97-j,i<3?4:i>18?1:j%7===0?2:3)
   }
   for(let j=0;j<9;j++){
     box(79,35+j*7,j%2?3:6,1,4)
     box(54,34+j*7,19,1,0,.39)
   }
   for(let j=0;j<18*density;j++){
     const u=phase(2,rand(j))
     if(u<q)px(54+rand(j+77)*18,97-u*65,5)
   }
   box(53,97-q*67,22,1,5)
   if(t>.7){
     box(53,30,22,68,5,1-step(.72,.84))
     burst(64,34,(t-.7)/.3,30);shine(64,35,30)
   }
 }
 if(id===8||id===9){
   plate(64,65,104,20)
   const boil=id===9,fill=boil?94:94-56*step(.18,.25)
   box(17,60,94-56*step(.49,.86),10,5)
   for(let j=0;j<10;j++)box(17,60+j,fill,1,j===0?4:j<4?3:j<9?2:1)
   for(let j=1;j<10;j++)box(17+j*9,60,1,10,0,.35)
   if(boil){
     for(let i=0;i<94;i++)box(17+i,59+sin(i*.25+t*T*3),1,2,(i+F(t*65))%13<4?5:3)
     for(let j=0;j<34*density;j++){
       const q=phase(2,rand(j)),x=19+90*rand(j+52),y=67-28*q
       if(j%4===0)ring(x,y,2,4,1-q)
       else px(x,y,5,1-q)
     }
     shine(64,59,36,2,.35)
   }else{
     heart(24,46,1,'live');text('HP',39,46,1)
     burst(56,64,(t-.2)*2,23)
     if(t>.2&&t<.82)text('-56',92,47-step(.2,.76)*12,2)
   }
 }
 if(id===10||id===20||id===21){
   const pulse=.5+.5*cos(T*2*t)
   const amount=step(0,.49)-step(.51,1)
   for(let y=0;y<128;y++)for(let x=0;x<128;x++){
     if(id===10){
       const edge=(abs(x-63.5)/64)**4+(abs(y-63.5)/64)**4
       const q=edge*(.39+pulse*.61)
       if(q>.08&&q*13>bayer[y%4*4+x%4])px(x,y,q>1.32?3:q>.74?2:1,.89)
     }else if(id===20){
       const d=abs(x%16-7.5)+abs(y%16-7.5),l=amount*31-(x+y)*.052-d
       if(l>=0)px(x,y,l<1?5:l<3?3:l<5?2:0)
     }else{
       const d=Math.hypot(x-64,y-64)+9*rand(F(x/4)%16+16*(F(y/4)%16))+rand(x%64+y%64*64)*4
       const l=d-111*t
       if(l>0)px(x,y,l<1?5:l<3?4:l<5?3:l<8?2:0)
       else if(l>-13&&rand(x+128*y)>.978)px(x,y,3)
     }
   }
 }
 if(id===11){
   const digits=label.padStart(4,'0')
   plate(64,64,100,36)
   c.save();c.beginPath();c.rect(17,50,94,28);c.clip()
   for(let i=0;i<digits.length;i++){
     const age=t-.09*(digits.length-i-1),n=+digits[i],x=64+(i-(digits.length-1)/2)*18
     const f=step(.09*(digits.length-i-1),.09*(digits.length-i-1)+.39)
     const travel=R(3*28*f)+(age>=.39&&age<.426?2:0)
     for(let j=0;j<=3;j++)text((n+7+j)%10,x,64+j*28-travel,4)
     if(age>=.39&&age<.43)box(x-8,50,16,28,5,.55)
   }
   c.restore();box(18,64,92,1,0,.47)
 }
 if(id===12){
   const q=clamp((t-.08)/.74)
   for(let i=0;i<18;i++){
     const a=i*T/18,r=(i%2?27:46)*(1-(1-q)**6)
     const inner=r*step(.28,.76)
     for(let j=-2;j<=2;j++)ray(64+inner*cos(a)-j*sin(a),64+inner*sin(a)+j*cos(a),64+r*cos(a),64+r*sin(a),i%2?2:3,1-q)
   }
   burst(64,64,q,51);shine(64,64,39,3,1-q)
   text(label,64,69-12*step(.11,.32)-15*step(.48,1),min(5,F(105/(4*label.length))))
   text('CRIT',64,35,2)
 }
 if(id===13){
   const q=step(.42,.94)
   if(q>0){
     for(let j=0;j<30;j++){
       const w=j<17?17:31-j
       box(64-w,46+j,w*2,1,0,.69)
       px(64-w,46+j,1);px(63+w,46+j,1)
     }
   }
   for(let j=0;j<31;j++){
     const w=j<17?17:31-j
     for(let i=-w;i<=w;i++){
       const d=i<sin(j*1.4)*2?-1:1
       const X=64+i+d*q*(17+j%5),Y=46+j+q*q*36-q*(12+d*i*.5)
       const k=abs(i)>=w-1||j===0?4:abs(i)>=w-3||j<3?1:j<8-abs(i)*.35?3:i<0?2:1
       px(X,Y,t>.19&&t<.27?5:k,1-q)
       if(t>.26&&abs(i-sin(j*1.4)*2)<1)px(X,Y,0,1-q)
     }
   }
   if(t<.42){
     ray(52,52,64,67,3);ray(76,52,64,67,3)
     text('+',64,59,2)
   }
   if(t>.42)for(let j=0;j<10*density;j++){
     const u=64+q*(rand(j)-.5)*78,v=60+q*q*55-q*rand(j+20)*43
     ray(u,v,u+4*sin(q*9+j),v-4*cos(q*9+j),3,1-q)
     px(u,v,5,1-q)
   }
   burst(64,66,(t-.4)*1.68,40,29,27)
 }
 if(id===16){
   coin(64,64,17,.49*sin(t*T))
   for(let j=0;j<3;j++){
     const q=clamp((t-j*.25)/.42)
     spark(49+j*14,54+7*cos(j*4),9*sin(q*PI),F(q*4)%2===1)
   }
 }
 if(id===17){
   const h=step(0,.24)*(1-step(.72,1))
   for(let j=-13;j<=13;j++)box(64+j,91-80*h,1,80*h,abs(j)<2?5:3,(1-abs(j)/14)**3*.84)
   for(let j=0;j<32*density;j++){
     const q=phase(2,rand(j))
     box(45+38*rand(j+45),90-77*q,1,1+3*q,4,sin(PI*q)*h)
   }
   ring(64,91,24,3,h,.19)
   ring(64,91,19,2,h,.19)
   for(let d of [-1,1]){
     ray(64+d*6,78,64+d*16,62,3,h)
     ray(64+d*16,62,64+d*17,54,2,h)
     spark(64+d*16,62,2*h)
   }
   shine(64,82,31,2)
   jewel(64,81-22*h+3*sin(T*t),14);spark(70,51,5*h)
 }
 if(id===18){
   const p=step(.08,.38),shake=t>.38&&t<.5?R(sin(100*t)):0
   const y=23+41*p+shake
   ring(64,79,45*step(.38,.78),3,1-step(.41,.78),.23)
   burst(64,76,(t-.38)*2,37,25)
   for(let d of [-1,1]){
     const h=64+d*41
     for(let j=0;j<9;j++)box(h+(d<0?-9:0),y+j,10-j/2,1,j===0?4:2)
   }
   plate(64,y,96-14*p,38-10*p,4)
   text(label,64,y,min(4,F(70/(4*label.length))),M.Gold)
   spark(96,52,6*sin(PI*step(.41,.8)))
 }
 finish()
 function finish(){
   c.globalAlpha=1
   finishLight()
   if(id===41)dest.globalAlpha=step(0,.18)*(1-step(.8,1))
   dest.imageSmoothingEnabled=false
   dest.drawImage(buffer,0,0,dest.canvas.width,dest.canvas.height)
   dest.globalAlpha=1
 }
}

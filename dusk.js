// Cache the distant landscape. Only water, stars, windows and fireflies change.
let cache,key
const {floor:F,round:R,max,min,abs,sin,cos,sqrt,PI}=Math
export function blend(a,b,f){
 f=max(0,min(1,f))
 const u=parseInt(a.slice(1),16),v=parseInt(b.slice(1),16)
 let k=0
 for(let j=0;j<24;j+=8)k+=R(((u>>j)&255)*(1-f)+((v>>j)&255)*f)<<j
 return '#'+k.toString(16).padStart(6,'0')
}
function valley(s,rand){
 const sky=document.createElement('canvas')
 sky.width=320;sky.height=180
 const c=sky.getContext('2d')
 function b(x,y,w,h,k){c.fillStyle=k;c.fillRect(R(x),R(y),w,h)}
 const stages=['#101138','#2b245a','#533371','#9b507a','#ef8173','#ffbc75','#ffe8a5']
 const glow='#ffda9d'
 for(let y=0;y<119;y++){
   const u=y/20,i=F(u),k=blend(stages[i],stages[i+1],F((u-i)*8)/8)
   const colors=Array.from({length:26},(_,j)=>blend(k,glow,j/31))
   for(let x=0;x<320;x++){
     const r=sqrt((x-259)**2+(y-48)**2)
     b(x,y,1,1,colors[F(24*max(0,1-r/84)**3+rand(x+y*320)*.9)])
   }
 }
 for(let j=-19;j<=19;j++){
   const n=F(sqrt(378-j*j))
   b(259-n,48+j,n*2+1,1,blend('#fffee2','#ffd68e',j/22))
 }
 for(let i=0;i<46;i++){
   const x=F(rand(i)*349)-16,y=F(rand(i+66)*54)+28
   const k=blend('#704576','#ffb487',(y-33)/50)
   for(let j=0;j<5;j++){
     const n=F(rand(i*5+j)*10)+3
     b(x+j*5,y-F(n/4),n,1+F(n/4),k)
   }
   b(x-4,y+1,21,1,blend(k,'#ffdf9f',.34))
 }
 for(let j=0;j<4;j++){
   const shade=['#b76681','#724774','#493366','#272247'][j]
   for(let x=0;x<320;x++){
     const h=F(17+(12+3*j)*sin(x*.037+j*1.71)+7*cos(x*.09+j)+3*sin(x*.26)+rand(x)*3)+10*(3-j)
     const y=min(117,119-h)
     b(x,y,1,119-y,shade)
     if(j<3){
       const a=F(8+6*sin(x*.15+j)+3*cos(x*.41))
       b(x,y,1,a,blend(shade,'#f09584',.19))
       for(let v=0;v<7;v++)if(rand(x+v*33)<.32)b(x,y+a+v,1,1,blend(shade,'#f09584',.11))
     }else if(rand(x)>.52)b(x,y-3,1,6,shade)
   }
 }
 function spire(x,y,w){
   const k='#1c193b'
   b(x,y,w,119-y,k);b(x+w-3,y,3,119-y,'#48305c')
   b(x-1,y+2,w+2,2,'#14132c')
   for(let j=0;j<w*2;j++){
     const n=F(j*.30)
     b(x+F(w/2)-n,y-w*2+j,n*2+1,1,'#14132c')
     b(x+F(w/2)+n,y-w*2+j,1,1,'#99607d')
   }
   b(x+F(w/2),y-w*2-6,1,8,k)
   b(x+F(w/2)+1,y-w*2-5,5,2,'#b83f66')
   for(let v=y+6;v<114;v+=8){
     for(let i=2;i<w-1;i+=4)b(x+i,v,1,3,rand(x+i+v)>.5?'#ffc772':'#0c1129')
     b(x-1,v+5,w+2,1,'#161632')
   }
 }
 for(const r of [[33,73,8],[41,55,11],[51,80,12],[57,68,8],[67,85,7],[27,87,7]])spire(...r)
 for(let x=59;x<149;x+=12){b(x,102,12,3,'#181837');b(x,103,3,16,'#181837');b(x-1,104,5,3,'#181837')}
 for(let j=0;j<61;j++)b(0,119+j,320,1,blend('#aa587e','#1a183d',j/56))
 for(let side=0;side<2;side++)for(let i=0;i<47;i++){
   const x=side?319-i*2:i*2,y=R(112+i*1.46+3*cos(i*.47)),h=R((47-i)*rand(i+side*81)*1.3)+5
   b(x-2,y,5,180-y,'#0c0c24')
   if(i%3)continue
   const k=i%2?'#13112f':'#09091c'
   b(x,y-h,1,h,k)
   for(let j=1;j<h;j++){
     const r=F((j%8)*.56+j*.084)
     b(x-r,y-h+j,r*2+1,1,k)
     if(j%4===0)b(x-r+(side?0:r*2),y-h+j,1,1,'#60325d')
   }
 }
 return sky
}
export function landscape(c,s,t,rand,spark){
 const a=2*PI*t
 if(s.seed!==key){key=s.seed;cache=valley(s,rand)}
 c.drawImage(cache,0,0)
 for(let i=0;i<151*s.density;i++){
   const x=F(rand(i)*320),y=F(rand(i+500)*49)
   c.fillStyle=i%4?'#b8b3ee':'#ffedbe';c.fillRect(x,y,1,1)
   if(i%8===0)spark(x,y,i)
 }
 for(let j=0;j<60;j++){
   const x=R(19+j*1.28),w=320-2*x
   c.globalAlpha=.45-j/160
   c.drawImage(cache,x,118-j,w,1,x+R(2*sin(a*2+j*2)),119+j,w,1)
 }
 c.globalAlpha=1
 for(let i=0;i<310;i++){
   const j=F(rand(i+90)*59),x=F(rand(i+10)*320+3*sin(a+i))
   if(x<23+j*1.32||x>291-j*1.3)continue
   c.fillStyle=abs(x-256)<10+rand(i)*12?'#ffb378':i%2?'#a45b86':'#30254f'
   c.fillRect(x,119+j,2+F(rand(i)*10),1)
 }
 for(let i=0;i<30;i++){
   const x=F(rand(i)*320+3*sin(a+i)),y=F(119+rand(i+68)*60+3*cos(a+i))
   c.fillStyle=i%3?'#fda155':'#96ecc8';c.fillRect(x,y,1,1)
 }
}

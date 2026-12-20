import {landscape,blend} from './dusk.js'
import {alphabet,renderUI} from './ui.js'
import {armory,drawItem} from './armory.js'
import {materials,inventorySprite} from './gui.js'
export const firstScreen=82
const names=['Main Menu','Pause','Night Market','Skill Tree','Compendium','Stage Clear','Dialogue','Settings','Mod Rack','Codex','Confirm']
const ramps=['0b0b21 191632 302955 726098 f6ac61 fff1cc','071621 102536 153c4c 39798c 66dfc5 e0ffec','1b101e 341d28 562e34 9c5a45 ffc06e fff0c4']
export const screens=names.map((name,i)=>[name,i<6?'Game screen':'Game panel',ramps[[0,0,2,1,0,0,2,1,1,2,0][i]],.75])
export function screenState(){
 return {pick:0,tab:0,scroll:0,gold:750,stats:true,owned:[],points:5,levels:[2,1,1,0,0,0,0,0,0],panX:0,panY:0,zoom:1,values:[72,50,1,80,48,1],keys:['E','Q','F'],binding:-1,mods:[[0,1,2,3,4,0],[2,3,0,1,4,1],[4,2,1,4,0,3]],notice:''}
}
const {sin,cos,PI,floor:F,round:R,min,max,abs}=Math
const clamp=(n,l,h)=>min(h,max(l,n))
const letters='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ+-.'
const items=armory.map(row=>row[0].toUpperCase())
const prices=[95,175,130,215,90,260,170,55,300,145,105,280]
const found=[0,1,3,5,6,7,8,10]
const skillNames=['ROOT','EMBER','TIDE','BLAZE','SHIELD','FROST','NOVA','WARD','STORM']
const parent=[-1,0,0,1,1,2,3,4,5]
const locked=(q,i)=>i>0&&!q.levels[parent[i]]
const listFor=tab=>items.map((_,i)=>i).filter(i=>!tab||found.includes(i)===(tab===1))
const tmp=document.createElement('canvas'),portrait=document.createElement('canvas')
tmp.width=tmp.height=64
portrait.width=portrait.height=128
export function screen(canvas,id,t,s){
 const layer=s.layer||(()=>{})
 const c=canvas.getContext('2d'),q=s.game
 const layout={width:320,height:180,slots:[],buttons:[],frames:[]}
 const [ink,base,raised,muted,gold,white]=s.colors
 const mint='#79efc3',red='#ff767c',blue='#74d3ff',violet='#d393ff',pale='#bbbad8'
 const m=materials({}),a=2*PI*t
 c.imageSmoothingEnabled=false
 const b=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(R(x),R(y),R(w),R(h))}
 const p=(x,y,k)=>b(x,y,1,1,k)
 const rand=n=>{const u=sin(n*46.393+s.seed*19.3)*38471;return u-F(u)}
 function line(x,y,u,v,k){
   const n=max(1,abs(u-x),abs(v-y))
   for(let i=0;i<=n;i++)p(x+(u-x)*i/n,y+(v-y)*i/n,k)
 }
 function txt(str,x,y,k=white,center=false,z=1){
   str=String(str)
   if(center)x-=F((str.length*6-1)*z/2)
   for(const ch of str){
     const g=alphabet[letters.indexOf(ch)]
     if(g)for(let j=0;j<7;j++){
       const row=parseInt(g.slice(2*j,2*j+2),16)
       for(let i=0;i<5;i++)if(row&(16>>i))b(x+i*z,y+j*z,z,z,typeof k==='function'?k(j):k)
     }
     x+=6*z
   }
 }
 function diamond(x,y,r,k){for(let j=-r;j<=r;j++)b(x-r+abs(j),y+j,2*(r-abs(j))+1,1,k)}
 function spark(x,y,offset=0){
   const n=R((1+s.glow*2)*max(0,sin(a+offset))**6)
   if(n){b(x-n,y,2*n+1,1,white);b(x,y-n,1,2*n+1,white)}
 }
 const tech=[3,7,8].includes(id),timber=id===2||id===6
 function texture(x,y,w,h,k){
   const paper=k==='#edd09b'
   const shade=blend(k,ink,paper?.09:.22),hi=blend(k,white,paper?.32:.065)
   // Directional light, chipped brass, grain or engraved diagonal hatch.
   for(let j=0;j<8;j++){
     const top=F(j*h/8)
     b(x,y+top,w,F((j+1)*h/8)-top,blend(hi,shade,j/7))
   }
   if(w<34||h<18)return
   if(timber||paper){
     for(let j=0;j<w*h/52;j++){
       const u=F(rand(j+213)*(w-12)),v=F(rand(j*2+74)*h)
       b(x+u,y+v,1+F(rand(j)*10),1,j%3?shade:hi)
       if(!paper&&v>0&&j%4===0)b(x+u+2,y+v-1,4,1,hi)
     }
   }else if(tech){
     for(let i=3;i<w;i+=10)b(x+i,y,1,h,blend(k,white,.038))
     for(let j=3;j<h;j+=10)b(x,y+j,w,1,blend(k,white,.038))
     for(let i=0;i<w/4;i++)p(x+i*3,y+1,muted)
   }else{
     for(let j=0;j<h;j+=2)for(let i=(j%8);i<w;i+=8)p(x+i,y+j,hi)
   }
 }
 function halo(x,y,r,color){
   if(s.tone&&s.tone!=='color'){
     // A sparse pixel screen keeps highlights independent of the layer behind them.
     for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
       const strength=(1-(i*i+j*j)/(r*r))*s.glow
       if(strength>0&&rand(i+j*111)<strength*.22)p(x+i,y+j,muted)
     }
     return
   }
   c.save()
   for(let j=1;j<=8;j++){
     const d=R(j*r/8)
     c.globalAlpha=min(.09,.055*s.glow)
     for(let v=-d;v<=d;v++){
       const w=F(Math.sqrt(d*d-v*v))
       b(x-w,y+v,w*2+1,1,color)
     }
   }
   c.restore()
 }
 function ring(x,y,r,k){
   for(let i=0;i<r*7;i++){
     const u=i*2*PI/(r*7)
     p(x+cos(u)*r,y+sin(u)*r,k)
   }
 }
 function wings(x,y,w){
   for(let d of [-1,1])for(let i=0;i<3;i++){
     const u=x+w*d,v=y+3*i
     line(u,v,u+d*(11-i*3),v-5,gold)
     line(u+d*2,v,u+d*(10-i*3),v-4,white)
   }
 }
 function frame(x,y,w,h,k=base,edge=muted,ornate=false){
   if(w>=30&&h>=16)layout.frames.push({x:R(x),y:R(y),w,h,style:ornate?'ornate':'plain'})
   b(x+2,y,w-4,h,ink);b(x,y+2,w,h-4,ink)
   b(x+2,y+1,w-4,h-2,edge);b(x+1,y+2,w-2,h-4,edge)
   b(x+2,y+2,w-4,h-4,k);b(x+3,y+2,w-6,1,raised);b(x+2,y+h-3,w-4,1,ink)
   if(w>13&&h>10){
     texture(x+3,y+3,w-6,h-6,k)
     b(x+4,y+2,w-8,1,blend(k,white,.28))
     b(x+4,y+h-4,w-8,1,blend(k,ink,.46))
     if(w>55&&h>23){
       for(let d of [0,w-6])for(let v of [4,h-6]){
         b(x+d+2,y+v,2,2,ink);p(x+d+2,y+v,edge)
       }
       b(x+8,y+1,F(w*.27),1,blend(edge,white,.55))
     }
   }
   if(ornate&&w>64&&h>35){
     for(let i of [-1,1]){
       const u=i===1?x+6:x+w-7
       for(let j of [-1,1]){
         const v=j===1?y+6:y+h-7
         p(u,v,gold);p(u+i,v,gold);p(u,v+j,gold)
         b(u+(i===1?4:-12),v,9,1,edge)
         diamond(u+14*i,v,1,edge)
       }
     }
   }
   if(ornate)for(let i of [1,-1])for(let j of [1,-1]){
     const u=i===1?x+3:x+w-4,v=j===1?y+3:y+h-4
     line(u,v,u+8*i,v,gold);line(u,v,u,v+5*j,gold)
     diamond(u,v,2,ink);diamond(u,v,1,gold);p(u,v,white)
   }
 }
 function hit(action,value,x,y,w,h){layout.buttons.push({action,value,x:R(x),y:R(y),w,h})}
 function button(label,x,y,w,action,value,active=false,h=17){
   layer('button-'+(label||action+'-'+value))
   frame(x,y,w,h,active?gold:raised,active?white:muted)
   if(w>=40){
     for(let d of [1,-1]){
       const u=d===1?x+5:x+w-6,v=y+F(h/2)
       if(active){diamond(u,v,2,ink);p(u,v,white)}
       else b(u,v-1,1,3,muted)
     }
     if(active){
       const offset=F(t*(w+16))-12
       for(let j=3;j<h-3;j++){
         const u=offset+F((h-j)/2)
         if(u>3&&u<w-8)b(x+u,y+j,4,1,blend(gold,white,.38))
       }
     }
   }
   layer('label-'+(label||action+'-'+value))
   if(!active)txt(label,x+F(w/2),y+F((h-7)/2)+1,ink,true)
   txt(label,x+F(w/2),y+F((h-7)/2),active?ink:white,true)
   if(active)spark(x+w-4,y+2,x)
   hit(action,value,x,y,w,h)
 }
 function slot(x,y,w,h,item,active=false,silhouette=false){
   layer("slot-"+layout.slots.length)
   frame(x,y,w,h,active?raised:ink,active?gold:muted)
   b(x+3,y+3,w-6,2,ink)
   b(x+3,y+4,2,h-8,ink)
   b(x+4,y+h-5,w-8,1,active?gold:raised)
   if(active)halo(x+w/2,y+h/2,F(min(w,h)*.42),gold)
   layout.slots.push({x,y,w,h,item})
   if(item==null)return
   art(item,x+w/2,y+h/2,min(w,h)-2,silhouette)
   if(active)spark(x+3,y+2)
 }
 function art(i,x,y,size,shadow=false){
   layer('item-'+items[i])
   tmp.getContext('2d').clearRect(0,0,64,64)
   drawItem(tmp.getContext('2d'),i,t,{colors:armory[i][2].split(' ').map(k=>'#'+k),density:0,glow:s.glow})
   if(shadow){
     const d=tmp.getContext('2d');d.save();d.globalCompositeOperation='source-in';d.fillStyle=muted;d.fillRect(0,0,64,64);d.restore()
   }
   c.drawImage(tmp,R(x-size/2),R(y-size/2),size,size)
 }
 function meter(x,y,w,f,k){
   layer("meter")
   b(x,y,w,6,ink);b(x+1,y+1,w-2,4,raised)
   const n=R((w-2)*f)
   b(x+1,y+1,n,4,k);b(x+1,y+1,n,1,white)
 }
 function heading(title,right){
   layer("header")
   frame(6,5,308,23,base,gold,true)
   diamond(18,16,3,gold);p(18,16,white)
   txt(title,26,13);txt(right,301-right.length*6,13,gold)
 }
 c.clearRect(0,0,320,180)
 if(id===-1){
   frame(0,0,48,48,base,gold,true)
   frame(48,0,48,48,base,muted)
   return layout
 }
 if(s.mode!==1){
   layer("landscape")
   landscape(c,s,t,rand,spark)
   if(id!==0&&id!==6){c.globalAlpha=id===1?.69:.51;b(0,0,320,180,ink);c.globalAlpha=1}
 }
 if(s.mode===2)return layout
 if(id===0){
   layer("logo")
   halo(160,36,36,'#ff9449')
   wings(160,17,20)
   for(let i=0;i<5;i++){
     diamond(160+(i-2)*8,21-abs(2-i)*2,3-abs(2-i),gold)
   }
   diamond(160,21,1,white)
   for(const [x,y] of [[-1,0],[1,0],[0,-1],[0,3],[0,4]])txt(s.title,160+x,36+y,ink,true,3)
   txt(s.title,160,38,'#8b3a49',true,3)
   txt(s.title,159,35,white,true,3)
   txt(s.title,160,36,j=>[white,'#ffe4ac','#ffc875','#d87a3f','#ffe496',gold,'#ed803c'][j],true,3)
   spark(160-9*s.title.length,35,3);spark(158+9*s.title.length,55)
   for(let d of [-1,1]){
     line(160+d*6,65,160+d*51,65,gold);diamond(160+d*55,65,2,gold)
   }
   diamond(160,65,4,ink);diamond(160,65,3,gold);spark(160,65)
   ;['PLAY','LOAD','OPTIONS','QUIT'].forEach((v,i)=>button(v,114,77+i*21,92,'menu',i,q.pick===i,18))
   layer("version")
   txt('V.1.04',272,166,pale)
 }else if(id===1){
   layer("pause-frame")
   frame(84,16,152,147,base,gold,true)
   layer("pause-title")
   wings(160,32,40)
   txt('PAUSED',160,30,gold,true,2)
   ;['RESUME','RESTART','SETTINGS'].forEach((v,i)=>button(v,105,54+i*21,110,'pause',i,q.pick===i))
   button(q.stats?'RUN STATS -':'RUN STATS +',105,119,110,'stats',0,false,15)
   layer("run-stats")
   if(q.stats)txt('12.43   27 KILLS',160,143,mint,true)
 }else if(id===2){
   heading('NIGHT MARKET',q.gold+' G')
   layer("stock")
   frame(6,31,163,142);layer("inspector-frame");frame(172,31,142,142,base,gold,true)
   for(let n=0;n<9;n++){
     const i=n+q.scroll*3,x=12+n%3*48,y=37+F(n/3)*43
     slot(x,y,46,41,null,i===q.pick)
     art(i,x+22,y+15,32)
   layer("price")
     for(let j=0;j<=i%3;j++)diamond(x+5+j*4,y+5,1,[mint,blue,violet][i%3])
     txt(q.owned.includes(i)?'SOLD':prices[i]+'G',x+23,y+30,gold,true)
     hit('pick',i,x,y,46,41)
   }
   for(let j=0;j<2;j++){
     const y=j?150:38
     button('',156,y,10,'scroll',j,false,15)
     for(let k=0;k<3;k++)b(161-k,y+7+(j?-k:k),k*2+1,1,gold)
   }
   layer("scroll-thumb")
   b(160,56,2,90,raised);b(159,56+q.scroll*39,4,51,gold)
   layer("item-inspector")
   const i=q.pick
   txt(items[i],243,43,gold,true)
   halo(243,82,31,gold)
   ring(243,82,28,raised)
   for(let i=0;i<8;i++)diamond(243+28*cos(i*PI/4),82+28*sin(i*PI/4),1,muted)
   art(i,243,83+R(sin(a)),72)
   layer("item-stats")
   txt(armory[i][1].toUpperCase(),243,116,pale,true)
   txt('POWER +'+(9+i*3),243,129,mint,true)
   button(q.owned.includes(i)?'OWNED':q.gold<prices[i]?'LOW GOLD':'BUY '+prices[i]+'G',191,144,104,'buy',i,!q.owned.includes(i))
 }else if(id===3){
   heading('STAR PATH',q.points+' SP')
   layer("skill-map")
   frame(6,31,308,110,ink)
   c.save();c.beginPath();c.rect(9,34,302,104);c.clip()
   for(let i=0;i<100;i++){
     const x=12+rand(i)*292,y=36+rand(i+912)*100
     p(x,y,i%5?base:raised)
     if(!(i%21))spark(x,y,i)
   }
   const nodes=[[34,86],[103,60],[103,112],[176,48],[176,86],[176,123],[249,48],[249,86],[249,123]].map(([x,y])=>[R(160+(x-160)*q.zoom+q.panX),R(86+(y-86)*q.zoom+q.panY)])
   layer("paths")
   for(let i=1;i<9;i++){
     const [x,y]=nodes[i],[u,v]=nodes[parent[i]]
     line(x,y,u,v,locked(q,i)?muted:mint)
     if(!locked(q,i))diamond(x+(u-x)*t,y+(v-y)*t,1,white)
   }
   nodes.forEach(([x,y],i)=>{
   layer("skill")
     const r=R(11*q.zoom)
     if(!locked(q,i)){halo(x,y,r+5,q.levels[i]===2?gold:mint);ring(x,y,r+4,q.levels[i]===2?gold:muted)}
     frame(x-r,y-r,r*2+1,r*2+1,raised,q.pick===i?gold:locked(q,i)?muted:mint)
     inventorySprite(p,x,y,locked(q,i)?3:i%5,m)
     for(let j=0;j<2;j++)b(x-5+j*6,y+r-2,5,2,q.levels[i]>j?gold:ink)
     hit('pick',i,x-r,y-r,2*r,2*r)
   })
   c.restore()
   button('+',290,37,16,'zoom',1);button('-',290,55,16,'zoom',-1)
   layer("skill-inspector")
   frame(6,145,308,29);txt(skillNames[q.pick]+'  '+q.levels[q.pick]+' OF 2',16,156)
   button(locked(q,q.pick)?'LOCKED':q.levels[q.pick]===2?'MAXED':'UPGRADE',211,151,95,'upgrade',q.pick,true)
 }else if(id===4){
   heading('COMPENDIUM',found.length+' OF 12')
   layer("showcase")
   frame(7,32,306,42)
   const i=q.pick
   slot(14,34,38,38,i,false,!found.includes(i))
   layer("card-info")
   txt(found.includes(i)?items[i]:'UNKNOWN',63,42,gold)
   txt(found.includes(i)?armory[i][1].toUpperCase()+'  +  '+['FROST','FIRE','ARCANE'][i%3]:'UNFOUND',63,57,pale)
   ;['ALL','FOUND','UNFOUND'].forEach((k,j)=>button(k,10+101*j,77,98,'filter',j,q.tab===j))
   listFor(q.tab).forEach((k,j)=>{
     const x=12+j%6*50,y=97+39*F(j/6)
     slot(x,y,46,37,k,k===i,!found.includes(k));hit('pick',k,x,y,46,37)
   })
 }else if(id===5){
   layer("summary-frame")
   frame(41,9,238,162,base,gold,true);txt('STAGE CLEAR',160,21,gold,true,2)
   for(let j=0;j<9;j++)for(let d of [-1,1]){
     const x=160+d*(75+j*2)
     b(x,35-j,1,3,gold);b(x,32-j*2,1,3,white)
   }
   layer("time-kills")
   txt('TIME  04.18',64,46);txt('27 KILLS',207,46)
   const f=1-(1-min(1,t*1.75))**3
   layer("score")
   txt('SCORE '+String(F(f*24380)).padStart(6,'0'),160,62,white,true,2)
   layer("xp")
   txt('XP',60,86,mint);meter(79,86,180,f*.84,mint)
   ;[5,8,6].forEach((i,j)=>{const x=74+j*60;slot(x,100,52,45,i,q.pick===j);hit('pick',j,x,100,52,45)})
   layer("reward-name")
   txt(items[[5,8,6][q.pick]],160,152,gold,true)
 }else if(id===6){
   layer("dialogue-box")
   frame(8,103,304,69,base,gold,true)
   layer("portrait")
   const state=t<.33?0:t<.42?2:0
   renderUI(portrait.getContext('2d'),31,t,{colors:s.colors,mode:state,glow:0})
   c.drawImage(portrait,34,31,60,62,14,107,60,62)
   layer("nameplate")
   frame(79,94,70,19,raised,gold);txt('LYRA',114,100,white,true)
   layer("dialogue-text")
   const lines=[['THE LAST TOWER STILL GLOWS.','WE HAVE UNTIL DAWN.'],['TAKE THIS KEY.','IT OPENS THE EASTERN GATE.']][q.pick]
   let n=F(t*85)
   lines.forEach((str,i)=>{txt(str.slice(0,max(0,n)),83,124+i*14);n-=str.length})
   layer("cursor")
   if(t>.58&&sin(a*3)>0)diamond(298,158,3,gold)
   hit('advance',0,8,103,304,69)
 }else if(id===7){
   layer("settings")
   frame(43,16,234,148,base,gold,true);txt('SETTINGS',160,27,gold,true)
   ;['VIDEO','AUDIO','INPUT'].forEach((v,i)=>button(v,55+i*71,43,68,'tab',i,q.tab===i))
   ;[['BRIGHTNESS','SHAKE','FULLSCREEN'],['MUSIC','EFFECTS','MUTE'],['INTERACT','DASH','SKILL']][q.tab].forEach((v,i)=>{
     const y=74+i*25,j=q.tab*3+i
   layer("setting")
     txt(v,61,y+4)
     if(q.tab===2)button(q.binding===i?'PRESS KEY':q.keys[i],177,y-1,80,'bind',i,q.binding===i)
     else if(i===2)button(q.values[j]?'ON':'OFF',209,y-1,48,'toggle',j,!!q.values[j])
     else{meter(151,y+5,102,q.values[j]/100,mint);b(150+q.values[j],y+2,4,12,white);hit('slide',j,151,y,102,16)}
   })
 }else if(id===8){
   heading('MOD RACK','KIT 0'+(q.tab+1))
   layer("mod-rack")
   frame(9,31,302,110)
   const weapon=[9,10,11][q.tab]
   for(let i=0;i<45;i++)p(97+rand(i)*126,43+rand(i+80)*58,raised)
   for(let r of [23,30,32])ring(160,75,r,muted)
   for(let d of [-1,1]){
     b(160+d*38,74,8,1,gold)
     for(let j=0;j<7;j++)b(160+d*94,56+5*j,2,2,j<4?muted:mint)
   }
   halo(160,75,34,mint)
   art(weapon,160,74,110)
   layer("weapon-name")
   txt(items[weapon],160,105,gold,true)
   for(let i=0;i<6;i++){
     const x=i<3?27:264,y=39+i%3*32
   layer("socket-link")
     line(x+14,y+14,160+(i<3?-1:1)*48,78,muted)
     slot(x,y,29,29,null);inventorySprite(p,x+14,y+14,q.mods[q.tab][i],m);hit('mod',i,x,y,29,29)
   }
   for(let j=0;j<2;j++){
   layer("meter-pips")
     txt(j?'HEAT':'WT',76+j*87,120)
     for(let i=0;i<10;i++)b(103+j*87+i*5,120,4,7,i<(q.mods[q.tab][j]+q.tab+3)?j?red:mint:muted)
   }
   for(let i=0;i<3;i++)button('KIT '+(i+1),11+i*100,148,97,'tab',i,q.tab===i)
 }else if(id===9){
   heading('FIELD NOTES','PAGE 0'+(q.pick+1))
   layer("index")
   frame(6,32,93,141);layer("paper");frame(102,32,212,141,'#edd09b',gold,true)
   ;['THE TIDE','THE EYE','THE PYRE','THE OATH'].forEach((v,i)=>button(v,13,43+i*29,79,'pick',i,q.pick===i))
   layer("seal")
   ring(208,72,31,'#a97046');ring(208,72,29,'#c59560')
   for(let d of [-1,1]){
     const u=208+44*d
     line(u,72,u+39*d,72,'#965637');diamond(u,72,3,'#965637')
     diamond(u+28*d,72,2,'#965637')
   }
   art([5,8,1,0][q.pick],208,72,77)
   layer("page-text")
   const text=[['THE SEA RETURNS AT DUSK.','IT CARRIES A SECOND MOON.'],['AN EYE THAT NEVER SLEEPS','GUARDS THE HOLLOW VAULT.'],['ITS FLAME REMEMBERS EVERY','HAND THAT HELD THE BLADE.'],['A WINTER VOW IS CARVED','INTO THE GLASS OF THE LAKE.']][q.pick]
   text.forEach((v,i)=>txt(v,208,115+i*12,ink,true))
   button('PREV',113,146,47,'pick',(q.pick+3)%4);button('NEXT',256,146,47,'pick',(q.pick+1)%4)
   layer("page-number")
   for(let d of [-1,1])for(let k=0;k<4;k++)b(208+d*(36-k),154-k,1,2*k+1,ink)
   txt('0'+(q.pick+1),208,151,ink,true)
 }else{
   layer("confirm-frame")
   frame(52,52,216,76,base,red,true)
   layer("warning")
   diamond(160,50,10,ink);diamond(160,50,8,red);diamond(160,50,6,base)
   b(159,46,2,5,white);b(159,52,2,1,white)
   txt('LEAVE THE RUN',160,65,red,true)
   txt('UNSAVED PROGRESS WILL BE LOST.',160,82,white,true)
   button('ESC CANCEL',69,99,85,'cancel',0);button('CONFIRM',165,99,84,'confirm',1,true)
 }
   layer("feedback")
 if(q.notice){frame(99,155,122,19,ink,gold);txt(q.notice,160,161,white,true)}
 return layout
}

export function act(id,q,action,i){
 q.notice=''
 q.binding=-1
 switch(action){
 case 'menu':return [3,8,7,10][i]
 case 'pause':return [0,0,7][i]
 case 'stats':q.stats=!q.stats;break
 case 'pick':q.pick=i;break
 case 'scroll':q.scroll=clamp(i,0,1);break
 case 'buy':
   if(q.gold>=prices[i]&&!q.owned.includes(i)){q.gold-=prices[i];q.owned.push(i)}
   break
 case 'zoom':q.zoom=clamp(q.zoom+i*.2,.8,2);break
 case 'upgrade':
   if(!locked(q,i)&&q.levels[i]<2&&q.points>0){q.levels[i]++;q.points--}
   break
 case 'filter':q.tab=i;q.pick=listFor(i)[0];break
 case 'tab':q.tab=i;break
 case 'advance':q.pick=1-q.pick;break
 case 'toggle':q.values[i]=1-q.values[i];break
 case 'bind':q.binding=i;break
 case 'mod':q.mods[q.tab][i]=(q.mods[q.tab][i]+1)%5;break
 case 'cancel':q.notice='CANCELLED';break
 case 'confirm':q.notice='CONFIRMED';break
 }
}
export const hints=[
 'Choose a menu action to open an example screen.',
 'Toggle run stats or select an action.',
 'Scroll stock, inspect an item and spend demo gold.',
 'Drag to pan. Scroll to zoom. Select a skill to upgrade.',
 'Filter the collection and select a card.',
 'Select a relic to preview the reward.',
 'Click the dialogue to advance.',
 'Drag sliders or select an input and press a key.',
 'Click sockets to cycle modules. Select a kit below.',
 'Choose an entry or turn the page.',
 'Click either action or press Escape to cancel.'
]

import {inventorySprite,materials} from './gui.js'
export const firstPanel=75
const definitions=[
 ['Timber Pack','Inventory','21141b 39221f 643927 965834 d59751 ffe192',208,216],
 ['Castle Vault','Inventory','0e0d19 191825 282b3a 424859 747e93 c2cbe2',208,216],
 ['Night Sky','Inventory','0a0914 151022 241433 48205b 9e53bd f9c5ff',208,216],
 ['Grove Bar','Hotbar','21111c 472332 733b2a a96038 e09b54 ffe4ac',284,88],
 ['Ironworks','Hotbar','10101a 20212b 353643 565c69 929eab e9e2cb',232,72],
 ['Oracle Deck','Card drawer','0e0d20 201c40 373262 61548e c78c50 ffe2a1',256,112],
 ['Border Atlas','Nine-slice','311928 693437 a45834 d98449 ffbf67 fff2af',256,128]
]
export const panels=definitions.map(([name,type,ramp])=>[name,type,ramp,.32])
export const sizes=definitions.map(row=>row.slice(3))
const ramps={
 gold:panels[6][2],violet:'210f35 401854 63318b 9251c4 c88cff f4d6ff',
 cyan:'082435 134253 196679 269cb2 5fe3df c7ffff',bronze:'301825 542734 814339 ae6748 d58d60 f5bf94',
 slate:'101420 22283b 363d51 505975 808da1 cdd1da',blue:'0d1630 162d54 294887 4477c2 70b7fc c0ebff',
 crimson:'300e22 501127 851b3e bb3150 f25a72 ffa0a6',green:'0a211e 143632 15533c 24774d 47b372 a5ec99'
}
const glyphs='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ.'
const font=['75557','26227','71747','71717','55711','74717','74757','71122','75757','75717','25755','65656','34443','65556','74647','74644','34553','55755','72227','11152','55655','44447','57755','57775','25552','65644','25573','65655','34716','72222','55557','55552','55775','55255','55222','71247','00002']
const {floor:F,round:R,sin,PI,abs}=Math
export function panel(canvas,id,t,s){
 const c=canvas.getContext('2d'),[width,height]=sizes[id]
 const [ink,well,deep,mid,rim,lit]=s.colors,meta={width,height,slots:[]}
 const layer=s.layer||(()=>{})
 const sample=s.mode===1,blank=s.mode===2
 const rand=n=>{const a=sin(61.73*n+s.seed*71)*45578;return a-F(a)}
 c.clearRect(0,0,width,height)
 function b(x,y,w,h,k){c.fillStyle=k;c.fillRect(R(x),R(y),w,h)}
 const p=(x,y,k)=>b(x,y,1,1,k)
 function label(str,x,y,k=lit){
   if(blank)return
   for(const a of str){
     const code=font[glyphs.indexOf(a)]
     if(code)for(let i=0;i<5;i++)for(let j=0;j<3;j++)if(code[i]&(4>>j))p(x+j,y+i,k)
     x+=4
   }
 }
 function plate(x,y,w,h,fill=mid,top=rim,base=deep){
   b(x+1,y,w-2,h,ink);b(x,y+1,w,h-2,ink)
   b(x+1,y+1,w-2,h-2,base);b(x+1,y+1,w-3,h-3,top)
   b(x+2,y+2,w-4,h-4,fill);p(x+1,y+1,lit);p(x+w-2,y+h-2,well)
 }
 function jewel(x,y,k='#ac62ed'){
   for(let i=-3;i<=3;i++){
     const h=3-abs(i)
     b(x+i,y-h,1,h*2+1,ink)
     if(h)b(x+i,y-h+1,1,h*2-1,k)
   }
   p(x-1,y,'#f9bfff');p(x,y-1,'#fffbee');p(x,y+1,'#653490')
 }
 function star(x,y,offset,k=lit){
   const r=R((.8+s.glow)*Math.max(0,sin((offset+t)*2*PI))**6*1.6)
   if(!r)return
   b(x-r,y,2*r+1,1,k);b(x,y-r,1,2*r+1,k);p(x,y,'#fffaff')
 }
 function leaf(x,y,d){
   for(let i=0;i<4;i++){
     b(x+d*i,y-i,1,4,ink);b(x+d*i,y-i,1,3,'#34532c')
     p(x+d*i,y-i,'#94bb45');p(x+d*i,y-i+1,'#608832')
   }
 }
 function vine(x,y,n){
   for(let i=0;i<n;i++){
     const u=x+R(2*sin(i*.28))
     b(u,y+i,2,1,'#4d6c2b')
     if(i%5===0)leaf(u,y+i,i%10?1:-1)
   }
 }
 const iconColors=materials({})
 function slot(x,y,w,h,role,i,active=false){
   layer(role+"-"+i)
   meta.slots.push({role,index:i,x:x+2,y:y+2,w:w-4,h:h-4})
   const cosmic=id===2,wood=id===1&&role==='bag'&&i%9%8===0
   const edge=wood?'#805032':cosmic?deep:id===1?mid:rim
   b(x,y,w,h,wood?'#492b25':cosmic?well:deep)
   b(x,y,w-1,h-1,edge);b(x+1,y+1,w-2,h-2,ink)
   const light=cosmic&&rand(x+y*13)>.8
   const floor=wood?'#291c1b':light?'#42134f':well
   b(x+2,y+3,w-4,h-5,floor)
   b(x+2,y+h-3,w-4,1,wood?'#5b3423':deep)
   b(x+1,y,4,1,cosmic?mid:lit)
   if(cosmic&&role==='portrait'){
     for(let j=3;j<42;j++)b(x+2,y+j,w-4,1,j<16?'#301441':j<30?'#251332':'#1e102b')
   }
   if(id===1){
     b(x+2,y+2,1,h-5,ink);b(x+w-3,y+4,1,h-7,wood?'#3f2a20':deep)
     b(x+w-4,y+h-4,2,2,wood?'#503828':deep)
     p(x+1,y+1,rim)
   }
   if(id===0||id===3){
     b(x+3,y+h-4,w-7,1,deep);b(x+3,y+h-3,w-6,1,mid)
     b(x+4,y+h-3,5,1,rim)
     b(x+3,y+h-6,3,2,deep);b(x+6,y+h-7,3,1,deep)
   }
   if(light)star(x+w-6,y+6,rand(x+y))
   if(active&&!blank){
     for(let u of [0,w-1])for(let v of [0,h-1]){
       b(x+u-(u?5:0),y+v,6,1,'#ffce6f');b(x+u,y+v-(v?5:0),1,6,'#ffce6f')
     }
     star(x+2,y+1,.1)
   }
   if(sample&&role!=='portrait'&&(role!=='bag'||i%4===0)){layer(role+'-item-'+i);inventorySprite(p,x+F(w/2),y+F(h/2),i%5,iconColors)}
 }
 if(id<=2){
   plate(9,6,190,205,deep)
   if(id===0){
     for(let i=0;i<9;i++){
       const x=5+F(rand(i)*6),y=6+i*23,w=191+F(rand(i+42)*7)
       plate(x,y,w,23,i%3?mid:deep,i%3?rim:mid,well)
       for(let j=0;j<65;j++){
         const u=x+3+F(rand(i*274+j)*(w-17)),v=y+3+F(rand(i*127+j)*16)
         const k=j%5?(i%3?deep:mid):rim
         b(u,v,3+F(rand(j)*9),1,k);b(u+2,v-1,3,1,k);if(j%4===0)b(u+8,v+1,4,1,k)
       }
       for(let u of [x+3,x+w-6]){b(u,y+9,3,3,ink);b(u,y+9,2,2,rim);p(u,y+9,lit)}
     }
     for(let j=0;j<17;j++){
       const x=9+F(rand(35+j)*183)
       leaf(x,8+(j%2)*199,j%2?-1:1)
     }
     for(const x of [12,32,88,170,192]){leaf(x,5,1);leaf(x+7,6,-1);leaf(x,211,-1)}
     vine(6,14,30);vine(201,55,38);vine(9,138,46);vine(201,170,28)
   }else if(id===1){
     for(let j=0;j<5;j++)for(let i=0;i<7;i++){
       const x=11+i*27-(j%2)*12,y=9+j*17
       const l=Math.max(x,11),w=Math.min(196,x+26)-l
       b(l,y,w,16,mid);b(l,y,w,1,rim)
       b(l,y+14,w,2,deep)
       for(let a=0;a<6;a++)p(l+F(rand(j+i+a)*w),y+F(rand(a+j)*12),deep)
     }
     for(let i=0;i<6;i++){
       const x=103+15*i,y=[69,76,60,65,71,52][i]
       b(x,y,13,94-y,well);b(x-1,y,15,4,ink)
       for(let j=0;j<4;j++)b(x-1+j*4,y-3,3,4,ink)
       for(let j=0;j<3;j++)b(x+2+j*4,y+7,1,4,j===i%4?'#cb9352':deep)
     }
     for(let x of [10,193])for(let y=12;y<200;y+=12)plate(x,y,5,11,'#694736','#865c41',well)
   }else{
     for(let j=0;j<201;j++){
       const stops=[mid,deep,well],f=Math.min(1.99,Math.min(j/29,(202-j)/21))
       const tone=[1,3,5].map(i=>{
         const ch=k=>parseInt(stops[k].slice(i,i+2),16)
         return R(ch(F(f))+(ch(F(f)+1)-ch(F(f)))*(f%1))
       })
       b(11,8+j,186,1,'rgb('+tone.join(',')+')')
     }
   }
   for(let i=0;i<4;i++)slot(14,14+20*i,20,20,'gear',i)
   slot(35,14,57,80,'portrait',0)
   slot(94,74,20,20,'offhand',0)
   for(let i=0;i<4;i++)slot(114+i%2*20,24+20*F(i/2),20,20,'craft',i)
   layer('craft-arrow')
   b(157,42,10,3,ink)
   for(let i=0;i<5;i++)b(163+i,39+i,1,9-2*i,lit)
   b(157,42,7,2,lit)
   slot(171,34,20,20,'output',0)
   for(let i=0;i<36;i++)slot(14+i%9*20,100+20*F(i/9),20,20,'bag',i)
   for(let i=0;i<9;i++)slot(14+i*20,185,20,20,'bar',i,i===s.focus-1)
   layer('trim')
   if(id===0){vine(107,10,23);vine(194,83,17);vine(13,179,12);star(91,14,.9);star(155,100,.4)}
   if(id===1){
     for(let i=-19;i<=19;i++){
       const v=R(3*sin(i*.37))
       p(64+i,94+v,rim);p(64+i,94-v,lit)
     }
     for(let i=-5;i<=5;i++){
       const n=5-abs(i)
       b(64+i,94-n,1,2*n+1,'#512671')
       if(n)b(64+i,94-n,1,n+1,'#ac62ed')
     }
     for(let [x,y] of [[35,14],[92,14],[35,94],[92,94],[14,184],[194,184],[104,184],[64,94]]){
       for(let d of [-1,1]){b(x+(d<0?-8:2),y,7,1,rim);p(x+d*6,y-1,lit)}
       jewel(x,y);p(x+1,y-1,'#e8bcff');star(x,y,x/130)
     }
   }
   if(id===2){
     for(let i=0;i<48*s.density+9;i++){
       let x=14+F(rand(i)*179),y=i%5?10+F(rand(i+98)*76):183+F(rand(i+98)*24)
       p(x,y,i%3?rim:lit);star(x,y,rand(i+13))
     }
     for(let i=0;i<2;i++){
       const u=(t+i*.45)%1
       for(let j=0;j<15;j++){
         const y=F(u*90)-j
         if(y<10||y>62)continue
         const x=90+i*94-y
         b(x,y,j<4?4:j<10?2:1,1,j<4?'#fffaff':j<9?lit:rim)
       }
     }
   }
 }else if(id===3){
   plate(14,37,256,27)
   plate(30,19,224,45)
   for(let i=0;i<2;i++){
     layer(i?'charge':'health')
     let x=48+i*112
     for(let j=0;j<10;j++){
       const u=x+j*7,full=j<R((i?s.charge:s.health)/10)
       b(u,20,7,8,ink);b(u+1,21,6,6,full?i?'#df9132':'#c33a42':well)
       b(u+1,21,5,2,full?i?'#ffdc67':'#ff7770':deep)
       b(u+1,26,5,1,full?i?'#874427':'#812139':deep)
       if(j%2===0){plate(u+4,10,9,8,well,rim,deep);b(u+6,17,5,2,ink);b(u+7,17,3,1,mid)}
     }
   }
   layer('badges')
   plate(33,16,14,14,lit,rim,deep);plate(231,16,14,14,lit,rim,deep)
   ;['0110110','1111111','1111111','0111110','0011100','0001000'].forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')p(36+i,20+j,j<3?'#ed4943':'#962d3e')}))
   inventorySprite(p,238,23,1,iconColors)
   layer('level')
   plate(121,15,36,15,deep,rim,well);label('LV.'+s.level,129,20)
   layer('xp')
   b(33,31,218,5,ink);b(34,32,216,3,well)
   b(34,32,R(216*s.xp/100),3,'#387349');b(34,32,R(216*s.xp/100),1,'#92ca5a')
   for(let i=0;i<11;i++){
     let x=i===0?4:i===10?258:34+24*(i-1)
     slot(x,39,22,22,'bar',i,i===s.focus)
     layer("key-"+i)
     if(!blank){b(x+15,39,6,8,ink);label(i===0?'F':i===10?'E':String(i),x+17,40)}
   }
   layer("vines")
   vine(28,31,14);vine(255,24,16);leaf(105,50,-1)
   if(s.reflect){
     layer('reflection')
     const src=s.reference?s.reference.getContext('2d').getImageData(s.offset.x,s.offset.y+41,width,23):c.getImageData(0,41,width,23)
     for(let i=0;i<23;i++)for(let j=0;j<width;j++)src.data[(i*width+j)*4+3]*=i*.013
     const copy=document.createElement('canvas');copy.width=width;copy.height=23
     copy.getContext('2d').putImageData(src,0,0)
     c.save();c.translate(0,87);c.scale(1,-1);c.drawImage(copy,0,0);c.restore()
   }
 }else if(id===4){
   plate(5,10,222,54,deep)
   for(let x=10;x<220;x+=5)for(let i=0;i<3;i++)b(x-i,56+i,3,1,x%10?well:'#d38a35')
   for(let x of [9,219])for(let y of [14,59]){b(x,y,3,3,ink);b(x,y,2,2,rim);p(x,y,lit)}
   for(let i=0;i<8;i++){
     const x=16+i*23
     slot(x,31,21,22,'bar',i,i===s.focus-1)
     layer('key-'+i);label(String(i+1),x+3,34)
   }
   slot(202,31,19,22,'reload',0);label('R',210,39)
   layer('ammo');label('AMMO',16,19)
   for(let i=0;i<16;i++){
     const x=36+i*6
     b(x,16,5,11,ink);b(x+1,17,3,9,i<R(.16*s.charge)?'#e8933c':mid)
     b(x+1,18,1,6,i<R(.16*s.charge)?'#ffe68d':rim)
   }
   layer("heat");label("HEAT",138,19)
   plate(157,16,58,11,ink,mid,well)
   for(let i=0;i<R(s.health/5);i++)b(161+i*2.5,19,2,5,i>14?'#f55239':'#e99538')
   star(211,17,0,'#ffac47')
 }else if(id===5){
   plate(5,30,246,72,well,rim,deep)
   plate(12,35,232,59,deep,mid,ink)
   for(let i=0;i<2;i++){
     let x=i?204:19
     slot(x,44,33,40,i?'discard':'hold',0)
     label(i?'DISCARD':'HOLD',x+(i?3:9),87)
   }
   layer("filigree")
   for(const x of [35,220]){
     for(let i=0;i<17;i++){
       p(x+i,26+R(3*sin(i*.35)),rim);p(x-i,26+R(3*sin(i*.35)),rim)
       p(x+i,26-R(3*sin(i*.35)),lit);p(x-i,26-R(3*sin(i*.35)),lit)
     }
     jewel(x,26)
     for(let i=-13;i<=13;i++)p(x+i,41-F(abs(i)/6),rim)
   }
   for(let i=0;i<5;i++){
     const x=59+i*27,y=17+abs(i-2)**2*3-(s.focus===i+1?7:0)
     layer("card-"+i)
     const bg=c.getImageData(x-4,y,38,50)
     plate(x,y,30,50,well,rim,ink)
     plate(x+3,y+3,24,44,deep,lit,mid)
     meta.slots.push({x:x+4,y:y+4,w:22,h:42,role:'card',index:i,shearX:(2-i)/15})
     for(let j=0;j<10;j++){b(x+14-j,y+15+j,2*j+1,1,mid);b(x+14-j,y+33-j,2*j+1,1,mid)}
     if(sample)inventorySprite(p,x+14,y+24,i,iconColors)
     else if(!blank)jewel(x+14,y+24,'#68d4f6')
     for(let j=0;j<4;j++){
       const u=x+6+j,v=x+22-j
       p(u,y+7,rim);p(v,y+7,rim);p(u,y+42,rim);p(v,y+42,rim)
       p(x+6,y+7+j,rim);p(x+22,y+7+j,rim);p(x+6,y+42-j,rim);p(x+22,y+42-j,rim)
     }
     jewel(x+14,y+5);star(x+14,y+5,i*.2)
     const face=c.getImageData(x,y,30,50)
     c.putImageData(bg,x-4,y)
     for(let j=0;j<50;j++){
       const inset=j===0||j===49?1:0
       c.putImageData(face,x+R((j-25)*(2-i)/15),y,inset,j,30-inset*2,1)
     }
   }
   layer("mana")
   for(let i=0;i<9;i++)jewel(80+i*12,86,i<R(s.charge*.09)?'#37dfee':mid)
   layer("studs")
   for(let x of [8,248])for(let y of [33,98])jewel(x,y)
 }else{
   meta.borders=[]
   for(const [col,[name,hex]] of Object.entries(ramps).entries()){
     const colors=col?hex.split(' ').map(v=>'#'+v):s.colors
     for(let row=0;row<4;row++){
       const x=col*32,y=row*32
       layer(name+'-'+['bevel','scroll','zigzag','scallop'][row])
       border(c,x,y,colors,row)
       meta.borders.push({name:name+'-'+['bevel','scroll','zigzag','scallop'][row],x,y,w:32,h:32,insets:{left:8,right:8,top:8,bottom:8},repeat:'tile',center:'transparent'})
     }
   }
 }
 return meta
}
// Quarter turns keep opposing edge tiles phase-aligned.
function border(c,x,y,C,type){
 c.save();c.translate(x+16,y+16)
 for(let r=0;r<4;r++){
   function b(u,v,w,h,k){c.fillStyle=C[k];c.fillRect(u-16,v-16,w,h)}
   const bright=r===0||r===3
   if(type!==2){
     b(4,1,24,4,0);b(4,2,24,2,bright?4:2);b(5,2,22,1,bright?5:3)
   }else{
     for(let i of [4,24]){b(i,2,4,4,0);b(i,3,4,2,bright?4:3)}
   }
   for(let i=8;i<24;i++){
     const a=i%8,d=3-Math.min(a,7-a)
     if(type===2){b(i,d+1,1,4,0);b(i,d+2,1,2,bright?4:3);b(i,d+2,1,1,bright?5:4)}
     if(type===3){b(i,3,1,4-d,0);b(i,3,1,3-d,3);b(i,5-d,1,1,5)}
   }
   if(type===0){
     b(0,0,7,7,0);b(1,1,5,5,4);b(2,2,3,3,1);b(3,3,1,1,5);b(1,1,3,1,5)
   }else if(type===1){
     for(const [j,line] of ['..34543.','.45...34','34.454.3','4.43.4.4','5.4.43.3','4.43..3.','33.343..','.43.....'].entries())
       for(let i=0;i<8;i++)if(line[i]!=='.')b(i,j,1,1,+line[i])
   }else{
     for(let j=0;j<7;j++){
       const n=3-abs(j-3)
       b(3-n,j,2*n+1,1,0);if(n)b(4-n,j,2*n-1,1,j<4?5:3)
     }
     if(type===3)b(3,3,1,1,1)
   }
   c.rotate(PI/2)
 }
 c.restore()
}

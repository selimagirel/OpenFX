const alphabet=[
 '0e11131519110e','040c040404040e','0e11010204081f','1e01010e01011e','02060a121f0202',
 '1f10101e01011e','0e10101e11110e','1f010204080808','0e11110e11110e','0e11110f01010e',
 '0e11111f111111','1e11111e11111e','0f10101010100f','1e11111111111e','1f10101e10101f',
 '1f10101e101010','0f10101711110f','1111111f111111','0e04040404040e','0702020212120c',
 '11121418141211','1010101010101f','111b1515111111','11191513111111','0e11111111110e',
 '1e11111e101010','0e11111115120d','1e11111e141211','0f10100e01011e','1f040404040404',
 '1111111111110e','11111111110a04','1111111515150a','11110a040a1111','11110a04040404','1f01020408101f',
 '0004041f040400','0000001f000000','00000000000606'
 ]
// All drawing coordinates are logical pixels. Opaque clusters get a shared one-pixel contour.
const names=['MOSS 76','DUNE 09','KITE 44','SABLE 8','TUNDRA','ROOK 16','CROW 12','LYNX 5','COBALT','FINCH','BISHOP','AURUM','PULSE','VECTOR','NOVA']
const types=['Scout','Long rifle','Precision','Heavy rifle','Marksman','Carbine','Pump','Compact','Bullpup','Sidearm','Revolver','Sidearm','Arc pistol','Beam rifle','Plasma']
const gear=['Optic','Reflex','Stock','Clip','Cell','Canister','Medkit','Scanner','Armor','Pack']
const ink='#090810',C='090810 16151e 22242d 333844 4c545e 747f89 a6b2b4 d3dfd6 9d2735 f59b45 4ce5b1 42354a 6e5269 a78793 284b88 4892cc ff1982 ff88c3 fff4e1'.split(' ').map(k=>'#'+k)
let A
const dot=(x,y,k)=>{if(x<0||x>=96||y<0||y>=32)throw Error([x,y]);A[y*96+x]=typeof k=='number'?C[k]:k}
function b(x,y,w,h,k){for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)dot(i,j,k)}
function l(x,y,u,v,k){const n=Math.max(1,Math.abs(x-u),Math.abs(y-v));for(let j=0;j<=n;j++)dot(Math.round(x+(u-x)*j/n),Math.round(y+(v-y)*j/n),k)}
function metal(x,y,w,h,a=2){b(x,y,w,h,1);b(x,y,w,h-1,a);b(x,y,w,1,a+1);b(x,y,1,h-1,a+1);if(w>5)b(x+2,y,w>>1,1,a+2)}
function sight(x,y,len=23){
 b(x+4,y+4,len-9,2,1);b(x+7,y+4,len-16,1,null)
 b(x+1,y+1,len-2,3,1);b(x+2,y+1,len-3,1,3)
 for(const [i,w] of [[0,5],[len-8,8]]){b(x+i,y,w,5,1);b(x+i+1,y,w-2,3,2);b(x+i+1,y,w-2,1,4);b(x+i+1,y+3,w-2,1,3)}
 b(x+1,y,1,4,4);b(x+len-2,y,1,4,4);b(x+len-1,y,1,5,0)
 b(x+7,y,2,5,0);b(x+10,y-1,3,2,3);b(x+10,y-1,2,1,5);b(x+10,y+2,3,1,1)
}
function rail(x,y,n){b(x,y,n,2,1);for(let i=0;i<n-1;i+=2)dot(x+i,y,3)}
function reflex(x,y){b(x,y+4,8,1,1);b(x+2,y+1,2,3,3);b(x+4,y,2,4,2);dot(x+4,y,5);dot(x+6,y+3,8)}
function handle(x,y,a=2){for(let i=0;i<7;i++){let X=x-(i>>1);b(X,y+i,4,1,1);b(X,y+i,3,1,a);dot(X,y+i,i%2?3:4)}
 b(x+3,y+4,6,1,2);b(x+8,y,1,4,2);dot(x+4,y+1,2)}
function clip(x,y,h=8){for(let i=0;i<h;i++){let X=x+Math.floor(i*i/22);b(X,y+i,6,1,1);if(i<h-1){b(X+1,y+i,4,1,2);dot(X+2,y+i,3);dot(X+4,y+i,3)}}}
function stock(x,y,n,kind){
 if(kind===1){metal(x,y+1,n,2);metal(x,y+4,n-3,2);l(x+1,y+9,x+n-4,y+5,2);l(x+2,y+9,x+n-4,y+6,1)}
 else{for(let j=0;j<9;j++){let w=j<4?n:n-2-(j-4)*3;if(w>0)b(x,y+j,w,1,j===0?4:j<3?3:j===3?1:2)}
 b(x+3,y+5,5,1,1);l(x+4,y+7,x+11,y+4,3)}
 metal(x,y,3,10);b(x,y+2,1,8,1)
}
function muzzle(x,y,w){metal(x,y-1,w,5);for(let i=2;i<w-1;i+=3)b(x+i,y,1,3,0);b(x+w-1,y,1,3,3)}
function body(x,y,w){metal(x,y,w,7);b(x+1,y+1,w-2,2,3);b(x+3,y+2,7,1,2);dot(x+4,y+4,8);b(x+6,y+4,2,1,0);b(x+w-7,y+1,5,2,1);b(x+w-6,y+1,4,1,5);dot(x+w-3,y+4,4);b(x+1,y+1,1,4,4)}
function gun(i){
 A=Array(3072).fill(null)
 if(i<5){
 const [dark,base,lit,hot]=['073728 056245 0f8458 45b180','884631 c4783b f7b555 ffee9b','733d31 ac6245 d78852 f6c077','1b2029 303847 505a68 8998a6','34362a 666644 99965c d9be76'][i].split(' ').map(s=>'#'+s)
 let end=[70,73,76,79,69][i],fore=[50,54,48,57,46][i]
 metal(31,13,end-31,3)
 if(i===3)muzzle(end-2,13,8)
 if(i===0){metal(end-3,12,5,5);b(end-2,11,2,1,3)}
 if(i===1)metal(end-4,13,7,3)
 if(i===2){metal(end-5,12,3,4);b(end-5,9,1,4,2);b(40,13,32,2,base);b(44,13,25,1,lit)}
 if(i===4){metal(39,12,35,5);b(40,12,32,1,lit);b(41,13,32,2,base);b(40,15,33,1,dark)}
 handle(20,17);metal(30,17,8,i===3?6:4);b(32,18,1,3,4);b(35,18,1,3,4)
 b(3,13,fore-3,5,dark);b(4,13,fore-4,3,base);b(5,13,fore-7,1,lit);b(19,14,fore-20,2,lit)
 b(25,14,10,1,hot);b(4,16,15,4,base);b(4,19,7,2,dark);b(4,20,4,2,dark)
 if(i===0||i===3){b(7,16,11,4,null);b(7,20,11,1,dark);b(11,16,1,3,dark);b(14,16,2,3,base);b(7,12,10,1,base)}
 if(i===1){b(7,18,2,3,null);b(3,11,12,2,2);b(4,11,9,1,4);b(9,16,3,1,dark);b(15,15,3,1,dark);b(17,16,2,2,lit)}
 if(i===2||i===4){b(7,15,9,4,null);b(14,17,4,3,null);l(9,20,16,16,lit);l(6,20,13,17,base);b(5,13,11,1,hot);b(19,16,2,6,base)}
 if(i===3){b(5,14,12,1,1);b(5,15,12,1,null);b(37,17,13,3,1);b(39,17,10,2,null);b(52,15,4,4,3);rail(25,11,26)}
 metal(2,13,2,9);b(19,12,20,2,2);b(21,12,10,1,4);b(22,14,2,3,3);dot(23,14,6)
 for(let j=35;j<fore-3;j+=6)b(j,15,4,1,dark)
 if(i===2){b(31,16,16,1,hot);rail(43,11,14);metal(48,16,5,2)}
 sight([17,19,18,21,16][i],6,[24,26,22,25,22][i])
 if(i===0){b(32,14,16,2,base);for(let j=33;j<48;j+=6)b(j,15,4,1,dark);b(20,16,2,2,4)}
 if(i===1){b(6,17,11,2,lit);b(12,19,6,2,base);b(6,20,3,2,1);b(28,15,20,1,hot);b(31,16,5,1,dark);b(34,18,3,2,3);b(40,6,3,2,4)}
 if(i===2){b(28,17,11,4,null);b(24,17,5,1,dark);b(32,16,16,1,dark);b(29,17,1,2,2);b(7,18,5,1,null);b(54,13,12,1,hot);b(43,9,1,2,3)}
 if(i===3){b(4,11,11,2,3);b(5,11,7,1,5);b(4,16,14,3,null);b(6,19,11,2,null);b(4,17,12,1,4);b(39,17,11,3,null);b(39,20,12,1,2);b(33,18,1,4,4);b(54,14,2,3,1)}
 if(i===4){b(30,17,9,4,null);metal(30,17,6,6);b(32,18,2,4,3);b(4,16,3,5,dark);b(8,16,2,3,base);b(15,19,2,2,1);b(7,12,6,1,base);b(37,12,2,5,2);b(43,13,24,1,lit)}
 }else if(i<9){
 if(i===5){
 stock(2,13,19,0);body(20,12,20);handle(24,18);clip(34,18,10)
 metal(39,12,23,6);rail(23,10,39);rail(40,17,20)
 for(let n=40;n<61;n+=2){b(n,13,1,3,1);dot(n,13,4)}
 metal(62,13,9,3);muzzle(69,13,5);reflex(27,5);metal(37,6,6,4);b(39,7,3,1,5)
 }else if(i===6){
 stock(2,12,16,1);body(18,12,20);handle(22,18);metal(35,12,26,3);metal(36,15,21,3)
 metal(39,14,14,5,3);for(let j=40;j<53;j+=2)b(j,15,1,3,2);b(56,10,2,2,3)
 rail(21,10,16);reflex(21,5);b(25,13,9,1,5)
 }else if(i===7){
 metal(3,15,15,2);metal(2,13,2,10);body(17,12,20);rail(19,10,15);reflex(23,5)
 handle(21,18);clip(21,20,7);metal(34,13,8,4);metal(42,12,14,6);b(44,13,1,4,1)
 for(let j=29;j<39;j+=2)b(j,14,1,3,1);metal(34,18,3,5)
 }else{
 metal(2,11,23,8);b(3,12,18,2,3);b(5,17,6,4,2);metal(12,18,7,7)
 body(23,12,20);handle(26,18);metal(41,13,13,4);metal(53,12,9,5);sight(17,5,20)
 b(33,20,11,2,2);l(43,21,47,16,3);b(38,14,13,1,5);rail(40,11,8)
 }
 }else if(i<12){
 if(i===10){
 metal(8,13,10,6);metal(17,13,14,3,3);b(29,12,2,1,4);b(10,12,6,6,3);b(11,13,4,1,5);b(11,16,4,1,2);l(7,11,10,14,4);handle(8,18);b(4,21,5,4,'#713b2b');b(5,21,3,2,'#af6945')
 }else{
 const gold=i===11
 handle(7,17);b(4,21,5,3,2);b(5,20,4,2,3);b(5,24,4,1,1)
 metal(5,14,gold?22:17,4);metal(4,12,gold?22:17,4,3)
 b(6,11,2,1,2);dot(gold?24:19,11,10);b(10,13,5,1,1)
 if(gold){b(6,12,20,1,'#fff2a3');b(5,13,21,2,'#e5ac47');b(6,15,17,1,'#a25c34');b(9,13,1,2,'#fffeb5');b(15,13,7,1,'#ffda68');b(6,19,2,3,4)}
 else{b(6,13,3,2,2);b(12,13,7,1,5);metal(15,17,5,2);dot(8,17,8)}
 }
 }else{
 const z=i===13?12:0
 if(z){stock(2,13,17,1);metal(42,13,19,3);b(45,14,13,1,16);muzzle(59,13,5);sight(20,6,18)}
 if(i===14){for(let j=0;j<9;j++){b(4+j,12+Math.floor(j/2),4,3,11);b(4+j,12+Math.floor(j/2),2,1,15)}b(6,16,9,3,2);b(12,10,9,3,11);b(15,9,6,1,13)}
 handle(9+z,17,11);metal(6+z,12,24,6);b(8+z,12,19,2,12);b(10+z,12,14,1,13)
 b(21+z,14,12,2,3);b(26+z,14,5,1,6);b(27+z,16,3,2,null);b(23+z,16,4,1,14);b(12+z,14,6,5,11);l(14+z,13,18+z,17,16)
 b(16+z,16,2,1,17);b(17+z,12,2,2,15);dot(18+z,12,7)
 if(i===12){l(9,22,13,25,15);l(14,25,20,19,14);l(14,24,19,19,15);b(5,13,3,2,14)}
 if(i===14){b(6,12,6,4,2);b(9,11,1,3,15);b(15,15,3,3,16);dot(16,16,18);b(6,22,4,3,12);b(6,24,4,1,16);b(3,12,4,4,14);b(4,12,3,1,15);l(18,18,24,26,11);l(19,18,25,26,12);l(25,26,25,19,11);b(20,18,6,2,2);dot(24,24,16)}
 }
 detail(i)
 if(i===1){
  b(6,14,9,2,'#ffbe5a');b(6,13,7,1,'#ffdd80');b(13,16,4,2,'#ffc561');b(9,15,2,1,'#8f4829')
  b(17,15,3,3,1);dot(18,15,5);b(20,14,1,4,'#ffce6a');b(32,15,9,1,'#ee9e4f')
  b(41,15,9,1,'#ac5c2b');dot(49,15,1);b(50,14,3,1,'#ffdd86')
 }
 if(i===5){b(6,16,7,2,null);b(6,18,4,2,null);b(9,17,2,1,null);b(48,18,4,5,2);b(48,19,1,3,3);b(47,18,6,1,1);dot(49,20,4)}
 if(i===6){b(0,11,17,13,null);b(18,4,21,8,null);metal(17,12,6,6);metal(32,18,9,7);b(33,20,5,2,3);b(20,20,4,4,'#693b25');b(19,23,3,2,'#874c2d');dot(22,21,'#dc8c41');b(44,14,7,1,5);b(52,14,5,1,2)}
 if(i===11){b(19,16,9,2,null);b(22,15,5,3,null);b(5,23,3,1,'#d59436');dot(7,20,'#ffdf78');b(5,15,5,1,'#a05d2e');b(19,12,4,1,'#ffed87')}
 if(i===12){l(9,20,14,23,14);l(12,21,15,22,15);l(13,22,17,18,9);l(13,23,17,19,9);l(7,18,3,21,12);l(7,19,4,22,13);b(15,13,9,1,13);b(16,14,6,1,12);dot(24,16,16)}
 return outline()
}
function outline(){
 let a=A.slice();A.forEach((k,j)=>{if(k)for(const d of [-96,-1,1,96])if(!A[j+d])a[j+d]=ink})
 let pts=a.flatMap((k,i)=>k?[i]:[]),xs=pts.map(j=>j%96),ys=pts.map(j=>j>>0).map(j=>Math.floor(j/96))
 const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x+1,h=Math.max(...ys)-y+1
 return {w,h,p:Array.from({length:w*h},(_,i)=>a[(y+Math.floor(i/w))*96+x+i%w])}
}
function item(i){
 A=Array(3072).fill(null)
 switch(i){
 case 0:sight(5,8,20);break
 case 1:reflex(5,8);rail(5,13,9);break
 case 2:stock(4,7,16,1);break
 case 3:clip(5,7,11);b(6,6,4,1,9);break
 case 4:metal(6,8,8,12);b(8,6,4,2,4);for(let j=0;j<3;j++)b(8,11+3*j,4,2,15+j);break
 case 5:metal(3,8,22,7);b(6,8,1,7,1);b(9,8,1,7,1);break
 case 6:metal(4,8,15,12,3);b(5,9,13,9,8);b(10,10,3,7,7);b(8,12,7,3,7);break
 case 7:metal(5,8,11,13);b(6,9,9,7,1);l(7,14,11,10,10);dot(13,13,10);b(13,4,1,4,4);b(7,17,4,1,5);break
 case 8:metal(6,9,14,11);for(let j of [6,17])metal(j,5,3,7);for(let j of [11,14,17])b(8,j,10,1,4);break
 case 9:metal(5,7,14,15);metal(7,5,10,6,3);metal(8,14,8,7);for(let j of [6,16])b(j,9,2,7,1);b(10,11,4,2,9)
 }
 return outline()
}
const imgs=names.map((_,i)=>gun(i)),parts=gear.map((_,i)=>item(i))
function paint(c,I,x,y,s=1,shade=false){
 I.p.forEach((k,j)=>{if(k){c.fillStyle=shade||k;c.fillRect(x+j%I.w*s,y+Math.floor(j/I.w)*s,s,s)}})
}
function draw(c,I,x,y,s=1){
 paint(c,I,x-2*s,y+2*s,s,'#22162372');paint(c,I,x,y,s)
}
function wall(){
 const el=document.createElement('canvas');el.width=366;el.height=252
 const c=el.getContext('2d');function box(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
 box(0,0,366,252,'#54413a');box(2,2,362,248,'#987960');box(3,3,360,246,'#896e57')
 for(let x of [6,355])for(let y of [6,241]){box(x,y,5,5,'#493437');box(x+1,y+1,3,3,'#b19169');box(x+1,y+2,3,1,'#664738')}
 const text=(s,x,y,k)=>{for(const ch of s){let code=alphabet['0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ+-.'.indexOf(ch)];if(code)for(let j=0;j<7;j++)for(let t=0;t<5;t++)if(parseInt(code.slice(2*j,2*j+2),16)&16>>t)box(x+t,y+j,1,1,k);x+=6}}
 text('OPENFX',17,7,'#201624');text('FIELD KIT',62,7,'#ffdaa0');text('ARMORY  01',289,7,'#201624')
 box(13,18,340,1,'#674e42');box(13,19,340,1,'#ad8967')
 imgs.forEach((I,i)=>{const x=69+114*(i%3),y=26+Math.floor(i/3)*42
 text(names[i],x-3*names[i].length,y,'#1c131a')
 draw(c,I,x-Math.floor(I.w/2),y+21-Math.floor(I.h/2))})
 box(13,234,340,1,'#674e42')
 text('15 WEAPONS',17,239,'#211720');text('SELIM.PY',301,239,'#211720')
 return el
}
function detail(i){
 const tick=(x,y)=>{dot(x,y,5);dot(x+1,y,1)}
 const rib=(x,y,n)=>{for(let a=0;a<n;a++){b(x+a*2,y,1,2,1);dot(x+a*2,y,3)}}
 const glass=(x,y)=>{b(x,y,1,3,3);dot(x,y,6);dot(x,y+1,'#466076')}
 if(i<5){
 let x=[17,19,18,21,16][i],len=[24,26,22,25,22][i]
 glass(x+len-2,7);b(x+len-6,7,3,1,3);b(x+2,7,2,1,3)
 dot(x+8,7,4);dot(x+11,5,4);dot(x+11,6,1)
 b(x+5,10,3,1,1);b(x+len-10,10,2,1,2)
 b(23,13,6,1,1);b(24,13,3,1,4);dot(22,15,6)
 dot(20,18,3);dot(19,20,3);dot(18,22,3)
 b(3,14,1,3,3)
 }
 switch(i){
 case 0:b(5,13,6,1,'#128254');dot(12,14,1);dot(18,15,4);b(29,14,2,2,2);b(26,16,2,1,1);b(53,13,11,1,3);tick(66,13);b(69,12,2,1,5);break
 case 1:b(4,13,8,1,'#fede81');b(10,16,4,1,'#b9672e');dot(7,15,1);b(15,17,2,1,'#f6be54');b(30,16,1,2,1);b(37,14,8,1,'#ffe388');tick(48,15);b(64,13,4,1,2);rib(70,13,3);break
 case 2:b(5,13,5,1,'#ffd180');b(9,14,4,1,'#94503d');b(14,13,3,1,'#eeb779');dot(19,15,1);b(22,17,2,1,'#833e35');b(32,15,4,1,'#834637');b(47,14,10,1,'#b4653c');b(59,13,4,1,'#ffcf88');b(69,14,4,1,3);break
 case 3:rib(43,14,4);b(24,14,6,1,5);b(19,14,2,3,3);dot(20,15,6);b(56,12,2,5,2);tick(59,13);b(72,13,4,1,2);b(79,12,3,1,5);break
 case 4:b(4,15,2,1,1);b(11,14,4,1,1);dot(16,15,5);b(24,15,4,1,'#d1b97c');dot(29,16,1);b(32,19,1,2,5);b(45,12,14,1,'#b3a263');b(68,13,3,1,'#a7945e');break
 case 5:case 6:case 7:case 8:{
 const x=[20,18,17,23][i-5]
 tick(x+3,13);dot(x+7,16,2);b(x+12,14,3,1,'#62727a');dot(x+15,14,5);b(x+11,16,4,1,3);tick(x+10,17);b(x+2,15,1,2,1)
 if(i===5){b(7,14,9,1,4);l(5,19,10,17,3);b(35,20,1,3,4);b(37,24,1,2,3);rib(41,15,10);b(52,12,4,1,5);glass(41,6);dot(64,14,4);b(63,13,1,3,1)}
 if(i===6){b(29,14,6,1,1);b(29,14,4,1,4);b(37,13,11,1,5);b(54,15,1,3,1);b(59,12,2,1,5);dot(26,6,6)}
 if(i===7){b(18,14,4,1,4);b(17,15,2,2,2);dot(26,6,6);b(47,13,6,1,3);b(48,12,4,1,4);b(41,14,2,2,5);dot(24,20,3)}
 if(i===8){glass(35,6);b(5,14,10,1,1);b(6,12,7,1,4);rib(13,20,3);rib(42,15,4);b(49,13,1,2,1);b(54,12,4,1,4);b(9,17,4,1,3)}
 break}
 case 9:rib(6,13,2);b(15,13,4,1,6);b(18,15,3,1,2);dot(7,20,4);dot(6,22,4);break
 case 10:b(9,14,2,3,2);dot(8,16,5);b(12,15,3,1,4);b(17,13,8,1,6);dot(27,13,3);dot(6,21,'#df8d52');dot(7,23,'#49272a');break
 case 11:b(7,12,4,1,18);b(13,14,5,1,'#c7852a');b(21,13,2,1,'#ffef89');dot(6,22,5);dot(9,17,9);break
 case 12:case 13:case 14:{
 const x=i===13?12:0
 b(7+x,13,3,1,13);b(19+x,13,5,1,13);dot(21+x,13,6);b(21+x,15,2,1,1);dot(25+x,14,16);dot(30+x,14,17);dot(11+x,17,15)
 if(i===13){glass(36,7);rib(48,13,3);dot(21,19,15);b(41,14,2,1,13);b(23,6,2,1,16)}
 if(i===14){b(12,11,5,1,12);dot(19,10,17);dot(9,16,15);b(20,18,4,1,12);dot(24,21,16)}
 }}
}


export {names,types,gear,imgs,parts,paint,draw,wall}

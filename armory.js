// Hand-plotted silhouettes. Palette stops belong to the enchantment, independent of metal and leather.
export const armory=[
 ['Winter Oath','Greatsword','182763 2351a3 278be1 31dafa a2fff9 ffffff'],
 ['Pyre Fang','Flamberge','461431 9f2439 ec4223 ff8a25 ffd85e fff9ca'],
 ['Orchid Edge','Katana','321245 771f75 ca329d fc67bd ffacd7 fff5ff'],
 ['Thunderhead','War axe','232052 4233a9 8156f1 b080ff eecaff ffffff'],
 ['Briar Song','Longbow','113538 126052 1aaf70 5ee673 d7fa73 fffdd5'],
 ['Lunar Tide','Moon staff','172666 2358ac 17a1bc 45efdf b1ffed fffeff'],
 ['Ash Archive','Grimoire','441238 902547 e43940 ff7747 ffd584 fff7d5'],
 ['Wisp Dew','Elixir','122e52 136781 1abfb0 49edb3 a4ffbc ffffff'],
 ['Seraph Eye','Relic','331452 6632bb a43ee5 f15af9 ffaeef fffae5'],
 ['Ion Viper','Pulse rifle','20275c 2452a5 1474ee 2acafa 97fffe ffffff'],
 ['Neon Jackal','Sidearm','351846 682578 bf338e ff4bb7 ff98e5 fff3ff'],
 ['Helix Core','Plasma cannon','54183a b33343 ef5929 ff982a ffdd62 fffada']
].map(row=>[...row,.36])

import {loot} from './loot.js'
const palette=Object.fromEntries([...'knsuvwabcdefgh'].map((key,i)=>[key,'#'+
 '090918 231d38 434568 737ca5 b9cae5 fffaff 53203b 9e492e e18a31 ffd163 fff1bd 590f35 b12051 ff4872'.split(' ')[i]]))
const tile=document.createElement('canvas')
tile.width=tile.height=64
const ctx=tile.getContext('2d')
const {sin,cos,round:R,PI,max,min}=Math
// Coordinates in the local icon grid. Each socket has its own flash interval.
const sockets=[[10,31],[11,30],[11,31],[23,13],[9,22],[26,6],[19,12],[13,26],[21,17],[30,11],[27,7],[29,9]]
export function drawItem(dest,id,t,{colors:C,density=.55,glow=.55,seed=1}){
 const rows=loot[id],w=rows[0].length,h=rows.length
 const x0=32-(w>>1),y0=32-(h>>1),a=2*PI*t
 const [cx,cy]=sockets[id]
 const dot=(x,y,k)=>{ctx.fillStyle=k;ctx.fillRect(x0+R(x),y0+R(y),1,1)}
 ctx.clearRect(0,0,64,64)
 ctx.fillStyle=palette.k
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(rows[y][x]!=='.'){
   ctx.fillRect(x0+x-1,y0+y,3,1)
   ctx.fillRect(x0+x,y0+y-1,1,3)
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let k=rows[y][x]
   if(k==='.')continue
   let color=palette[k]
   if(!color){
     let phase=id>=9?-x*.43:id===1?y*.72+x*.5:id===3?x*.38:y*.18
     let v=+k
     if(v>0&&v<5)v+=R(1.04*glow*sin(a+phase))
     if(id<3&&y<29&&Math.abs(y-x-32+80*t)<2)v++
     color=C[max(0,min(5,v))]
   }
   dot(x,y,color)
 }
 if(id===4){
   for(let y=6;y<39;y++)dot(18,y,palette.d)
   for(let x=4;x<=19;x++)dot(x,22,C[4])
 }
 if(id===6){
   // Brass corner studs, chain links and a garnet with a dark socket.
   for(const [x,y] of [[15,4],[29,7],[20,25],[5,22]]){
     dot(x,y,palette.e);dot(x-1,y,palette.c);dot(x,y+1,palette.c)
   }
   for(let x=4;x<=28;x++){
     const y=16+R(1.7*sin(x*.3))
     dot(x,y+1,palette.f);dot(x,y,x%3?palette.d:palette.b)
   }
   for(let j=-5;j<=5;j++)for(let i=-4;i<=4;i++){
     const d=Math.abs(j)+Math.abs(i)
     if(d<=5)dot(19+i,12+j,d===5?palette.f:d===4?palette.d:i+j<0?C[3]:C[1])
   }
 }
 if(id===7){
   for(let i=0;i<4;i++){
     const u=(t+i*.37)%1
     if(u>.13&&u<.88)dot(9+i*3+sin(a+i),31-u*8,C[4])
   }
 }
 if(id===8){
   const dx=R(1.5*sin(a))
   for(let y=-3;y<=3;y++)for(let x=-4;x<=4;x++){
     if(x*x+y*y<20)dot(cx+x,cy+y,Math.abs(x-dx)<1.1?palette.k:C[2+R(2*max(0,sin(a+x*.8)))])
   }
   dot(cx+dx-1,cy-2,C[5])
 }
 if(id===11){
   for(let i=0;i<5;i++){
     for(let y=5;y<=13;y++)dot(20+3*i,y,y===5?palette.v:y===6?palette.s:palette.n)
   }
 }
 if(id===11)for(let x=22;x<36;x+=3)for(let y=7;y<=11;y++)dot(x,y,C[3+R(1.4*cos(a-x*.44))])
 const flash=(x,y,phase)=>{
   const r=R(min(3,glow*4)*max(0,cos(a-phase*PI*2))**22)
   if(!r)return
   for(let d=-r;d<=r;d++){dot(x+d,y,C[4]);dot(x,y+d,C[4])}
   dot(x,y,C[5])
 }
 flash(cx,cy,.35)
 const [x,y]=[[29,6],[20,14],[28,9],[13,7],[17,3],[18,13],[27,6],[11,5],[9,11],[18,4],[9,5],[10,9]][id]
 flash(x,y,.78)
 for(let i=0;i<R(density*6);i++){
   const u=(t+i*.384+seed*.21)%1
   if(u<.2||u>.72)continue
   const x=cx+(i%2?1:-1)*(7+R(4*cos(seed+i))),y=cy-R(11*u)
   if(rows[y]?.[x]==='.'||!rows[y]?.[x])dot(x,y,C[u<.5?3:2])
 }
 dest.imageSmoothingEnabled=false
 dest.drawImage(tile,0,0,dest.canvas.width,dest.canvas.height)
}

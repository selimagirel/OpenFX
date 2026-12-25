// All mutations are confined to a single screen's sample state.
const saves=[
 ['SUNSET KEEP','04H 18M','72','24 DEC 18.30'],
 ['FROST HALL','01H 35M','35','23 DEC 12.45'],
 ['PINE RIDGE','00H 52M','18','22 DEC 09.15']
]
const recipes=[[0,1,2],[5,6,8],[7,3,4]]
const costs=i=>[2+i%3,1+i%2,1]
const quests=[
 ['LAST EMBER','LIGHT THE BEACON','FIND THE KEEP','LIGHT THE PYRE',1],
 ['COLD TRAIL','RESCUE THE SCOUT','CROSS THE LAKE','FREE THE SCOUT',0],
 ['MOON SEAL','OPEN THE VAULT','TAKE THE KEY','BREAK THE SEAL',8],
 ['WILD HUNT','CLEAR THE WOODS','FIND THE PACK','DEFEAT THE WOLF',4],
 ['FIRST LIGHT','REACH HIGH PASS','FIND THE PASS','MEET LYRA',5],
 ['LOST LORE','FIND THE CODEX','ENTER THE RUINS','READ THE BOOK',6]
]
const rewards=['ICE VEIL','SUN FLARE','NIGHT CUT','THUNDER','WILD SHOT','MOON WELL','OLD LORE','DEW DROP','SERAPH']
const effects=['+8 DEF','+6 FIRE','+9 ATK','+4 STUN','+7 AIM','+8 MP','+5 XP','+20 HP','+6 LUCK']
const draft=(q,i)=>([0,5,8][i]+(q.roll||0))%9
const zones=['HIGH PASS','SALT PORT','OLD KEEP']

export function interact(q,action,i){
 switch(action){
 case 'wear':q.gear??=[0,5,8,7];q.gear[i%4]=i;break
 case 'sound':q[i]=!q[i];break
 case 'resolution':q.open=!q.open;break
 case 'display':q.res=i;q.open=false;break
 case 'tradeTab':q.tab=i;q.scroll=q.pick=0;q.qty=1;break
 case 'quantity':q.qty=Math.max(1,Math.min(9,(q.qty||1)+i));break
 case 'trade':{
   const qty=q.qty||1,price=i*qty
   q.bag??=Object.fromEntries(q.owned.map(n=>[n,1]))
   const held=q.bag[q.pick]||0
   if(q.tab?held<qty:q.gold<price){q.notice=q.tab?'NOT ENOUGH ITEMS':'NEED GOLD';break}
   q.gold+=q.tab?price:-price
   q.bag[q.pick]=held+(q.tab?-qty:qty)
   q.notice=q.tab?'SOLD':'PURCHASED';break
 }
 case 'saveAction':
   q.files??=saves.slice()
   if(q.copy!=null){
     if(q.copy!==i)q.files[i]=q.files[q.copy]
     q.copy=null
   }else if(q.tab)q.files[i]=saves[0]
   else if(q.files[i])q.notice='LOADED SLOT '+(i+1)
   break
 case 'copy':q.copy=q.copy===i?null:i;break
 case 'remove':q.deleting=i;q.copy=null;break
 case 'erase':if(i){q.files??=saves.slice();q.files[q.deleting]=null}q.deleting=null;break
 case 'craft':{
   const need=costs(recipes[q.tab][q.pick]),stock=q.stock||[12,7,4]
   if(need.some((v,j)=>v>stock[j])){q.notice='NEED MATERIALS';break}
   q.stock=stock.map((v,j)=>v-need[j]);q.made=(q.made||0)+1;break
 }
 case 'track':q.tracked=q.tracked===i?null:i;break
 case 'travel':q.location=i;q.panX=[66,0,-66][i]*q.zoom;q.panY=[22,-44,22][i]*q.zoom;break
 case 'center':q.panX=q.panY=0;q.zoom=1;break
 case 'reroll':q.roll=((q.roll||0)+1)%9;q.choice=null;break
 case 'claim':q.choice=i;break
 case 'result':q.tab=1-q.tab;break
 case 'go':return i
 }
}
export function adventure(id,q,t,D){
 const {layer,frame,slot,heading,button,hit,meter,txt,art,b,p,line,diamond,ring,spark,c,ink,raised,base,gold,white,mint,red,blue,violet,muted,items,prices,portrait,well,band,focus}=D
 const {floor:F,round:R,sin,cos,PI}=Math,a=t*2*PI
 const tabs=(names,x,y,w,action='category')=>names.forEach((v,i)=>button(v,x+i*w,y,w-2,action,i,q.tab===i))
 function panel(name,x,y,w,h){layer(name);frame(x,y,w,h,base,gold,true)}
 function icon(x,y,k,col){
   const glyph=[
     ['..x..','.xxx.','xx.xx','.xxx.','..x..'],
     ['x...x','xx.xx','.xxx.','..x..','..x..'],
     ['..x..','.xxx.','xxxxx','.xxx.','.x.x.'],
     ['.xxx.','x...x','xx.xx','.xxx.','..x..']
   ][k%4]
   glyph.forEach((s,j)=>[...s].forEach((v,i)=>{if(v==='x')p(x+i-2,y+j-2,col)}))
 }
 function hero(x,y){
   layer('paperdoll')
   const colors=[ink,'#2e1d39','#674060','#95596a','#d19c7f',gold,white,blue,'#8e799d','#e3c0a7']
   const rows=[
    '.......11111.......','.....112333211.....','....12333222221....',
    '...1233211233221...','...1321155212321...','..123125522122221..',
    '..122129999912221..','..121949999491221..','..121916999161221..',
    '..121917949171221..','..122149494941221..','..123214999412321..',
    '.12221115551112221.','.12115533333551121.','.11185127772158111.',
    '.12188122222188121.','1211411855581141121','1211411555551141121',
    '1215512322232155121','1214412855582144121','1211118511158111121',
    '121.12311.11321.121','11..12511.11521..11','....12151.15121....',
    '....11511.11511....','....1821...1281....','...15551...15551...',
    '..111111...111111..']
   rows.forEach((r,j)=>[...r].forEach((v,i)=>{if(v!=='.')b(x+2*i,y+2*j,2,2,colors[+v])}))
   spark(x+18,y+30)
 }
 if(id===2){
   heading('NIGHT MARKET',q.gold+' G')
   panel('shop',6,32,158,142);tabs(['BUY','SELL'],14,40,70,'tradeTab')
   const cost=i=>q.tab?F(prices[i]/2):prices[i]
   for(let j=0;j<4;j++){
     const i=j+q.scroll,y=61+24*j
     layer('stock-'+i);frame(14,y,126,23,i===q.pick?focus:base,i===q.pick?gold:muted)
     art(i,26,y+11,21);txt(items[i],39,y+8);txt(cost(i)+'G',110,y+8,gold)
     hit('pick',i,14,y,126,23)
   }
   button('-',142,61,14,'scroll',q.scroll-1);button('+',142,139,14,'scroll',q.scroll+1)
   layer('rail');b(148,80,2,57,ink);b(146,81+q.scroll*6,6,8,gold)
   panel('inspect',168,32,146,142)
   const n=q.pick,count=q.qty||1
   art(n,241,63,46);layer('comparison');txt(items[n],241,90,gold,true)
   txt('ATK '+(12+n)+' VS 16  '+(n>=4?'+':'')+(n-4),241,102,n>=4?mint:red,true)
   txt('OWNED '+(q.bag?.[n]??+q.owned.includes(n)),241,113,white,true)
   button('-',191,124,20,'quantity',-1);txt('QTY '+count,241,129,white,true);button('+',271,124,20,'quantity',1)
   button((q.tab?'SELL ':'BUY ')+cost(n)*count+'G',191,145,100,'trade',cost(n),true)
 }else if(id===13){
   heading('SAVE ARCHIVE','PROFILE 01')
   tabs(['LOAD','SAVE'],8,31,62,'tab')
   txt(q.copy!=null?'PICK DESTINATION':'LOCAL DEMO',q.copy!=null?204:241,36,mint)
   ;(q.files||saves).forEach((f,i)=>{
     const y=51+i*41
     layer('file-'+i);frame(7,y,306,39,base,q.copy===i?mint:muted)
     if(f){
       const k=saves.findIndex(v=>v[0]===f[0]),tone=[gold,blue,mint][k]
       layer('biome');b(12,y+4,48,30,[band,focus,well][k]);diamond(46,y+13,6,tone)
       for(let j=0;j<48;j++){
         const h=R(7+5*sin(j*.17+k)+3*cos(j*.36))
         b(12+j,y+34-h,1,h,raised);p(12+j,y+34-h,tone)
       }
       for(let j=0;j<4;j++)b(16+j*5,y+16+j%2*3,4,12,ink)
       spark(23,y+10,k)
       layer('file-info');txt(f[0],66,y+6,gold);txt(f[1]+'  '+f[2]+' PCT',66,y+16);txt(f[3],66,y+26,mint)
       button('COPY',219,y+11,39,'copy',i);button('DELETE',261,y+11,46,'remove',i)
     }else txt('EMPTY',69,y+16,muted)
     button(q.copy!=null?'HERE':q.tab?'SAVE':f?'LOAD':'FREE',165,y+11,51,'saveAction',i,!!f)
   })
   if(q.deleting!=null){
     D.layout.buttons.length=0;layer('shade');c.globalAlpha=.75;b(0,0,320,180,ink);c.globalAlpha=1
     panel('warning',61,54,198,71);txt('DELETE SLOT '+(q.deleting+1),160,67,red,true)
     txt('THIS CANNOT BE UNDONE.',160,81,white,true)
     button('CANCEL',78,96,76,'erase',0);button('DELETE',166,96,76,'erase',1,true)
   }
 }else if(id===14){
   heading('EQUIPMENT','LYRA   LV 12')
   panel('gear',6,32,121,142);hero(47,55)
   const eq=q.gear||[0,5,8,7]
   eq.forEach((n,i)=>{const x=i%2?92:15,y=49+F(i/2)*32;slot(x,y,26,28,n);hit('pick',n,x,y,26,28)})
   layer('attributes');txt('HP 124   MP 86',67,123,white,true)
   txt('ATK '+(24+eq[0]+eq[1])+'  DEF '+(14+eq[2]+eq[3]),67,136,mint,true)
   meter(22,151,89,.84,red)
   tabs(['ALL','ARMS','RELICS'],131,33,61)
   const ids=[[0,1,2,3,4,5,6,7,8,9,10,11],[0,1,2,3,4,5,9,10,11],[6,7,8]][q.tab]
   ids.forEach((n,j)=>{const x=132+j%6*30,y=55+F(j/6)*31;slot(x,y,29,30,n,q.pick===n);hit('pick',n,x,y,29,30)})
   panel('tooltip',131,120,182,53);b(140,129,164,12,band);txt(items[q.pick],142,131,gold);txt('SLOT '+(q.pick%4+1),142,144)
   txt('+'+(q.pick+2)+(q.pick%4<2?' ATK':' DEF'),142,155,mint)
   button(eq.includes(q.pick)?'WORN':'EQUIP',228,139,72,'wear',q.pick,true)
 }else if(id===15){
   heading('EMBER FORGE','CRAFTED '+(q.made||0))
   tabs(['STEEL','ARCANE','TOOLS'],7,32,53)
   recipes[q.tab].forEach((n,j)=>{
     const y=54+j*39
     layer('recipe');frame(7,y,155,36,j===q.pick?focus:base,j===q.pick?gold:muted)
     art(n,27,y+17,33);txt(items[n],51,y+14);hit('pick',j,7,y,155,36)
   })
   const n=recipes[q.tab][q.pick],stock=q.stock||[12,7,4]
   panel('anvil',166,32,148,142);b(175,89,130,10,base);ring(240,64,23,muted)
   for(let j=0;j<10;j++)p(240+R(26*cos(j)),84-F((t*40+j*7)%42),j%2?gold:red)
   art(n,240,64,44);layer('requirements');txt('OWNED    NEEDED',240,92,gold,true)
   costs(n).forEach((v,j)=>{
     const x=196+j*44
     slot(x-13,103,26,25,[8,7,6][j]);txt(stock[j],x-5,131,stock[j]<v?red:mint,true);line(x-1,138,x+2,130,muted);txt(v,x+7,131,white,true)
   })
   button('CRAFT',193,145,94,'craft',0,true)
 }else if(id===16){
   heading('UNIT RECORD','LYRA  LV 12')
   panel('identity',7,32,105,141);portrait(29,46);txt('RANGER',59,115,gold,true)
   meter(18,132,82,.71,mint);txt('710 OF 1000',59,146,white,true)
   panel('stats',116,32,197,141)
   ;['HP','MP','ATK','DEF'].forEach((v,i)=>{
     const y=46+i*17
     txt(v,129,y);meter(156,y,111,[.86,.63,.74,.52][i],[red,blue,gold,mint][i]);txt([124,86,48,32][i],277,y)
   })
   layer('resistance');txt('RESIST',129,117,gold)
   ;[red,blue,mint].forEach((k,i)=>{icon(179+i*39,120,i,k);txt([20,35,10][i],186+i*39,117,k)})
   ;[5,1,8].forEach((v,i)=>{slot(129+i*30,134,27,27,v,q.pick===i);hit('pick',i,129+i*30,134,27,27)})
   txt(['+8 MANA','-4 DEF','+5 LUCK'][q.pick],261,144,q.pick===1?red:mint,true)
 }else if(id===17){
   heading('QUEST LOG',q.tracked!=null?'TRACKING '+quests[q.tracked][0]:'JOURNAL')
   tabs(['ACTIVE','DONE'],7,32,62)
   for(let i=0;i<3;i++){
     const y=56+i*37
     button(quests[i+q.tab*3][0],7,y,122,'pick',i,i===q.pick,31)
     if(!i)icon(18,y+7,0,red)
   }
   const n=q.pick+q.tab*3,v=quests[n]
   panel('objectives',133,32,180,141)
   b(142,42,162,17,band);txt(v[1],223,47,gold,true)
   b(143,97,160,40,'#ad976f')
   for(let j=0;j<16;j++){b(143+j*10,97,3,1,well);b(149+j*10,136,3,1,well)}
   for(let j=0;j<2;j++){
     const y=66+17*j
     b(147,y,8,8,ink);if(q.tab||!j){line(148,y+3,150,y+6,mint);line(150,y+6,154,y+1,mint)}
     txt(v[j+2],162,y,j&&!q.tab?white:muted)
   }
   slot(147,101,33,33,v[4]);txt('150 G   +80 XP',189,114,'#251e16')
   if(!q.tab)button(q.tracked===n?'UNTRACK':'TRACK ON HUD',151,143,144,'track',n,true)
   else txt('COMPLETE',223,147,mint,true)
 }else if(id===18){
   heading('WAYFINDER',zones[q.location||0])
   panel('atlas',6,32,222,141)
   c.save();c.beginPath();c.rect(11,37,212,131);c.clip()
   const pt=(i,j)=>[R(117+q.panX+(i-4)*22*q.zoom),R(103+q.panY+(j-2)*22*q.zoom)]
   const rows=['001111000','011001110','110111011','011101110','000111000']
   layer('rooms')
   rows.forEach((row,j)=>[...row].forEach((v,i)=>{
     const [x,y]=pt(i,j),r=R(8*q.zoom)
     if(v==='0'){for(let u=-r;u<r;u+=3)for(let z=-r;z<r;z+=3)p(x+u,y+z,raised);return}
     for(const [di,dj] of [[1,0],[0,1]])if(rows[j+dj]?.[i+di]==='1')line(x,y,...pt(i+di,j+dj),gold)
     b(x-r,y-r,r*2,r*2,muted);b(x-r+1,y-r+1,r*2-2,r*2-2,ink)
     b(x-r+2,y-r+2,2*r-4,2*r-4,(i+j)%3?raised:base)
   }))
   layer('landmarks')
   ;[[2,0,2],[3,1,3],[6,3,1],[4,2,0],[5,4,2],[0,2,3]].forEach(([u,v,k])=>{
     const [x,y]=pt(u,v);icon(x,y,k,[mint,violet,blue,white][k])
   })
   layer('pins')
   ;[[1,1],[4,4],[7,1]].forEach(([u,v],j)=>{
     const [x,y]=pt(u,v)
     diamond(x,y,5,ink);diamond(x,y,3,gold)
     if((q.location||0)===j){ring(x,y,6+R(2*sin(a)),mint);diamond(x,y,2,mint)}
     if(x>=19&&x<=215&&y>=45&&y<=160)hit('travel',j,x-8,y-8,16,16)
   })
   c.restore()
   layer('legend');txt('TRAVEL',271,41,gold,true)
   zones.forEach((v,j)=>button(v,232,56+j*22,82,'travel',j,(q.location||0)===j))
   button('-',232,123,22,'zoom',-1);button('+',256,123,22,'zoom',1);button('FIT',280,123,34,'center',0)
   diamond(240,155,3,mint);txt('YOU',247,152);diamond(275,155,3,gold);txt('PIN',282,152)
 }else if(id===19){
   heading('CHOOSE A RELIC','ONE OF THREE')
   for(let i=0;i<3;i++){
     const x=7+i*103,n=draft(q,i),color=[mint,blue,violet][i]
     layer('relic-card');frame(x,36,99,107,base,color,true);b(x+9,45,81,14,band)
     txt(['COMMON','RARE','MYTHIC'][i],x+49,48,color,true)
     for(const side of [-1,1]){
       for(let j=0;j<5;j++)line(x+49+side*(27+j),78+j*3,x+49+side*(34+j),73+j*3,j%2?muted:color)
       diamond(x+49+side*34,51,2,color)
     }
     ring(x+49,81,23,muted)
     for(let j=0;j<12;j++)diamond(x+49+25*cos(j*PI/6),81+25*sin(j*PI/6),j%3?0:1,color)
     spark(x+49+23*cos(a+i),81+23*sin(a+i),i)
     art(n,x+49,81+R(2*sin(a+i)),44)
     layer('boon');txt(rewards[n],x+49,110,gold,true);txt(effects[n],x+49,124,white,true)
     hit('claim',i,x,36,99,107)
     if(q.choice===i){b(x+8,138,83,1,gold);diamond(x+49,37,5,gold);spark(x+49,37)}
   }
   button('REROLL',9,151,80,'reroll',0);button('SKIP',232,151,80,'claim',-1)
   txt(q.choice==null?'PICK ONE':q.choice<0?'SKIPPED':rewards[draft(q,q.choice)],160,156,mint,true)
 }else if(id===20){
   panel('result',39,8,242,165)
   b(49,18,222,21,band)
   txt(q.tab?'DEFEAT':'VICTORY',160,21,q.tab?red:gold,true,2)
   ;['TIME   04.18','KILLS     27','FLOOR     08','SCORE  24380'].forEach((v,i)=>txt(v,63,48+14*i))
   layer('grade')
   for(const d of [-1,1])for(let j=0;j<6;j++){
     const x=219+d*(28-F(j*j/4)),y=63+j*6
     line(x,y,x+d*5,y-4,gold);line(x,y+1,x+d*4,y-2,muted)
   }
   ring(219,70,24,gold);ring(219,70,21,muted);txt(q.tab?'B':'S',219,60,gold,true,3);spark(237,54)
   layer('unlocks');txt('UNLOCKED',63,118,mint);[1,6,8].forEach((n,i)=>slot(130+35*i,106,30,29,n))
   button('RETRY',54,144,61,'go',18);button('MAIN MENU',119,144,81,'go',0);button('FLIP',204,144,60,'result',0)
 }
}

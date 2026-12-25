// Screen names, default finishes and inspector instructions stay paired.
export const guild=[
 ['Hero Maker','Royal Ivy','Edit the name in the inspector. Turn, recolor or roll a new hero.'],
 ['Formation','Blue Stone','Select two portraits to swap. Matching crests add power.'],
 ['Deck Builder','Rosewood','Pick a pool card to add it. Click the active strip to remove. Each preset saves separately.'],
 ['Fighter Select','Sea Glass','Switch P1 and P2 to choose fighters. Dark portraits are locked.'],
 ['Bestiary','Winter Pine','Select a creature to see its habitat, encounter count and drops.'],
 ['Trophy Wall','Royal Ivy','Select a medal to inspect its goal and progress.'],
 ['Stage Select','Blue Stone','Choose an unlocked route to see its time and rating.'],
 ['Lucky Chest','Nightfall','Spend sample coins to draw. Rates shows the odds. Reset restores demo currency.'],
 ['Daily Gifts','Winter Pine','Claim the highlighted gift. Next day advances the demo clock.'],
 ['Blueprint Dock','Rosewood','Choose a plan, then click the field to build or demolish. Rotate changes facing.'],
 ['Affinity','Royal Ivy','Scroll the list or use + and −. Toggle each villager’s daily interactions.'],
 ['Inbox','Rosewood','Select a note to read it. Each attachment can be claimed once.'],
 ['Battle Commands','Blue Stone','Pick a command. Skills consume MP. Use Back to return to commands.'],
 ['High Scores','Sea Glass','Filter the example rankings by audience.'],
 ['Ready Room','Cloud Steel','Local lobby mockup. Toggle ready, switch modes or copy the sample code.']
]
const people=['LYRA','REN','NELL','IVAN','ROWAN','EVA','TALA','FINN','MIRA']
const colors=[
 ['#e5be97','#c99370','#a96b50','#754b40','#544039'],
 ['#342c36','#784949','#ba8457','#9c99a0','#4e6265'],
 ['#496477','#8a5147','#637356','#7b6480','#987949']
]
const decks=[[0,2,4,6,8],[1,3,5],[7,9]]
const crew=[0,1,2,3,4,5]
const stock=[1,4,6,8,2,5,0,3,7,9]
const modeNames=['CO-OP','VERSUS','SURVIVAL']
const MP=[6,12,18]
export function respond(q,key,i){
 switch(key){
 case 'go':return i
 case 'turn':q.face=((q.face||0)+i+4)%4;break
 case 'dye':q.dyes??=[0,1,0];q.dyes[Math.floor(i/5)]=i%5;break
 case 'rollHero':q.dyes=colors.map(()=>Math.floor(Math.random()*5));q.tab=Math.floor(Math.random()*3);break
 case 'swap':
   q.crew??=crew.slice()
   if(q.from==null)q.from=i
   else {const j=q.from;[q.crew[i],q.crew[j]]=[q.crew[j],q.crew[i]];q.from=null}
   break
 case 'pool':q.pool=i;break
 case 'add':case 'drop':{
   q.decks??=decks.map(d=>d.slice())
   const deck=q.decks[q.tab]
   if(key==='drop')deck.splice(i,1)
   else if(deck.length<8)deck.push(i)
   break
 }
 case 'fighter':q.players??=[0,1];q.players[q.tab]=i;break
 case 'rates':case 'skip':case 'hidden':case 'snap':case 'demolish':case 'ready':q[key]=!q[key];break
 case 'draw':{
   const fee=i*10
   if(q.gold<fee){q.notice='NEED COINS';break}
   q.gold-=fee
   q.loot=Array.from({length:i},()=>{const r=Math.random();return stock[r<.05?3:r<.25?1+Math.floor(Math.random()*2):4+Math.floor(Math.random()*6)]})
   break
 }
 case 'gift':q.claimed=true;break
 case 'day':if(q.claimed&&q.pick<6){q.pick++;q.claimed=false}break
 case 'rotate':q.rot=((q.rot||0)+1)%4;break
 case 'site':{
   q.sites??={}
   if(q.demolish){delete q.sites[i];break}
   const cost=10+5*q.pick
   if(!Object.keys(q.sites).some(v=>Math.abs(v%320-i%320)<20&&Math.abs(Math.floor(v/320)-Math.floor(i/320))<20)&&q.gold>=cost){q.gold-=cost;q.sites[i]=[q.tab,q.pick,q.rot||0]}
   break
 }
 case 'villagers':q.scroll=Math.max(0,Math.min(4,i));break
 case 'social':q.events??={};q.events[i]=!q.events[i];break
 case 'read':q.pick=i;q.read??={0:true};q.read[i]=true;break
 case 'accept':q.taken??={};q.taken[i]=true;break
 case 'command':q.command=i;q.result=i===0?'STRIKE 24':i===3?'GUARD UP':'';break
 case 'spell':{
   const mp=q.mp??42
   if(mp>=MP[i]){q.mp=mp-MP[i];q.result=['EMBER','BLIZZARD','NOVA'][i];q.command=null}
   else q.result='LOW MP'
   break
 }
 case 'use':q.result=['HEALED','MP RESTORED','WARD UP'][i];if(i===1)q.mp=42;q.command=null;break
 case 'lobby':q.tab=(q.tab+1)%3;break
 }
}

export function drawGuild(id,q,t,D){
 const {layer,frame,slot,heading,button,hit,meter,txt,art,b,p,line,diamond,ring,spark,ink,raised,base,gold,white,mint,red,blue,violet,muted,well,band,focus,layout}=D
 const {floor:F,round:R,sin,cos,PI}=Math,a=t*2*PI
 const box=(name,x,y,w,h)=>{layer(name);frame(x,y,w,h,base,gold,true)}
 const tabs=(arr,x,y,w,key='tab',n=q.tab)=>arr.forEach((s,j)=>button(s,x+j*w,y,w-2,key,j,j===n))
 const num=i=>String(i).padStart(2,'0')
 function tick(x,y,on){
   b(x,y,9,9,ink);b(x+1,y+1,7,7,raised)
   if(on){line(x+1,y+4,x+4,y+7,mint);line(x+4,y+7,x+9,y,mint)}
 }
 function stamp(rows,x,y,z,pal,mirror=false){
   rows.forEach((row,j)=>[...row].forEach((v,i)=>{
     if(v!=='.')b(x+(mirror?row.length-1-i:i)*z,y+j*z,z,z,pal[+v])
   }))
 }
 const icons={
  lock:['..111..','.1...1.','.1...1.','1111111','1220221','1220221','1111111'],
  star:['...1...','..121..','1112111','.12221.','..121..','.11.11.','.1...1.'],
  heart:['.11.11.','1211111','1111111','.11111.','..111..','...1...'],
  crown:['1..1..1','11.1.11','1112111','.11111.','.22222.'],
  leaf:['.....11','...1121','..12211','.12211.','.1211..','11.....','1......'],
  gem:['..111..','.12221.','1222111','.21111.','..111..','...1...']
 }
 function icon(key,x,y,k=gold,z=1){stamp(icons[key],x-3*z,y-3*z,z,[ink,k,white])}
 function hero(x,y,n,z=1,full=false,dyes,face=0){
   layer('unit-'+n)
   const [skin,hair,coat]=(dyes||[n%4,(n*3+1)%5,n%5]).map((v,i)=>colors[i][v])
   const pal=[ink,hair,skin,coat,gold,white,muted]
   const top=[
    ['....00000....','..001111100..','.01114111110.','.01111411110.'],
    ['.....00..00..','..0001100110.','.01111111100.','011111111110.'],
    ['.....000.....','....03330....','...03333300..','.00334443330.']
   ][n%3]
   const rows=top.concat(face===2?
    ['.01111111110.','.01111111110.','.01111111110.','.00111111100.','..001111100..','...0000000...']:
    face?['.01111111110.','.0111112220..','.01111220220.','.01111220220.','.0111122220..','..00110220...']:
    ['0111122111110','0112222222110','0112022202110','0112022202110','.01222222210.','..002222200..'])
   if(full)rows.push('..033444330..','.03333433330.','0320333330230','0220333330220','.00044444000.','..033303330..','..033000330..','..0300.0030..','..060...060..','.0440...0440.','.0000...0000.')
   // A broken rim light and shadow clusters keep the sprite on its native grid.
   const shade=(color,to)=>'#'+color.slice(1).match(/../g).map(v=>R(.73*parseInt(v,16)+.27*to).toString(16).padStart(2,'0')).join('')
   pal.push(shade(hair,230),shade(skin,50),shade(coat,25))
   rows[2]=rows[2].replace('111','771')
   rows[8]=rows[8].replace('222','822')
   if(full){rows[11]='.03333439990.';rows[13]='0220399990220';rows[15]='..033309990..'}
   stamp(rows,x-6*z,y,z,pal,face===3)
   if(!face&&t>.82&&t<.9){b(x-2*z,y+6*z,z,z,skin);b(x+2*z,y+6*z,z,z,skin)}
   if(n%3===2)b(x-7*z,y+4*z,15*z,z,coat)
   if(full&&face!==2){
     const d=face===3?-1:1
     line(x+d*5*z,y+14*z,x+d*9*z,y+6*z,gold)
     if(n%3===2)diamond(x+d*9*z,y+6*z,z,blue)
     else if(n%3===1)line(x+d*5*z,y+14*z,x+d*10*z,y+10*z,white)
     else b(x+d*6*z-z,y+11*z,z*3,z*4,muted)
   }
 }
 function beast(x,y,n,z){
   layer('creature')
   const rows=[
    ['...1.....1...','..121...121..','..122222221..','..120222021..','..122333221..','...1223221...','..112222211..','.12122222121.','11.1122211.11','...11...11...'],
    ['.....111.....','....12221....','1..1223221..1','1111222221111','.12102220121.','..112222211..','...1222221...','....11211....','.....1.1.....'],
    ['..1.......1..','.121.....121.','.12111111121.','..122323221..','..122222221..','..130222031..','...1222221...','...1211121...','..111...111..'],
    ['....11111....','...1222321...','..122222221..','.12222222221.','.12002220021.','.12222222221.','.12212221221.','..11.111.11..']
   ][n%4]
   stamp(rows,x-6*z,y+R(sin(a)*2),z,[ink,muted,[mint,violet,gold,blue][n%4],white])
   spark(x+7*z,y+3,n)
 }
 if(id===21){
   heading('CREATE HERO',q.name||'LYRA')
   box('stage',7,32,120,140)
   for(let j=0;j<3;j++)b(28+j*6,125+j*2,80-12*j,2,[muted,raised,ink][j])
   hero(66,61,q.tab,3,true,q.dyes||[0,1,0],q.face)
   for(const d of [-1,1]){
     const x=67+d*42
     button('',x-9,86,18,'turn',d)
     for(let j=-3;j<=3;j++)b(x+d*(2-Math.abs(j)),94+j,2,1,white)
   }
   button('ROLL',37,141,61,'rollHero',0,true)
   for(const [u,v] of [[0,0],[4,4],[0,4],[4,0]])p(46+u,147+v,white)
   tabs(['KNIGHT','SCOUT','MAGE'],131,33,61)
   box('dyes',131,55,182,117)
   ;['SKIN','HAIR','OUTFIT'].forEach((v,j)=>{
     const y=67+j*33;txt(v,143,y+6)
     colors[j].forEach((k,i)=>{
       const x=189+i*23,on=(q.dyes||[0,1,0])[j]===i
       frame(x,y,20,21,k,on?gold:muted)
       if(on)diamond(x+10,y+20,2,white)
       hit('dye',5*j+i,x,y,20,21)
     })
   })
 }else if(id===22){
   const team=q.crew||crew,front=team.slice(0,4),pairs=4-new Set(front.map(i=>i%3)).size
   heading('FORMATION','POWER '+(front.reduce((a,n)=>a+76+9*n,0)+pairs*20))
   box('formation',7,33,180,140);box('bench',191,33,122,140)
   txt('BENCH',252,45,gold,true)
   team.forEach((n,j)=>{
     const x=j<4?50+j%2*65:220,y=j<4?43+F(j/2)*47:57+(j-4)*49
     if(j===0||j===2)txt(j?'BACK':'FRONT',16,y+18,muted)
     layer('card');frame(x,y,63,44,q.from===j?focus:raised,q.from===j?white:muted)
     hero(x+30,y+4,n,2);txt(people[n],x+31,y+31,white,true)
     icon(['star','leaf','gem'][n%3],x+8,y+8)
     hit('swap',j,x,y,63,44)
   })
   layer('synergy');icon('star',24,151);txt('CREST BONUS  +'+20*pairs,38,148,mint)
 }else if(id===23){
   const deck=(q.decks||decks)[q.tab],filter=q.pool||0
   heading('DECK BUILDER',deck.length+' OF 8')
   tabs(['KIT 1','KIT 2','KIT 3'],8,33,55)
   for(let j=0;j<8;j++){slot(8+38*j,54,36,34,deck[j]);if(j<deck.length)hit('drop',j,8+38*j,54,36,34)}
   tabs(['ALL','LOW','HIGH'],8,93,52,'pool',filter)
   Array.from({length:12},(_,i)=>i).filter((v,j,arr)=>arr.indexOf(v)===j&&(!filter||(v%5<3?1:2)===filter)).forEach((v,j)=>{
     const x=8+j%6*30,y=114+F(j/6)*30
     slot(x,y,29,28,v);txt(v%5+1,x+3,y+3,gold);hit('add',v,x,y,29,28)
   })
   box('cost-curve',195,93,118,80);txt('MANA COST',254,103,gold,true)
   for(let i=0;i<5;i++){
     const x=211+i*19,h=deck.filter(v=>v%5===i).length*4
     b(x,118,10,33,ink);if(h)b(x,151-h,10,h,blue);txt(i+1,x+2,155)
   }
 }else if(id===24){
   const players=q.players||[0,1],n=players[q.tab]
   heading('CHOOSE FIGHTER',people[n]);tabs(['P1','P2'],8,33,48)
   for(let i=0;i<9;i++){
     const x=8+i%3*49,y=54+F(i/3)*40
     layer('roster');frame(x,y,47,38,base,players.includes(i)?gold:muted)
     if(i<7){hero(x+22,y+7,i,2);hit('fighter',i,x,y,47,38)}
     else {stamp(['..111..','.11111.','.11111.','..111..','.11111.','1111111'],x+13,y+8,3,[base,ink]);icon('lock',x+23,y+20)}
     players.forEach((v,j)=>{if(v===i)txt('P'+(j+1),x+3+j*28,y+3,j?red:blue)})
   }
   box('fighter',158,33,155,140);hero(232,42,n,3,true)
   ;['SPEED','POWER','RANGE'].forEach((k,j)=>{txt(k,171,116+j*15);meter(210,116+j*15,88,.35+((n+j*2)%5)*.14,[mint,gold,blue][j])})
 }else if(id===25){
   const n=q.pick
   heading('BESTIARY','04 OF 06')
   ;['DUSK OWL','CAVE BAT','SUN HOUND','MIST WISP','???','???'].forEach((v,j)=>button(num(j+1)+' '+v,7,34+23*j,102,'pick',j,j===n,21))
   box('entry',114,33,199,140)
   if(n>=4){icon('lock',213,89,muted,3);txt('UNDISCOVERED',213,119,muted,true)}
   else{
     ring(167,84,38,raised);beast(165,63,n,4)
     txt('SEEN  '+(24-n*5),218,53);txt('KILLS '+(15-n*4),218,69,mint)
     slot(217,87,34,35,n+3);slot(256,87,34,35,n+5)
     layer('lore');txt(['CALLS JUST BEFORE NIGHT.','FOLLOWS THE OLD BELLS.','SLEEPS IN SUNLIT RUINS.','DRIFTS ABOVE STILL WATER.'][n],213,141,gold,true)
   }
 }else if(id===26){
   const progress=[10,10,7,10,3,10,6,10,10,2,0,0],n=q.pick
   heading('TROPHY WALL','50 PCT')
   progress.forEach((v,i)=>{
     const x=9+i%4*45,y=35+F(i/4)*46
     layer('medal');frame(x,y,42,43,i===n?focus:base,i===n?gold:muted)
     if(!v)icon('lock',x+21,y+22,muted,2)
     else{
       const k=v===10?gold:muted
       for(const d of [-1,1])line(x+21,y+26,x+21+d*6,y+35,k)
       ring(x+21,y+19,13,k);icon(['star','crown','leaf','gem'][i%4],x+21,y+19,k,2)
     }
     hit('pick',i,x,y,42,43)
   })
   box('goal',193,35,120,135);icon(progress[n]?['star','crown','leaf','gem'][n%4]:'lock',252,63,gold,3)
   txt(['VANGUARD','HEIR','HERBALIST','MINER','STARBOUND','ROYAL','GARDENER','HOARDER','HERO','MONARCH','HIDDEN','HIDDEN'][n],253,87,white,true)
   meter(207,108,91,progress[n]/10,gold);txt(progress[n]+' OF 10',253,124,mint,true)
 }else if(id===27){
   heading('STAGE SELECT','ACT 01')
   const nodes=[[27,119],[83,100],[54,56],[126,65],[166,114],[219,78],[281,52]]
   box('route',7,33,306,106)
   for(let j=1;j<nodes.length;j++)line(...nodes[j-1],...nodes[j],j<5?gold:muted)
   nodes.forEach(([x,y],j)=>{
     layer('stage');diamond(x,y,13,ink);diamond(x,y,11,j===q.pick?focus:raised)
     if(j<5){
       txt(num(j+1),x,y-3,white,true);hit('pick',j,x-12,y-12,25,25)
       for(let k=0;k<3;k++)icon('star',x-9+9*k,y-14,k<[3,3,2,1,0][j]?gold:muted)
       if(j===q.pick)ring(x,y,12+R(sin(a)),gold)
     }else icon('lock',x,y)
   })
   txt('BEST '+['01.40','02.16','02.44','03.19','--.--'][q.pick],14,155)
   txt(['EASY','EASY','NORMAL','HARD','HARD'][q.pick],132,155,gold)
   button('ENTER',211,147,100,'go',18,true,22)
 }else if(id===28){
   heading('LUCKY CHEST',q.gold+' G')
   button('RATES',8,33,58,'rates',0);button('SKIP',246,33,65,'skip',0,q.skip)
   txt('10 G PER DRAW',160,38,gold,true)
   const loot=q.loot||stock
   loot.forEach((v,j)=>{
     const x=loot.length===1?137:36+j%5*50,y=loot.length===1?75:53+F(j/5)*43
     const show=q.skip||t>.04*j
     slot(x,y,46,41,show?v:null,v===8)
     if(show&&!q.skip)spark(x+8,y+7,j)
   })
   button('DRAW 1',43,146,112,'draw',1,true,23);button('DRAW 10',165,146,112,'draw',10,false,23)
   if(q.rates){
     layout.buttons.length=0;box('odds',70,49,180,91)
     txt('COMMON 75  RARE 20',160,67,white,true);txt('MYTHIC 5 PCT',160,84,gold,true)
     button('CLOSE',113,104,94,'rates',0)
   }
 }else if(id===29){
   heading('DAILY GIFTS','DAY '+(q.pick+1))
   box('calendar',7,39,306,96)
   for(let i=0;i<7;i++){
     const x=16+i*42,on=i===q.pick,done=i<q.pick||on&&q.claimed
     layer('gift');txt(num(i+1),x+17,51,on?gold:muted,true)
     slot(x,64,35,39,stock[i],on)
     if(done)tick(x+13,111,true)
     else icon(on?'star':'lock',x+17,115,on?gold:muted)
   }
   button(q.claimed?q.pick===6?'COMPLETE':'NEXT DAY':'CLAIM',108,144,104,q.claimed?'day':'gift',0,true,23)
 }else if(id===30){
   heading('BLUEPRINTS','WOOD '+q.gold)
   const plans=[['HUT','KEEP','MILL','GATE'],['FIRE','SPIKE','FROST','SNARE'],['PINE','BUSH','LAMP','FLAG']]
   const shapes=[
    ['....2....','...232...','..23222..','.2322222.','111111111','.3333222.','.3103202.','.3333202.','.1111111.'],
    ['.........','....3....','....2..3.','.3.232.2.','.2.232.2.','232232232','111111111','.2121212.','.........'],
    ['....3....','...322...','..32222..','...322...','..32222..','.3222222.','222222222','....1....','....1....']]
   function plan(x,y,k,n,r){
     const variants=[
       [shapes[0],['13.13.13.','121121121','122222221','.3310132.','.3222222.','.3200022.','.3200022.','.3200022.','111111111'],
        ['3...2...3','.3.222.3.','..32223..','.2232322.','111131111','..23232..','.3322232.','3.3200223','..111111.'],
        ['.2.....2.','323...323','111111111','321222321','321000321','321...321','321...321','321...321','111...111']],
       [shapes[1],['.........','.........','.........','.3..3..3.','.3..3..3.','232232232','212212212','111111111','.........'],
        ['....3....','.2..3..2.','..23332..','..23232..','333222333','..23232..','..23332..','.2..3..2.','....3....'],
        ['.........','.........','3.......3','23.....32','12.3.3.21','.2211122.','..22222..','...111...','.........']],
       [shapes[2],['.........','.........','.........','...3322..','.3322222.','332221222','221222221','.1111111.','.........'],
        ['....3....','...222...','..11111..','..13331..','..13221..','..11111..','....1....','....1....','...111...'],
        ['..3......','..1222222','..132222.','..1222222','..1......','..1......','..1......','..1......','.111.....']]
     ]
     stamp(variants[k][n],x-9,y-9,2,[ink,muted,[blue,red,mint,gold][n],white],r===2)
     diamond(x+[10,0,-10,0][r],y+[0,10,0,-10][r],1,gold)
   }
   layer('field')
   const step=q.snap?12:24
   for(let y=43;y<=91;y+=step)for(let x=28;x<=292;x+=step){
     p(x,y,muted);hit('site',y*320+x,x-step/2,y-step/2,step,step)
   }
   for(const [key,v] of Object.entries(q.sites||{})){
     const x=key%320,y=F(key/320)
     plan(x,y,...v)
     if(q.demolish)hit('site',+key,x-9,y-9,18,18)
   }
   tabs(['STRUCTURES','TRAPS','DECOR'],7,104,76,'category')
   button('SNAP',236,104,77,'snap',0,!q.snap)
   plans[q.tab].forEach((s,i)=>{
     const x=7+i*58;layer('plan');frame(x,125,56,47,q.pick===i?focus:base,q.pick===i?gold:muted)
     plan(x+15,140,q.tab,i,q.rot||0);txt(10+5*i,x+34,137,gold);txt(s,x+28,157,white,true);hit('pick',i,x,125,56,47)
   })
   button('ROTATE',241,125,72,'rotate',0,false,22);button('DEMOLISH',241,150,72,'demolish',0,q.demolish,22)
 }else if(id===31){
   heading('AFFINITY','VILLAGE')
   const n=q.pick
   for(let j=0;j<5;j++){
     const i=q.scroll+j,y=33+j*24
     button(people[i],7,y,109,'pick',i,i===n,22);hero(22,y+5,i)
   }
   button('-',7,154,53,'villagers',q.scroll-1);button('+',63,154,53,'villagers',q.scroll+1)
   box('friend',121,33,192,139);hero(216,43,n,3)
   txt(people[n],216,80,white,true)
   for(let j=0;j<8;j++)icon('heart',168+14*j,97,j<(n+4)%9?red:muted)
   txt('FAVORITES',134,118,gold)
   for(let j=0;j<3;j++)slot(199+33*j,107,29,28,(n+j)%10)
   ;['TALKED','GIFTED'].forEach((v,j)=>{
     const i=2*n+j,x=130+j*88
     button(v,x,141,85,'social',i,q.events?.[i],21);tick(x+5,147,q.events?.[i])
   })
 }else if(id===32){
   const notes=['LOST KEY','FIRST SNOW','BOUNTY','THE FAIR','SUPPLIES']
   heading('INBOX',notes.filter((_,i)=>i&&!q.read?.[i]).length+' UNREAD')
   notes.forEach((v,i)=>{
     button(v,7,34+i*28,108,'read',i,i===q.pick,25)
     if(i&&!q.read?.[i])diamond(18,46+i*28,2,gold)
   })
   const n=q.pick
   box('letter',119,33,194,139);hero(145,45,n,2);txt(people[n],169,52,gold)
   b(132,73,166,1,muted)
   txt(['MEET ME BY THE WELL.','STAY WARM TONIGHT.','HUNT THE CAVE BAT.','JOIN US AT SUNSET.','FOR THE ROAD AHEAD.'][n],134,84)
   txt(['I FOUND YOUR KEY.','THE PASS IS CLOSED.','FIND IT AT DUSK.','BRING YOUR LUTE.','TRAVEL SAFELY.'][n],134,99)
   slot(133,124,31,31,stock[n]);button(q.taken?.[n]?'ACCEPTED':n===2?'ACCEPT BOUNTY':'CLAIM GIFT',172,129,124,'accept',n,!q.taken?.[n],22)
 }else if(id===33){
   box('turn-order',7,6,306,26);txt('TURN 03',18,16,gold)
   ;[0,3,1,4,2].forEach((n,i)=>{hero(95+i*45,14,n);if(!i)diamond(80,19,2,gold)})
   layer('battle');hero(66,50,0,2,true);beast(235,50,1,3);txt(q.result||'CAVE BAT',160,58,gold,true)
   box('party',7,101,145,72)
   for(let i=0;i<3;i++){
     const y=111+i*20;txt(people[i],15,y);meter(45,y,32,.8-i*.2,red);txt(80-i*20,81,y)
     const mp=i?32-i*8:q.mp??42;meter(99,y,25,mp/42,blue);txt(mp,128,y)
   }
   const sub=q.command===1||q.command===2
   const labels=sub?(q.command===1?['EMBER 6','ICE 12','NOVA 18','BACK']:['HERB','ETHER','WARD','BACK']):['ATTACK','SKILL','ITEM','DEFEND']
   labels.forEach((v,i)=>button(v,157+i%2*79,102+F(i/2)*36,76,sub&&i<3?q.command===1?'spell':'use':'command',sub&&i===3?-1:i,i===0,33))
 }else if(id===34){
   heading('HIGH SCORES','SEASON 04')
   tabs(['GLOBAL','FRIENDS','DAILY'],7,32,103)
   box('ranking',7,53,306,120)
   ;['RANK','HERO','SCORE','TIME'].forEach((s,i)=>txt(s,[21,79,167,251][i],63,gold))
   for(let i=0;i<6;i++){
     const n=(i+6+q.tab)%9,y=79+i*15
     if(!n)b(15,y-3,290,13,focus)
     txt(num(i+1),26,y);hero(65,y-2,n);txt(people[n],79,y,n?white:gold)
     txt(98340-i*4320-q.tab*1350,167,y);txt('0'+(3+i)+'.'+num(11+i*6),251,y)
   }
 }else if(id===35){
   heading('READY ROOM',q.hidden?'------':'R7K4M2')
   button('COPY',8,33,53,'copyCode',0);button(q.hidden?'SHOW':'HIDE',65,33,53,'hidden',0)
   button('MODE  '+modeNames[q.tab],125,33,187,'lobby',0)
   box('players',7,55,164,117);box('chat',175,55,138,86)
   for(let i=0;i<4;i++){
     const y=65+i*26,on=i===0?q.ready:i===1
     if(i===3){txt('OPEN SLOT',88,y+5,muted,true);continue}
     hero(26,y+3,i);txt(people[i],40,y+5);if(!i)icon('crown',74,y+8)
     txt(on?'READY':'WAIT',92,y+5,on?mint:muted)
     for(let j=0;j<4;j++)b(142+j*4,y+11-j*2,3,3+j*2,j<4-i?mint:raised)
   }
   txt('ROOM CHAT',187,66,gold);txt('REN  HI TEAM',187,86);txt('NELL  ONE SEC',187,101)
   txt(q.ready?'LYRA  READY':'LYRA  HELLO',187,116,mint)
   button(q.ready?'UNREADY':'READY',175,145,138,'ready',0,true,27)
 }
}

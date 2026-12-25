import {pad,braid} from './details.js'
import {inventorySprite} from './gui.js'
// HUD presets share the UI rasterizer, including its single-pixel bevels.
const sky='0c1429 1c3054 356ca8 4fb6ef a2eeff f5ffff'
const mint='0c1524 133643 107273 12cda6 99ffd8 f2ffed'
const amber='1b1126 513042 a05d37 f3a942 ffe599 fffcf0'
const flare='1d1026 501c3e 9d2649 ef455c ff9b78 fff6db'
const orchid='140e27 302052 62449c a67aff e4bcff fff9fc'
// Name, group, colors, gallery phase, editable copy, modes, meter label, default.
export const widgets=[
 ['Health Bar','Meters',flare,.58,'HP',['Segmented','Continuous','Shield'],'Health',76],
 ['Mana Gauge','Meters',sky,.57,'MP',['Mana','Stamina'],'Charge',83],
 ['Ammo Pips','Meters',amber,.42,'',['Bullets','Cells'],'Ammo',80],
 ['Currency','Meters',amber,.55,'1280',['Coin','Gem']],
 ['XP Strip','Meters',orchid,.72,'12',null,'Progress',74],
 ['Wave Clock','Meters',sky,.33,'30',['Countdown','Wave']],
 ['Ability Grid','Slots',mint,.35,'',['Cycle','Slot 1','Slot 2','Slot 3','Disabled']],
 ['Key Glyph','Slots',sky,.45,'E',['Tap','Hold','Locked','Keycap','Gamepad','D-pad']],
 ['Deck Rack','Slots',orchid,.5,'NEXT',['Cycle','Left','Center','Right']],
 ['Portrait','Slots',orchid,.64,'',['Blink','Damage','Happy']],
 ['Action Button','Controls',mint,.36,'ACCEPT',['Cycle','Rest','Hover','Pressed','Locked']],
 ['Window Frame','Navigation',sky,.32,'ITEMS',['Open','Collapsed','Closed','Braided 1-bit','Brass trim'],'Width',86],
 ['Tab Strip','Navigation',orchid,.4,'',['Cycle','Gear','Map','Log']],
 ['Scroll Rail','Navigation',sky,.52,'',['Auto','Manual'],'Position',65],
 ['Settings','Controls',mint,.57,'',['Auto','Both on','Both off','FX only','HUD only'],'Volume',70],
 ['Stepper','Navigation',amber,.54,'',['Cycle','Step 1','Step 2','Step 3']],
 ['Radar','World',mint,.36,'',['Sweep','Ping'],'Range',80],
 ['Mission Box','World',amber,.61,'VAULT',['Progress','New','Complete']],
 ['Stat Tooltip','World',orchid,.53,'RUNE',['Hover','Pinned','Hidden']],
 ['Pickup Toast','World',mint,.46,'UNLOCKED',['Top','Bottom']],
 ['Risk Tag','Status',flare,.5,'LOW',['Danger','Multiplier']]
]
const {sin,cos,PI,round:R,floor:F,max,min,abs}=Math,T=PI*2
export function drawWidget(id,t,opts,tools){
 const {box,px,ray,ring,text,coin,heart,jewel,plate,shine,spark,burst,step,rand,c,M}=tools
 const entry=widgets[id],mode=opts.mode||0,label=opts.label||entry[4],amount=(opts.amount??entry[7]??100)/100
 const pulse=.5-.5*cos(T*t),blink=sin(t*PI),count=Number(label)||0
 const accent=(x,y,w,h,k=4)=>{
   for(let u of [-1,1])for(let v of [-1,1]){
     const X=x+u*w,Y=y+v*h
     ray(X,Y,X-5*u,Y,k);ray(X,Y,X,Y-5*v,k);px(X-u,Y-v,5)
   }
 }
 function bar(x,y,w,h,q,segments=0){
   const n=R(w*q)
   const color=id===0?(mode===2?M.Mana:M.Health):id===1?(mode?M.XP:M.Mana):id===4?M.XP:id===5?M.Trim:M.Mana
   box(x-1,y-1,w+2,h+2,M.Muted)
   box(x,y,w,h,M.Ink)
   box(x,y,n,h,color)
   box(x,y,n,1,M.Text,.42)
   box(x,y+F(h*.58),n,h-F(h*.58),M.Ink,.36)
   if(n>1){
     box(x+n-1,y,1,h,M.Gold,.8)
     const u=R((t*1.4-.23)*w)
     for(let j=0;j<h;j++)if(u-j>0&&u-j<n)px(x+u-j,y+j,5,.64)
     shine(x+n-1,y+h/2,8,3,.36)
   }
   for(let i=1;i<segments;i++)box(x+i*w/segments,y,1,h,0,.86)
 }
 function lock(x,y){inventorySprite(px,x,y,3,M)}
 function icon(x,y,i){
   box(x-7,y+7,15,1,M.Ink)
   inventorySprite(px,x,y-1,i,M)
 }
 function slot(x,y,i,active=false){
   plate(x,y,24,24,active?4:2)
   box(x-9,y-9,18,18,[M.Magic,M.Mana,M.Health,M.Muted][i],active?.52:.16)
   if(active){accent(x,y,12,12,M.Gold);box(x-6,y+10,12,1,M.Health)}
   icon(x,y,i)
 }
 function check(x,y,done){
   box(x-4,y-4,9,9,M.Trim);box(x-3,y-3,7,7,M.Ink)
   if(done){ray(x-2,y,x,y+2,M.XP);ray(x,y+2,x+4,y-3,M.XP)}
 }
 const focused=(n)=>mode?mode-1:min(n-1,F(t*n))
 if(id===0||id===1){
   const hp=id===0,q=hp?1-(1-amount)*step(.16,.42):amount*(.56+.44*step(.14,.8))
   plate(64,64,114,hp?27:23)
   if(hp&&mode!==2)heart(21,63,1,'live')
   else if(hp){
     for(let j=0;j<12;j++){
       const w=min(5,11-j)
       box(21-w,57+j,w*2+1,1,3);box(21-w,57+j,w,1,4)
     }
   }else if(mode===0)jewel(21,64,8)
   else{ray(23,57,18,64,5);ray(18,64,24,64,4);ray(24,64,19,71,3)}
   bar(32,61,80,hp?8:5,q,hp&&mode===0?10:0)
   if(!hp)for(let j=1;j<8;j++)box(32+j*10,66,1,j%2?2:4,4)
   const title=(hp&&mode===2&&label==='HP')?'DEF':(!hp&&mode&&label==='MP')?'STA':label
   const tone=hp?(mode===2?M.Mana:M.Health):mode?M.XP:M.Mana
   text(title,30,43,1,tone);text(R(100*q),80,43,1)
   ray(91,46,95,39,M.Muted);text('100',108,43,1,tone)
   if(hp)burst(32+80*amount,64,(t-.41)*2.6,16,10)
 }
 if(id===2){
   const left=10-R((1-amount)*10*step(.1,.82))
   plate(64,64,112,33)
   for(let j=0;j<10;j++){
     const x=17+j*10,lit=j>=10-left
     box(x,58,5,11,lit?3:1)
     box(x+1,58,1,11,lit?4:2)
     if(!mode){box(x+1,56,3,3,lit?4:1);px(x+2,55,lit?5:2)}
     else box(x,56,5,2,lit?4:2)
     box(x,67,5,1,0);box(x,70,5,1,lit?4:2)
   }
   text('AMMO',29,40,1,M.Trim);text(String(left).padStart(2,'0'),103,40,1)
   spark(17+(10-left)*10,55,3*blink)
 }
 if(id===3){
   plate(64,64,99,28)
   if(mode)jewel(32,64,9)
   else coin(32,64,8,t*T)
   const number=R(count*(.86+.14*step(.1,.74)))
   text(String(number).padStart(5,'0'),75,64,3)
   spark(38,58,4*blink)
 }
 if(id===4){
   plate(64,69,116,15)
   bar(13,67,102,4,amount*step(.01,.78))
   text('LV '+label,33,53,1,M.Gold);text('XP',105,53,1,M.XP)
   for(let i=1;i<4;i++)px(13+i*25,73,4)
   spark(13+102*amount,69,4*sin(PI*step(.7,1)))
 }
 if(id===5){
   const remaining=R(count*(1-t)),m=String(F(remaining/60)).padStart(2,'0'),s=String(remaining%60).padStart(2,'0')
   plate(64,64,100,38)
   if(mode)text('WAVE '+label,64,62,2)
   else{
     text(m,46,61,3);text(s,82,61,3)
     for(let d of [-1,1])box(63,60+3*d,2,2,4,.55+.45*cos(t*T*3))
   }
   bar(23,75,82,2,1-t)
 }
 if(id===6){
   for(let j=0;j<4;j++){
     const active=focused(4)===j,x=22+j*28,y=64-(active?3:0)
     slot(x,y,j,active)
     if(j===3)box(x-11,y-11,22,22,0,.4)
     text(j+1,x,84,1,active?M.Gold:M.Muted)
   }
 }
 if(id===7){
   if(mode>=3){
     const down=blink>.8,dy=down?2:0
     if(mode===3){
       const w=min(116,max(30,label.length*6+16)),x=64-w/2,y=48+dy
       box(x+2,51,w-4,31,M.Muted)
       box(x+2,y,w-4,30,M.Mana);box(x,y+2,w,26,M.Mana)
       box(x+2,y+1,w-4,28,M.Ink);box(x+1,y+2,w-2,26,M.Ink)
       box(x+3,y+3,w-6,24,down?M.Panel:M.Raised)
       box(x+4,y+3,w-8,1,M.Muted);box(x+3,y+29,w/2-5,1,M.Ink)
       text(label,64,y+15,1,M.Text)
     }else if(mode===4){
       for(let i=0;i<4;i++){
         const active=i===F(t*4)%4
         pad(px,64+[0,17,-17,0][i],64+[17,0,0,-17][i],i,active,M.Ink,active?M.Text:M.Muted,M.Panel,[M.Mana,M.Health,M.Magic,M.XP][i])
       }
     }else{
       box(56,42,17,45,M.Ink);box(42,56,45,17,M.Ink)
       for(let i=0;i<4;i++){
         const dx=[0,1,0,-1][i],dy=[-1,0,1,0][i],on=i===F(t*4)%4
         for(let j=2;j<=20;j++)for(let k=-6;k<=6;k++)if(j>=abs(k))
           px(64+dx*j+dy*k,64+dy*j+dx*k,on?M.Mana:j===20||abs(k)===6?M.Muted:M.Raised)
         for(let j=0;j<4;j++)for(let k=-j;k<=j;k++)px(64+dx*(16-j)+dy*k,64+dy*(16-j)+dx*k,on?M.Ink:M.Text)
       }
     }
     return
   }
   const press=mode===2?0:step(.29,.39)-step(.61,.76)
   plate(56,58,44,44)
   if(mode===2)lock(56,58);else{box(39,41,34,34,M.Magic,.21);inventorySprite(px,56,58,4,M)}
   const w=max(22,14+label.length*6)
   plate(82,78+2*press,w,17,press?4:2)
   text(label,82,78+2*press,1)
   if(mode===1)bar(82-w/2+5,89,w-10,2,step(.12,.84))
 }
 if(id===8){
   for(let i=0;i<3;i++){
     const focus=i===focused(3),x=28+i*36,y=64-(focus?9+R(blink*2):0)
     plate(x,y,32,46,focus?4:2)
     box(x-12,y-19,24,38,[M.Mana,M.Magic,M.Health][i],.23)
     icon(x,y,i);box(x-6,y+13,13,1,M.Trim)
     px(x,y+15,M.Text)
     text(i+1,x-6,y-13,1)
     if(focus){accent(x,y,16,23);spark(x+12,y-18,4*blink)}
   }
   text(label,64,100,1)
 }
 if(id===9){
   plate(64,62,58,60);accent(64,62,29,30,M.Gold)
   const colors={k:M.Ink,a:'#432640',b:'#753f53',d:'#bd6260',f:'#f2a975',s:'#ffe1ad',w:M.Text,g:M.Gold,y:M.Trim,r:M.Health,c:M.Mana,n:M.Raised,p:M.Magic}
   const rows=[
    '...........g............',
    '.........gggy...........',
    '.......kabbbaak.........',
    '......kbbddbbbaak.......',
    '.....kbdddbbbbbaak......',
    '....kbddbbbbbbbaaaak....',
    '....kdbbbddbbbaaaaak....',
    '...kdbbbdbbbabbbbaak....',
    '...kbbbdbbabbfaabbaak...',
    '...kbbdbbabbfssfaabak...',
    '...kbdbabbfsssssfaabak..',
    '...kbbabfffssssssfffak..',
    '..kababssaaassssaaasak..',
    '..kgabssssssssssssssak..',
    '..kyabssssssssssssssak..',
    '..kgabfssssssssssssfak..',
    '..kaabffffsssssssfffak..',
    '..kaaabfsssssffsssfak...',
    '.kaaaabaffsssssssfaak...',
    '.kaabbaaafffffffaaaak...',
    '.kaabaanrrffffrrnaaak...',
    'kaaaknwgnrrrrrrngwnkak..',
    'kaaknwwngrrrrrngnwwnkak.',
    '..knwwnnggrrrggnnnwwnk..',
    '..knnnccnnygynncccnnnk..']
   rows.forEach((row,j)=>[...row].forEach((v,i)=>{
     if(v!=='.')box(40+2*i,37+2*j,2,2,colors[v])
   }))
   for(const x of [59,73]){
     const shut=mode===2||abs(t-.54)<.055
     box(x-3,63,6,1,M.Ink)
     if(!shut){
       box(x-2,64,4,5,M.Ink);box(x-1,66,2,2,M.Mana);px(x-1,64,5)
     }
     box(x-2,69,4,1,M.Health,.48)
   }
   box(64,73,5,1,'#b44b50')
   if(mode===1)box(39,35,50,53,M.Health,.65*sin(PI*step(.3,.52)))
   spark(62,40,3*blink)
 }
 if(id===10){
   const state=focused(4),y=state===2?67:64
   plate(64,y,100,30,state===1?4:2)
   if(state!==3){
     box(18,y-11,92,22,state===2?M.Health:state===1?M.Gold:M.Trim)
     box(18,y+9,92,2,'#a94844')
     box(18,y-11,92,1,M.Gold)
   }
   if(state===1)accent(64,y,50,15,M.Gold)
   if(state===3){lock(27,y);box(18,y-11,92,22,0,.43)}
   text(label,state===3?70:64,y,label.length>6?2:3,state===3?M.Muted:M.Ink)
 }
 if(id===11){
   const w=84+R(amount*32),l=64-w/2
   if(mode>=3){
     const mono=mode===3,ink=mono?'#101010':M.Ink,trim=mono?'#fafafa':M.Trim
     const l=64-F(w/2)
     box(l+1,42,w-2,44,ink);box(l,43,w,42,ink)
     for(const y of [43,84])box(l+3,y,w-6,1,trim)
     for(const x of [l+1,l+w-2])box(x,44,1,40,trim)
     braid(px,l,42,w,44,ink,trim,mono?trim:M.Gold)
     text(label,64,63,1,trim)
     if(blink>.5)for(let j=0;j<4;j++)box(61+j,73+j,7-2*j,1,trim)
     return
   }
   if(mode!==2){
     // Fixed 5 px corner tiles, stretching edge and central fill.
     plate(64,mode?43:64,w,mode?20:62)
     box(l+4,51,w-8,1,M.Trim)
     text(label,53,43,1,M.Gold)
     text(mode?'+':'-',64+w/2-22,43,1);text('X',64+w/2-11,43,1,M.Health)
     if(!mode)for(let i=0;i<3;i++)slot(64+(i-1)*24,72,i,i===F(t*3)%3)
   }else text('OPEN',64,64,2)
 }
 if(id===12){
   plate(64,64,118,26)
   for(let j=0;j<3;j++){
     const x=28+36*j,active=focused(3)===j
     if(active){box(x-16,56,32,16,M.Trim);box(x-16,71,32,2,M.Health);px(x-14+28*t,72,5)}
     text(['GEAR','MAP','LOG'][j],x,63-active,1,active?M.Ink:M.Text)
   }
 }
 if(id===13){
   plate(64,64,76,88)
   const q=mode?amount:amount*step(.08,.87)
   box(87,30,3,68,1)
   const h=30+49*q
   box(85,h,7,19,2);box(86,h+1,5,17,3)
   for(let j=0;j<3;j++)box(87,h+6+3*j,3,1,1)
   c.save();c.beginPath();c.rect(33,30,48,68);c.clip()
   for(let j=0;j<8;j++){
     const y=38+18*j-R(76*q)
     icon(40,y,j%4);box(50,y-2,25,1,M.Text);box(50,y+2,18,1,M.Muted)
   }
   c.restore()
 }
 if(id===14){
   const on=mode?mode===1||mode===3:t>.33,q=amount*(mode?1:step(.16,.73))
   plate(64,64,100,66)
   text('FX',33,45,1);text('HUD',36,62,1)
   box(80,41,20,9,on?M.XP:M.Muted);box(on?91:81,42,8,7,M.Text)
   check(95,62,mode?mode===1||mode===4:t>.54)
   bar(26,80,76,3,q);box(24+76*q,77,5,9,M.Gold)
 }
 if(id===15){
   const active=focused(3)
   for(let j=0;j<3;j++){
     if(j<2)box(34+j*30,63,30,1,j<active?4:2)
     const x=34+j*30;plate(x,64,20,20,j<=active?4:2)
     text(j+1,x,64,1,j===active?M.Gold:j<active?M.XP:M.Muted)
     if(j===active){accent(x,64,10,10);shine(x,64,15,3,.24*blink)}
   }
   text('STEP '+(active+1),64,86,1)
 }
 if(id===16){
   plate(64,65,82,82)
   c.save();c.beginPath();c.rect(28,29,72,72);c.clip()
   for(let i=0;i<9;i++){box(28+i*9,29,1,72,1);box(28,29+i*9,72,1,1)}
   for(let j=0;j<3;j++)ring(64,65,11+10*j,2,.55)
   for(let i=0;i<10;i++){
     const f=rand(i)*T,r=rand(i+21)*32*amount
     const x=64+r*cos(f),y=65+r*sin(f)
     box(x,y,2,2,[M.Health,M.XP,M.Gold][i%3])
     if(i%3===0)ring(x,y,9*t,3,1-t)
   }
   if(!mode)for(let j=0;j<13;j++){
     const f=T*t-j*.024;ray(64,65,64+36*cos(f),65+36*sin(f),3,(13-j)/20)
   }
   c.restore();text('N',64,23,1,M.Gold);spark(64,65,3)
 }
 if(id===17){
   plate(64,64,106,70);text(label,64,42,2,M.Gold);box(18,50,92,1,M.Trim)
   for(let j=0;j<3;j++){
     const y=59+j*13,done=mode?mode===2:t>(j+1)*.28
     check(25,y,done);text(['FIND KEY','OPEN GATE','ESCAPE'][j],68,y,1,done?M.Muted:5)
     if(done)box(38,y,60,1,1,.8)
   }
 }
 if(id===18){
   slot(26,79,0,true)
   if(mode===1||(!mode&&t>.16)){
     plate(79,54,78,48)
     for(let j=0;j<6;j++)box(35+j,70-j,j+1,1,2)
     text(label,78,41,1,M.Gold);box(48,48,61,1,2)
     text('ATK +12',78,57,1,M.Health);text('SPD +4',78,68,1,M.XP)
   }
 }
 if(id===19){
   const y=(mode?95:33)+(mode?1:-1)*14*(1-step(0,.21)+step(.77,1))
   plate(64,y,108,25);icon(26,y,4);text(label,73,y,1,M.XP)
   spark(31,y-5,4*blink)
 }
 if(id===20){
   plate(64,64,76,24,3)
   if(mode)jewel(39,64,7)
   else{
     ray(32,70,39,57,4);ray(39,57,46,70,4);box(32,70,15,1,4)
     box(39,62,1,4,5);px(39,68,5)
   }
   text(mode?(label==='LOW'?'X1.5':label):label,73,64,1,mode?M.Gold:M.Health)
   shine(39,64,19,3,.8*pulse)
 }
}

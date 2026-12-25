import {finishes} from './finishes.js'
// Material roles are independent of each animation's six light and accent stops.
export const themes = {
  ...Object.fromEntries(Object.entries(finishes).map(([name,ramp])=>{
    const stops=ramp.split(' ')
    return [name,[0,1,2,3,3,4,5,10,11,7,12].map(i=>stops[i]).join(' ')]
  })),
  'Gilded Navy': '080f27 162442 283a5d 7285ac dfa264 ffe4a5 e1efff f25968 53bcff 56dc9f ce95ff',
  'Arcade Night': '08061f 101133 27234c 67658e f7c531 fff592 faf6ff ff3654 2bafff 39ef85 fe7fc3'
}
export const roles=['Ink','Panel','Raised','Muted','Trim','Gold','Text','Health','Mana','XP','Magic']
export const scheme=name=>themes[name].split(' ').map(v=>'#'+v)
export function materials(opts){
  const values=opts.materials||scheme('Gilded Navy')
  return Object.fromEntries(roles.map((key,i)=>[key,values[i]]))
}

// Faces are drawn from dark to light. Each map entry represents a logical pixel.
const sprites=[
 ['.....gg.....','....gwwg....','...gwbBbg...','..gwbB.Bbg..','.gwbb..BBbg.','gwwb.BB..bbg','gbb.BwwB.bBg','.gBb.BB.bBg.','..gBB..BBg..','...gBBBBg...','....gbbg....','.....gg.....'],
 ['..........www','.........wwbs','........wwbs.','.......wwbs..','......wwbs...','.....wwbs....','.g..wwbs.....','.ggwwbs......','..yggs.......','...gygg......','..rr.gg......','.rr...g......','gg...........'],
 ['....gggg....','....yggy....','....swws....','....sbbs....','...sw..bs...','..sw....bs..','.swrrrrrrbs.','.swrwrrrrbs.','swwrrrrrrrbs','swrrrrrrrRRs','srrrrrrRRRRs','.sRRRRRRRRs.','..ssssssss..'],
 ['....gggg....','...gw..yg...','..gw....yg..','..gs....gs..','..gs....gs..','.yyyyyyyyyy.','.gwwggggggg.','.gggg..gggg.','.ggg....ggg.','.gggg..gggg.','.yyyyyyyyyy.'],
 ['....p..p....','...pwppwp...','..ppwppwpp..','.pwwpwwpwwp.','.ppppwwpppp.','..PppwwppP..','...PppppP...','....PppP....','.....PP.....']
]
export function inventorySprite(px,x,y,i,m){
  const colors={g:m.Gold,y:m.Trim,w:m.Text,s:m.Muted,b:m.Mana,B:'#2461b1',r:m.Health,R:'#96294f',p:m.Magic,P:'#654995'}
  const rows=sprites[i],X=x-Math.floor(rows[0].length/2),Y=y-Math.floor(rows.length/2)
  for(let j=0;j<rows.length;j++)for(let k=0;k<rows[j].length;k++){
    if(rows[j][k]==='.')continue
    for(const [dx,dy] of [[0,1],[-1,0],[1,0],[0,-1]])px(X+k+dx,Y+j+dy,m.Ink)
  }
  rows.forEach((row,j)=>[...row].forEach((v,k)=>{if(v!=='.')px(X+k,Y+j,colors[v])}))
}

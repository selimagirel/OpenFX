// Native-grid metalwork. Keep the center free for variable-length labels.
export function braid(dot,x,y,w,h,lo,mid,hi){
  for(const dx of [1,-1])for(const dy of [1,-1]){
    const u=dx>0?x:x+w-1,v=dy>0?y:y+h-1
    const put=(a,b,k)=>dot(u+dx*a,v+dy*b,k)
    const knot=['..2332....','.31..23..2','23.22.323.','31.3..23..','3.2.32...1','22..2.321.','.332.31...','..23.2....','..3..1....','.2..1.....']
    knot.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch!=='.')put(i,j,[null,lo,mid,hi][ch])}))
    for(let i=10;i<Math.floor(w/2);i++){
      put(i,1,i%6===2?hi:mid)
      put(i,2,[mid,lo,lo,mid,hi,lo][i%6])
    }
    for(let i=10;i<Math.floor(h/2);i++)put(2,i,i%6===3?hi:i%3?lo:mid)
  }
}

export function pad(dot,x,y,index,pressed,ink,rim,face,tint){
  const Y=y+(pressed?1:0)
  for(let j=-8;j<=8;j++)for(let i=-8;i<=8;i++){
    const d=i*i+j*j
    if(d>70)continue
    if(!pressed)dot(x+i,Y+j+2,ink)
    dot(x+i,Y+j,d>53?rim:d>38?ink:face)
  }
  const signs=[
    ['#.....#','.#...#.','..#.#..','...#...','..#.#..','.#...#.','#.....#'],
    ['..###..','.#...#.','#.....#','#.....#','#.....#','.#...#.','..###..'],
    ['#######','#.....#','#.....#','#.....#','#.....#','#.....#','#######'],
    ['...#...','...#...','..#.#..','..#.#..','.#...#.','.#...#.','#######']
  ]
  signs[index].forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='#')dot(x+i-3,Y+j-3,tint)}))
}

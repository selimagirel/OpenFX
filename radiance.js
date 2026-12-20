// Accumulate light independently of paint. Encode its contribution in
// transparent RGBA so the exported sprite keeps its glow on dark stages.
export function lighting(ctx,colors,gain,scale=ctx.canvas.width/128,ox=64,oy=64){
  const n=ctx.canvas.width, height=ctx.canvas.height
  const rgb=colors.map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)))
  const flux=new Float32Array(n*height*3)
  function light(x,y,r,k=2,power=.35,aspect=1){
    if(!gain||power<=0||r<=0)return
    const X=(ox+x)*scale,Y=(oy+y)*scale
    const w=r*scale,h=w*aspect,col=rgb[k]
    const l=Math.max(1,Math.floor(X-w)),right=Math.min(n-1,Math.ceil(X+w))
    for(let j=Math.max(1,Math.floor(Y-h));j<Math.min(height-1,Y+h);j++){
      const v=1-((j+.5-Y)/h)**2
      for(let i=l;i<right;i++){
        const a=v-((i+.5-X)/w)**2
        if(a<=0)continue
        const b=(j*n+i)*3,f=gain*power*a*a*a
        flux[b]+=col[0]*f
        flux[b+1]+=col[1]*f
        flux[b+2]+=col[2]*f
      }
    }
  }
  function finish(){
    if(!gain)return
    const frame=ctx.getImageData(0,0,n,height),data=frame.data
    for(let b=0,i=0;i<data.length;b+=3,i+=4){
      const energy=Math.max(flux[b],flux[b+1],flux[b+2])
      if(energy<1)continue
      const a=data[i+3]/255,opacity=a+(1-a)*Math.min(1,energy/255)
      for(let ch=0;ch<3;ch++)data[i+ch]=(data[i+ch]*a+flux[b+ch])/opacity
      data[i+3]=opacity*255
    }
    ctx.putImageData(frame,0,0)
  }
  return {light,finish}
}

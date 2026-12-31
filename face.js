export function draw(canvas,animate=true){
 const photo=new Image(),ctx=canvas.getContext('2d')
 const hat=new Image()
 let refresh=()=>{}
 function season(){
  if(document.getElementById('winter27')&&!hat.src)hat.src='santa27.png'
  refresh()
 }
 hat.onload=()=>refresh()
 window.addEventListener('portraitseason',season)
 season()
 const dispose=new MutationObserver(()=>{if(!canvas.isConnected){window.removeEventListener('portraitseason',season);dispose.disconnect()}})
 dispose.observe(canvas.parentElement,{childList:true})
 function portrait(x,y,s){
  const festive=hat.naturalWidth&&document.getElementById('winter27')
  if(festive){
   const shift=Math.max(.065*s,Math.min(canvas.height*.15,canvas.width*.12)-y)
   ctx.drawImage(photo,0,0,photo.naturalWidth,1,x,y,s,shift+1)
   y+=shift
  }
  ctx.drawImage(photo,x,y,s,s)
  if(festive){
   ctx.save();ctx.translate(x+s*.533,y+s*.157);ctx.rotate(.075)
   ctx.shadowColor='rgba(0,0,0,.42)';ctx.shadowBlur=s*.009;ctx.shadowOffsetY=s*.005
   ctx.drawImage(hat,-s*.2,-s*.146,s*.349,s*.179)
   ctx.restore()
  }
 }
 photo.onload=()=>{
  if(!canvas.isConnected)return
  const reduced=!animate||matchMedia('(prefers-reduced-motion:reduce)').matches
  const map=document.createElement('canvas'),n=900
  map.width=map.height=n
  const sampler=map.getContext('2d')
  sampler.drawImage(photo,0,0,n,n)
  const data=sampler.getImageData(0,0,n,n).data
  const groups=Array.from({length:24},()=>[])
  let seed=398
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<(reduced?0:119000);i++){
   const x=rand()-.5,y=rand()-.5,u=.53+x*.5,v=.269+y*.5
   const k=4*(Math.floor(v*n)*n+Math.floor(u*n))
   const light=(data[k]*.56+data[k+1]*.44)/255
   const r=(x/.266)**2+(y/.387)**2
   if(r>1.09&&y<.26||light<.09||rand()>light*.92+.14)continue
   const edge=Math.abs(data[k]-data[k+8])/255
   const depth=.23*Math.sqrt(Math.max(0,1-r))+.054*Math.exp(-((x-.04)**2*240+y*y*100))+.033*light
   const level=Math.min(11,Math.floor((light*.83+edge*1.7)*12))
   const warm=x>.105+rand()*.18
   groups[level+(warm?12:0)].push([x,y,depth,rand()*6.28,rand()**5])
  }
  let last=performance.now(),t=0,px=0,py=0
  const follow=e=>{px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5}
  window.addEventListener('pointermove',follow)
  function paint(now){
   if(!canvas.isConnected){window.removeEventListener('pointermove',follow);return}
   const paused=document.body.classList.contains('still')
   if(reduced)t=4
   else if(!paused)t+=(now-last)/1000
   last=now
   const d=Math.min(devicePixelRatio,2),w=Math.round(canvas.clientWidth*d),h=Math.round(canvas.clientHeight*d)
   if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
   else if(paused&&t<4&&!reduced){requestAnimationFrame(paint);return}
   ctx.clearRect(0,0,w,h)
   const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
   const settle=ease((t-.15)/1.95),reveal=ease((t-.38)/2.32)
   const side=Math.max(w,h),left=(w-side)/2,top=(h-side)*.1
   const size=Math.min(w*1.09,h*.89)*(1-settle)+side*.5*settle
   const cx=w*.51*(1-settle)+(left+side*.53)*settle
   const cy=h*.485*(1-settle)+(top+side*.269)*settle
   const angle=(-.18+.13*Math.sin(t*.55)+px*.24)*(1-settle)
   const drift=Math.exp(-t*3.5),co=Math.cos(angle),si=Math.sin(angle)
   ctx.globalCompositeOperation='source-over'
   ctx.globalAlpha=reveal
   portrait(cx-size*1.06,cy-size*.538,size*2)
   if(reveal===1){
    window.removeEventListener('pointermove',follow)
    refresh=()=>{
     if(!canvas.isConnected)return
     const ratio=Math.min(devicePixelRatio,2)
     const W=canvas.width=Math.round(canvas.clientWidth*ratio),H=canvas.height=Math.round(canvas.clientHeight*ratio)
     const S=Math.max(W,H)
     portrait((W-S)/2,(H-S)*.1,S)
    }
    const observer=new ResizeObserver(refresh)
    observer.observe(canvas)
    const cleanup=new MutationObserver(()=>{if(!canvas.isConnected){observer.disconnect();cleanup.disconnect()}})
    cleanup.observe(document.body,{childList:true,subtree:true})
    return
   }
   ctx.globalCompositeOperation='lighter'
   groups.forEach((points,i)=>{
    const l=(i%12+1)/12
    ctx.fillStyle=i<12?'#48dbff':'#ff7038'
    ctx.globalAlpha=(.055+.92*l*l)*(1-reveal)*.84
    const dot=Math.max(.85,size*(.0012+l*.0014))
    ctx.beginPath()
    for(const [x,y,z,a,b] of points){
     const spread=(1-settle)*(b*(.009+.018*Math.sin(a+t*.8))+drift*(.15+b*.55))
     const X=cx+size*(x*co+(z-.11)*si+spread*Math.cos(a+t*.36))
     const Y=cy+size*(y+(1-settle)*(z-.12)*(.09*Math.sin(t*.71)+(reduced?0:py*.16))+spread*Math.sin(a+t*.36))
     ctx.moveTo(X+dot*.5,Y);ctx.arc(X,Y,dot*.5,0,Math.PI*2)
    }
    ctx.fill()
   })
   requestAnimationFrame(paint)
  }
  requestAnimationFrame(paint)
 }
 photo.src='img/yehor.jpg'
}

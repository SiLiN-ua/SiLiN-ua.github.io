(()=>{
const q=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const en=()=>document.documentElement.lang==='en'
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const quiet=()=>reduce.matches||document.body.classList.contains('motion-paused')
const shots=['fbparser-overview','tgparser-graph-full','tgparser-dashboard']
const src=i=>'img/uploads/projects/'+(i===2?'kiriko-splash.jpg':shots[i]+'.png')
const terminal=q('.page-projects .dossier-scene')
if(terminal) terminal.innerHTML='<img class="screen-shot" src="'+src(1)+'" alt="TGParser">'
const hero=q('.opening')
if(!hero)return
const title=q('.opening h1')
title.querySelectorAll('br')[1].replaceWith(' ')
const name=q('.name-label')
name.prepend(Object.assign(document.createElement('i'),{className:'status-dot'}))
q('.opening-bottom a').href='#world'
hero.insertAdjacentHTML('beforeend','<div class="orbit" aria-hidden="true"><svg viewBox="0 0 720 720"><defs><linearGradient id="rim" x2="1" y2=".5"><stop stop-color="#76e5fe"/><stop offset=".47" stop-color="#79cbff" stop-opacity="0"/><stop offset="1" stop-color="#5ac8ff"/></linearGradient></defs><g fill="none" stroke="url(#rim)"><circle cx="360" cy="360" r="306" stroke-width=".8"/><circle cx="360" cy="360" r="321" stroke-dasharray="1 9" stroke-width="3"/><path d="M54 360A306 306 0 0 1 360 54" stroke-dasharray="42 440" stroke-width="3"/></g><circle cx="54" cy="360" r="4" fill="#b3faff"/></svg></div>')
const lab=q('#lab'),cases=q('#investigations'),book=q('.blue-room-feature')
cases.after(lab);lab.after(book);book.after(q('.home-mentoring'))
const archive=document.createElement('details')
archive.className='film-archive section-shell'
archive.innerHTML='<summary></summary>'
q('.home-mentoring').after(archive)
all('.method-band,.memoir,.shadow-library,.credentials-showcase,.course-feature,.speaking-showcase,.practice-section,.about-strip').forEach(el=>archive.append(el))
const deck=document.createElement('div')
deck.className='film-deck'
deck.innerHTML='<a class="monitor"><img alt=""><span></span></a><div class="selectors"></div>'
lab.querySelector('.section-heading').after(deck)
const data=[['FBParser','SOCMINT'],['TGParser','LINK ANALYSIS'],['Kiriko','AI · RESEARCH']]
function select(i){
 const a=deck.querySelector('a'),img=a.querySelector('img')
 a.href='project.html?slug='+data[i][0].toLowerCase()
 img.src=src(i);img.alt=data[i][0]
 a.querySelector('span').textContent=data[i][0]+' ↗'
 all('.selectors button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 if(!quiet())img.animate([{opacity:.25,transform:'scale(1.07)'},{opacity:1,transform:'scale(1)'}],{duration:750,easing:'ease-out'})
}
data.forEach(([n,d],i)=>{
 const b=document.createElement('button')
 b.innerHTML='<small>0'+(i+1)+' / '+d+'</small>'+n+' <span>↗</span>'
 b.onclick=()=>select(i);deck.lastChild.append(b)
})
select(0)
function translate(){
 archive.firstChild.textContent=en()?'More · Books, talks and experience':'Більше · Книги, виступи та досвід'
 all('#investigations .section-heading .eyebrow,#lab .section-heading .eyebrow,.blue-room-copy .eyebrow').forEach((e,i)=>e.textContent=e.textContent.replace(/^\d+ /,'0'+(i+1)+' '))
}
translate();document.addEventListener('langchange',()=>requestAnimationFrame(translate))
const globe=q('.globe-stage'),cover=q('.blue-room-cover')
let pending=false
function render(){
 pending=false
 const h=innerHeight,y=Math.min(1,Math.max(0,-hero.getBoundingClientRect().top/hero.offsetHeight))
 const progress=el=>Math.min(1,Math.max(0,(h-el.getBoundingClientRect().top)/(h+el.offsetHeight)))
 hero.style.setProperty('--push',quiet()?1:1+y*.14)
 globe.style.scale=quiet()?1:.76+progress(q('#world'))*.56
 cover.style.transform=quiet()?'none':'perspective(1100px) rotateY('+(progress(book)*45-29)+'deg)'
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(render)}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);render()
q('.motion-toggle')?.addEventListener('click',schedule)
reduce.addEventListener('change',schedule)
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting&&!quiet()){
 const play=e.target.querySelector('.trace-play')
 if(play?.getAttribute('aria-pressed')==='false')play.click()
 observer.unobserve(e.target)
 }
}),{threshold:.48})
all('.trace-case').forEach(el=>observer.observe(el))
const tour=document.createElement('button'),host=q('.opening-content')
tour.className='tour'
host.append(tour)
let frame=0,running=false
const label=()=>tour.textContent=running?(en()?'Stop tour':'Зупинити показ'):(en()?'Play the story':'Переглянути історію')
label();document.addEventListener('langchange',label)
function stop(){
 if(!running)return
 running=false;cancelAnimationFrame(frame);tour.classList.remove('running');host.append(tour);label()
}
tour.onclick=()=>{
 if(running)return stop()
 if(quiet())return
 running=true;document.body.append(tour);tour.classList.add('running');label()
 const scenes=[q('#world'),...all('.trace-case'),deck,book,q('.contact-band')]
 let start=performance.now(),from=scrollY,i=0
 function tick(now){
  if(quiet()||!running)return stop()
  const scene=scenes[i],elapsed=now-start,u=Math.min(1,elapsed/2200)
  const target=scrollY+scene.getBoundingClientRect().top-Math.max(84,(innerHeight-scene.offsetHeight)/2)
  scrollTo({top:from+(target-from)*(.5-.5*Math.cos(Math.PI*u)),behavior:'instant'})
  if(scene===deck&&elapsed>4200&&deck.querySelector('img').src.endsWith(src(0)))select(1)
  if(elapsed>(scene.matches('.trace-case')?12000:7200)){
   if(++i===scenes.length)return stop()
   start=now;from=scrollY
  }
  frame=requestAnimationFrame(tick)
 }
 select(0);frame=requestAnimationFrame(tick)
}
for(const event of ['wheel','touchstart','keydown','pointerdown'])addEventListener(event,e=>{if(e.target!==tour||e.key==='Escape')stop()},{passive:true})
function expand(){if(location.hash&&archive.contains(document.getElementById(location.hash.slice(1))))archive.open=true}
expand();addEventListener('hashchange',expand)
})()

(()=>{
if(window!==top)return
const calendar=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Kyiv',year:'numeric',month:'2-digit',day:'2-digit'})
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let events,videoObserver,host,root,card,canvas,frame,phase,observer,quiet=motion.matches
function saved(k,v){try{return v?sessionStorage.setItem('winter27'+k,v):sessionStorage.getItem('winter27'+k)}catch{}}
quiet=quiet||saved('quiet')==='1'
function paint(){
 cancelAnimationFrame(frame)
 const c=canvas.getContext('2d'),w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,2)
 canvas.width=w*d;canvas.height=h*d;c.scale(d,d)
 const lights=Math.ceil(w/32),loops=Math.ceil(w/420)
 const flakes=Array.from({length:Math.min(148,w/10+22)},()=>({x:Math.random()*w,y:Math.random()*h,r:.55+Math.random()**2*1.8}))
 let last=0
 function draw(t){
  if(!quiet)frame=requestAnimationFrame(draw)
  if(t-last<32&&!quiet)return
  const dt=Math.min(60,t-last)/1000;last=t
  c.clearRect(0,0,w,h)
  const sag=x=>1+(w<600?8:14)*Math.abs(Math.sin(x/w*loops*Math.PI))
  c.beginPath();for(let x=0;x<=w;x+=2)c.lineTo(x,sag(x))
  c.strokeStyle='#85734f';c.stroke()
  for(let i=0;i<lights;i++){
   const x=(i+.5)*w/lights,y=sag(x)+4
   c.globalAlpha=.84+.16*Math.sin(t/850+i*17)
   c.shadowBlur=12;c.shadowColor=c.fillStyle=['#ffbb55','#ffefb0','#a7eaff','#ffce69','#ff8270'][i%5]
   c.beginPath();c.ellipse(x,y,2.5,4,i%2?.22:-.22,0,7);c.fill();c.fill()
   c.fillStyle='#fffdea';c.fillRect(x-1,y-2,2,4)
  }
  for(const [fraction,length] of (w<700?[[.5,19]]:[[.32,27],[.36,13],[.51,35],[.66,19],[.71,30]])){
   const x=w*fraction,y=sag(x)+length
   c.shadowBlur=0;c.strokeStyle='#ecca8777';c.beginPath();c.moveTo(x,sag(x));c.lineTo(x,y);c.stroke()
   c.save();c.translate(x,y);c.rotate(Math.sin(t/1300+x)*.12);c.fillStyle='#ffe1a1';c.shadowColor='#ffae38';c.shadowBlur=11
   c.beginPath();for(let j=0;j<8;j++){const r=j%2?2:5+length*.13;c.lineTo(Math.cos(j*Math.PI/4)*r*.75,Math.sin(j*Math.PI/4)*r)}c.closePath();c.fill();c.restore()
  }
  c.shadowBlur=0;c.fillStyle='#effbff'
  if(!quiet)for(const f of flakes){
   f.y=(f.y+dt*(9+f.r*17))%h;f.x=(f.x+w+dt*(4+10*Math.sin(t/1800+f.y/95)))%w
   c.globalAlpha=.16+f.r*.17;c.beginPath();c.arc(f.x,f.y,f.r,0,7);c.fill()
  }
  c.globalAlpha=1
 }
 draw(performance.now())
}
let chosen=saved("language")
function labels(){
 const en=chosen?chosen==='en':document.documentElement.lang==='en'||new URLSearchParams(location.search).get('lang')==='en'&& !document.querySelector('[data-lang].active')
 const t=(a,b)=>en?b:a
 card.classList.toggle('quiet',quiet)
 card.lang=en?'en':'uk'
 for(const b of card.querySelectorAll('[data-choice]'))b.setAttribute('aria-pressed',String(b.dataset.choice===card.lang))
 const gift=root.querySelector('.gift')
 gift.title=gift.ariaLabel=t('Відкрити привітання','Open greeting')
 root.querySelector('h2').textContent=phase==='eve'?t('З прийдешнім Новим роком!','Wishing you a happy New Year!'):t('З Новим роком!','Happy New Year!')
 root.querySelector('p').textContent=t('Нехай у 2027 році вдома частіше збираються всі, кого ви любите. Бажаю нам миру, тепла й добрих звісток.','May 2027 bring everyone you love home more often. Wishing us all peace, warmth and good news.')
 root.querySelector('i').textContent=t('Єгор Селін','Yehor Selin')
 root.querySelector('.enter').textContent=t('До сайту','Enter site')+'  →'
 root.querySelector('.close').ariaLabel=t('Закрити','Close')
 const toggle=root.querySelector('.snow')
 toggle.title=toggle.ariaLabel=quiet?t('Увімкнути сніг','Enable snow'):t('Вимкнути сніг','Disable snow')
 toggle.setAttribute('aria-pressed',String(!quiet))
}
function soundtrack(){
 const music=new Audio('christmas-carols-27.mp3'),header=document.querySelector('#audio')
 const original=header?.textContent
 music.loop=true;music.volume=0.42
 let enabled=true,playingVideo=false,pending=false
 try{enabled=localStorage.getItem('holiday27sound')!=='off'}catch{}
 const controls=[...root.querySelectorAll('.tune')]
 if(header){controls.push(header);root.querySelector('.outside').hidden=true}
 function render(){
  const on=!music.paused
  for(const b of controls){
   b.textContent='♫ '+(on?'ON':'OFF')
   b.setAttribute('aria-pressed',String(on))
   b.ariaLabel=(card.lang==='en'?(on?'Mute music':'Play music'):(on?'Вимкнути музику':'Увімкнути музику'))
  }
 }
 function sync(){
  if(!enabled||playingVideo||document.hidden||!phase){music.pause();render();return}
  if(music.paused&&!pending){pending=true;music.play().catch(()=>{}).finally(()=>{pending=false;render()})}
 }
 for(const b of controls)b.addEventListener('click',e=>{
  e.stopImmediatePropagation();enabled=music.paused
  try{localStorage.setItem('holiday27sound',enabled?'on':'off')}catch{}
  sync()
 },{capture:true,signal:events.signal})
 document.addEventListener('click',e=>{if(!e.composedPath().some(n=>controls.includes(n)))sync()},{capture:true,signal:events.signal})
 document.addEventListener('visibilitychange',sync,{signal:events.signal})
 music.onplaying=music.onpause=render
 events.signal.addEventListener('abort',()=>{music.onplaying=music.onpause=null;music.pause();music.removeAttribute('src');music.load();if(header){header.textContent=original;header.removeAttribute('aria-pressed');header.removeAttribute('aria-label')}})
 render();sync()
 return v=>{playingVideo=v;sync();render()}
}

function mount(){
 events=new AbortController()
 host=document.createElement('div');host.id='winter27';document.body.append(host)
 root=host.attachShadow({mode:'open'})
 root.innerHTML=`<style>
 :host{position:fixed;inset:0;z-index:9999;pointer-events:none}
 canvas{width:100%;height:100%;pointer-events:none}
 button{pointer-events:auto;cursor:pointer;color:white;border:0;font:16px Arial}
 .snow,.close{position:absolute;right:12px;top:12px;border-radius:50%;width:40px;height:40px;background:#071424bf;border:1px solid #ffdf9755;font-size:23px}
 .snow{top:auto;bottom:14%;color:#ffe3ab;right:6px;width:36px;height:36px;font-size:21px}
 .snow[aria-pressed=false]{opacity:.6}
 dialog{pointer-events:auto;box-sizing:border-box;width:min(660px,92vw);max-width:none;max-height:92dvh;margin:auto;padding:0 0 24px;overflow:auto;background:linear-gradient(#102642,#061322);border:1px solid #dfb86d88;border-radius:21px;color:#fff;text-align:center;box-shadow:0 24px 100px #000b}
 dialog::backdrop{background:#010915b8;backdrop-filter:blur(3px)}
 img{display:block;width:100%;height:clamp(148px,34vh,295px);object-fit:cover;object-position:54% top;mask-image:linear-gradient(black 78%,transparent)}
 small{display:block;color:#ecc68b;font:13px monospace;letter-spacing:.32em;margin-top:3px}
 h2{font:normal clamp(31px,5vw,46px)/1.06 Georgia,serif;color:#ffe2ac;letter-spacing:-.035em;margin:12px 5%;text-wrap:balance}
 p{font:clamp(15px,2vw,17px)/1.5 Arial;color:#e0ebf5;margin:0 auto;max-width:440px;width:86%;text-wrap:pretty}
 i{display:block;font:italic 20px Georgia;color:#f4d8ab;margin:12px auto 20px}
 .enter{background:#ffe0a1;color:#101c2a;border-radius:30px;font-weight:bold;padding:14px 30px}
 button:hover{filter:brightness(1.16)}
 @media(max-width:640px){img{height:51vw}.snow{width:32px;height:32px;bottom:10%;right:4px}}
 @media(prefers-reduced-motion:no-preference){dialog[open]{animation:open27 .55s ease-out}@keyframes open27{from{opacity:0;transform:translateY(16px)}}}
 .gift{position:absolute;right:6px;bottom:calc(14% + 42px);width:36px;height:36px;padding:0;display:grid;place-items:center;color:#ffe6ac;border:1px solid #deb97488;border-radius:50%;background:#091d32dd;box-shadow:0 0 18px #ffbf4824}
 .language{position:absolute;left:12px;top:12px;display:flex;padding:3px;border-radius:22px;background:#051124ee;border:1px solid #f4ce8677}
 .language button{font:bold 13px Arial;letter-spacing:1px;background:transparent;border-radius:18px;height:36px;width:46px}
 .language [aria-pressed=true]{color:#081528;background:#ffe1a4}
 .scene{position:relative;overflow:hidden}
 .magic{position:absolute;inset:0;pointer-events:none}
 .magic span{position:absolute;color:#fff7ce;filter:drop-shadow(0 0 5px gold);font-size:15px;opacity:.65}
 .magic span:first-child{font-size:25px}
 dialog{background:radial-gradient(ellipse at 50% 40%,#163553,transparent 62%),linear-gradient(#0f2843,#051322);box-shadow:0 0 0 5px #fcdfa00a,0 16px 100px #000b}
 small{display:flex;justify-content:center;align-items:center;gap:15px;color:#ffdfa2}
 small:before,small:after{content:"";width:15%;height:1px;background:linear-gradient(90deg,transparent,#efc881aa)}
 small:after{transform:rotate(180deg)}
 .enter{background:linear-gradient(115deg,#efc47b,#fff0c4,#f6ca80);box-shadow:0 4px 25px #feca6024}
 button:focus:not(:focus-visible){outline:none}
 @media(max-width:640px){.magic span:first-child{left:72%!important}.gift{bottom:calc(10% + 38px);right:4px;width:32px;height:32px}}
 @media(prefers-reduced-motion:no-preference){
 .magic:after{content:"";position:absolute;inset:-100px 0 0;background:radial-gradient(circle at 20% 30%,#fffd 1px,transparent 1.6px) 0 0/73px 100px,radial-gradient(circle at 73% 72%,#fff9 1.3px,transparent 2px) 0 0/119px 100px;animation:fall 6s linear infinite}
 @keyframes fall{to{transform:translateY(100px)}}
 .magic span{animation:glint 3.7s ease-in-out infinite}
 @keyframes glint{0%,65%,100%{opacity:0;transform:translate(-50%,-50%) scale(.3)}80%{opacity:1;transform:translate(-50%,-50%) scale(1.2)}}
 }
 .quiet .magic{display:none}
 .tune{position:absolute;background:#071424ed;border:1px solid #f4ce8677;border-radius:24px;top:13px;right:60px;height:40px;padding:0 10px;font:bold 12px Arial;color:#ffe3ab}
 .outside{top:auto;bottom:calc(14% + 86px);right:6px}
 @media(max-width:640px){.outside{bottom:calc(10% + 76px)}}
 </style><button class="tune outside"></button><canvas aria-hidden="true"></canvas><button class="snow">❄</button><button class="gift"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M2 8h20v4H2zM4 12v9h16v-9M12 8v13M12 8C1 8 5 0 9 4L12 8C23 8 19 0 15 4Z"/></svg></button><dialog aria-labelledby="wish"><div class="scene"><img alt=""><div class="magic" aria-hidden="true"></div></div><div class="language"><button data-choice="uk" lang="uk" aria-label="Українська">UA</button><button data-choice="en" lang="en" aria-label="English">EN</button></div><button class="tune"></button><button class="close">×</button><small>✦　2027　✦</small><h2 id="wish"></h2><p></p><i></i><button class="enter" autofocus></button></dialog>`
 canvas=root.querySelector('canvas');card=root.querySelector('dialog')
 root.querySelector('.gift').onclick=()=>{card.querySelector('img').src='winter27.png';card.showModal()}
 card.onclick=e=>{
  const choice=e.target.closest('[data-choice]')
  if(choice){chosen=choice.dataset.choice;saved('language',chosen);labels();return}
  if(e.target.closest('.close,.enter'))card.close()
  else if(e.target===card){const r=card.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)card.close()}
 }
 const magic=card.querySelector('.magic')
 for(const [x,y] of [[68,7],[60,40],[75,47],[65,57],[80,69],[57,74],[30,35],[45,14],[15,49],[89,32]]){
  const star=document.createElement('span');star.textContent='✦'
  star.style.cssText='left:'+x+'%;top:'+y+'%;animation-delay:-'+(x%9)*.4+'s'
  magic.append(star)
 }
 card.onkeydown=e=>e.stopPropagation()
 card.onwheel=e=>e.stopPropagation()
 root.querySelector('.snow').onclick=()=>{quiet=!quiet;saved('quiet',quiet?'1':'0');labels();paint()}
 const audioState=soundtrack()
 const videoState=()=>{const active=Array.from(document.querySelectorAll("video")).some(v=>v.controls&&!v.paused);host.style.display=active?"none":"";audioState(active)}
 for(const event of ["play","pause","ended","emptied"])document.addEventListener(event,videoState,{capture:true,signal:events.signal})
 videoObserver=new MutationObserver(videoState);videoObserver.observe(document.getElementById("stage")||host,{childList:true})
 videoState()
 observer=new MutationObserver(labels);observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
 addEventListener('resize',paint);paint()
}
function update(){
 const date=calendar.format(new Date())
 const next=date==='2026-12-31'?'eve':['2027-01-01','2027-01-02'].includes(date)?'year':''
 if(next===phase)return
 phase=next
 if(!phase){
  if(host){card.close();host.remove();window.dispatchEvent(new Event("portraitseason"));events.abort();videoObserver.disconnect();host=null;observer.disconnect();cancelAnimationFrame(frame);removeEventListener('resize',paint)}
  return
 }
 if(!host){mount();window.dispatchEvent(new Event("portraitseason"))}
 labels()
 if(!saved(phase)&&!document.fullscreenElement&&!document.querySelector('dialog[open],video:not([muted]):fullscreen')&&!Array.from(document.querySelectorAll('video')).some(v=>!v.paused&&v.controls)){
  root.querySelector('img').src='winter27.png'
  if(!card.open)card.showModal()
  saved(phase,'1')
 }
}
function check(){
 update()
 if(phase||Date.now()<Date.parse('2026-12-31T00:00:00+02:00'))setTimeout(check,60000-Date.now()%60000+5)
}
check()
if(phase||Date.now()<Date.parse('2026-12-31T00:00:00+02:00')){
 document.addEventListener('visibilitychange',update);addEventListener('pageshow',update)
}
})()

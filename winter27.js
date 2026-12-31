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
  c.shadowBlur=0;c.fillStyle='#effbff'
  if(!quiet)for(const f of flakes){
   f.y=(f.y+dt*(9+f.r*17))%h;f.x=(f.x+w+dt*(4+10*Math.sin(t/1800+f.y/95)))%w
   c.globalAlpha=.16+f.r*.17;c.beginPath();c.arc(f.x,f.y,f.r,0,7);c.fill()
  }
  c.globalAlpha=1
 }
 draw(performance.now())
}
function labels(){
 const en=document.documentElement.lang==='en'||new URLSearchParams(location.search).get('lang')==='en'&& !document.querySelector('[data-lang].active')
 const t=(a,b)=>en?b:a
 root.querySelector('h2').textContent=phase==='eve'?t('З прийдешнім Новим роком!','Wishing you a happy New Year!'):t('З Новим роком!','Happy New Year!')
 root.querySelector('p').textContent=t('Нехай у 2027 році вдома частіше збираються всі, кого ви любите. Бажаю нам миру, тепла й добрих звісток.','May 2027 bring everyone you love home more often. Wishing us all peace, warmth and good news.')
 root.querySelector('i').textContent=t('Єгор Селін','Yehor Selin')
 root.querySelector('.enter').textContent=t('До сайту','Enter site')+'  →'
 root.querySelector('.close').ariaLabel=t('Закрити','Close')
 const toggle=root.querySelector('.snow')
 toggle.title=toggle.ariaLabel=quiet?t('Увімкнути сніг','Enable snow'):t('Вимкнути сніг','Disable snow')
 toggle.setAttribute('aria-pressed',String(!quiet))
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
 </style><canvas aria-hidden="true"></canvas><button class="snow">❄</button><dialog aria-labelledby="wish"><img alt=""><button class="close">×</button><small>✦　2027　✦</small><h2 id="wish"></h2><p></p><i></i><button class="enter" autofocus></button></dialog>`
 canvas=root.querySelector('canvas');card=root.querySelector('dialog')
 card.onclick=e=>{if(e.target===card||e.target.closest('button'))card.close()}
 card.onkeydown=e=>e.stopPropagation()
 card.onwheel=e=>e.stopPropagation()
 root.querySelector('.snow').onclick=()=>{quiet=!quiet;saved('quiet',quiet?'1':'0');labels();paint()}
 const videoState=()=>{host.style.display=Array.from(document.querySelectorAll("video")).some(v=>v.controls&&!v.paused)?"none":""}
 for(const event of ["play","pause","ended","emptied"])document.addEventListener(event,videoState,{capture:true,signal:events.signal})
 videoObserver=new MutationObserver(videoState);videoObserver.observe(document.getElementById("stage")||host,{childList:true})
 observer=new MutationObserver(labels);observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
 addEventListener('resize',paint);paint()
}
function update(){
 const date=calendar.format(new Date())
 const next=date==='2026-12-31'?'eve':['2027-01-01','2027-01-02'].includes(date)?'year':''
 if(next===phase)return
 phase=next
 if(!phase){
  if(host){card.close();host.remove();events.abort();videoObserver.disconnect();host=null;observer.disconnect();cancelAnimationFrame(frame);removeEventListener('resize',paint)}
  return
 }
 if(!host)mount()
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

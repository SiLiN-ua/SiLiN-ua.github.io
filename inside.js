function memoirPlayer(english){
 return '<video class="trailer" controls playsinline preload="metadata" poster="memoir-06.jpg" src="Vse-Dobre-06.mp4"></video>'
}
(()=>{
const page=location.pathname.split('/').pop().split('.')[0],q=s=>document.querySelector(s)
const css=document.createElement('link');css.rel='stylesheet';css.href='inside.css';document.head.append(css)
function home(){document.querySelectorAll('a[href^="index.html"],.nav__brand,.footer-logo').forEach(a=>{if(a.tagName==='A')a.href='trace.html'+(document.documentElement.lang==='en'?'?lang=en':'')+(a.hash.match(/^#[1-8]$/)?a.hash:'')})}
document.addEventListener('langchange',home);home()
const path='img/uploads/',event=path+'events/dduvs-guest-expert-2026-10-31/dduvs-guest-expert-2026-10-31-0'
const art={books:'winter.png',about:'img/yehor.jpg',speaking:event+'2.png',mentoring:event+'3.png',education:path+'courses/udemy-osint-telegram-beginner.jpg',cases:'twins.png',simulator:'games/cases/case-001/assets/c3p1-studio-night.jpg',tools:path+'projects/tgparser-graph-full.png',contact:'winter.png',recommendations:event+'1.png',blog:path+'projects/uawar-map_empty.jpg'}
const hero=q('.dossier-hero'),slot=q('.dossier-scene')
if(hero&&art[page]&&!location.search.includes('slug=')){
 hero.style.setProperty('--picture','url("'+art[page]+'")');hero.classList.add('inside-image')
 if(slot)slot.hidden=true
}
if(slot&&page==='play'){
 const v=document.createElement('video');v.src='zero.mp4';v.loop=true;v.muted=true;v.playsInline=true;v.controls=true;v.autoplay=!matchMedia('(prefers-reduced-motion: reduce)').matches
 slot.className='inside-video';slot.replaceChildren(v)
}
if(page==='projects'&&slot){slot.className='product-shot';slot.innerHTML='<img style="width:100%;object-fit:contain" src="img/uploads/projects/tgparser-graph-full.png" alt="TGParser">'}
if(page==='books'&&hero){
 hero.remove()
 const shelf=q('#books-list')
 const header=document.createElement('div')
 header.className='library-title'
 shelf.before(header)
 const feature=document.createElement('div')
 feature.className='film-feature'
 feature.innerHTML=memoirPlayer(document.documentElement.lang==='en')+'<div><h1></h1><p></p><a></a></div>'
 header.before(feature)
 function localize(){
 const en=document.documentElement.lang==='en'
 feature.querySelector('h1').textContent=en?'Everything Is Fine':'Все добре'
 feature.querySelector('p').textContent=en?'War and OSINT · Book trailer · 02:32':'Війна та OSINT · Буктрейлер · 02:32'
 const a=feature.querySelector('a')
 a.textContent=en?'Read the memoir ↗':'Читати мемуари ↗'
 a.href='content/books/pdfs/Everything_Is_Fine_'+(en?'EN':'UK')+'.pdf'
 }
 localize();document.addEventListener('langchange',localize)
 function label(){header.textContent=document.documentElement.lang==='en'?'Books by Yehor Selin':'Книги Єгора Селіна'}
 label();document.addEventListener('langchange',label)
}
if(page==='cases'&&new URLSearchParams(location.search).get('slug')){
 hero?.remove()
 document.body.classList.add('reading-case')
 const story=new URLSearchParams(location.search).get('slug')
 if(['numeric-identifier','crypto-scam-call-centre','twin-candidate-screening','plate-geolocation-attribution','strike-video-attribution','monobank-jar-volunteer-attribution','waze-username-attribution'].includes(story)){
  const a=document.createElement('a')
  a.className='trace-return'
  function backLink(){
   const english=document.documentElement.lang==='en'
   a.textContent=english?'← Back to cases':'← До справ'
   a.href='trace.html'+(english?'?lang=en' :'')+'#2'+({'numeric-identifier':'/telegram','plate-geolocation-attribution':'/plates','strike-video-attribution':'/balcony','monobank-jar-volunteer-attribution':'/jar','waze-username-attribution':'/waze'}[story]||'')
  }
  backLink();document.addEventListener('langchange',backLink)
  q('#article-body')?.before(a)
 }
}
if(page==='play'&&hero){const a=document.createElement('a');a.href='trace.html'+(document.documentElement.lang==='en'?'?lang=en':'')+'#6';a.className='trace-return';a.textContent='↖ THE HUMAN TRACE / 06';hero.append(a)}
if(page==='simulator-01')q('[data-case-id="shadow-candidate"]')?.setAttribute('id','shadow-candidate')
})()

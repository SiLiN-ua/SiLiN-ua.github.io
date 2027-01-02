import {archive} from './trace-archive.js?v=10'
function memoirPlayer(english){
 return '<video class="trailer" controls playsinline preload="metadata" poster="memoir-06.jpg" src="Vse-Dobre-06.mp4"></video>'
}
import {draw} from './face.js?v=hat27'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],en=(()=>{const l=new URLSearchParams(location.search).get('lang');if(l)return l==='en';try{return localStorage.getItem('ys_lang')==='en'}catch{return false}})(),t=(a,b)=>en?b:a
document.documentElement.lang=en?'en':'uk'
try{localStorage.setItem('ys_lang',document.documentElement.lang)}catch{}
const titles=t(['Слід','Справи','Книги','Все добре','Навчання','Ігри','Розробки','Про мене','Сертифікати','Рекомендації'],['Trace','Cases','Books','Everything Is Fine','Teaching','Games','Projects','About me','Certificates','Recommendations'])
const url=p=>en?p.replace(/^[^#]*/,path=>path+(path.includes('?')?'&':'?')+'lang=en'):p
const link=(p,n)=>'<a class="link" href="'+url(p)+'">'+n+' ↗</a>'
const btn=(n,id)=>'<button id="'+id+'">'+n+'</button>'
const stage=$('#stage'),nav=$('nav'),panel=$('aside')
let portraitSeen=false
try{
 if(performance.getEntriesByType('navigation')[0]?.type!=='reload')
  portraitSeen=sessionStorage.getItem('trace.portraitSeen')==='1'
}catch{}
let archiveStart=0,page=0,sub=0,elapsed=0,running=false,ac,stamp=performance.now(),tick=0
const caseSeconds=5
const lab=['FBParser','TGParser','Kiriko','UA-War','KagamiID','ThunderTrace']
const demo=t(['Від огляду профілю Facebook до перевірки зв’язків.','Повідомлення, автори й чати у графі Telegram.','Робоче середовище для перевірки кандидатів і підготовки звіту.','Карта та звіт про повітряні атаки. Архівні знімки.','Пошук за цифровими ідентифікаторами.','Один псевдонім. Пошук на різних платформах.'],['From a Facebook profile overview to relationship checks.','Messages, authors and chats in a Telegram graph.','Candidate research and report drafting.','Air attack map and report. Archived screenshots.','Research by digital identifiers.','One username across multiple platforms.'])
const books=[
 {slug:'the-shadow-files-vol-1-foundations', theme:0, title:'The Shadow Files', cover:t('img/uploads/Cover_ShadowFiles_Vol1_UK.png','img/uploads/Cover_ShadowFiles_Vol1_EN.png'),
  desc:t("Фундамент. Як почати пошук за ніком, поштою чи телефоном і перевірити перші знахідки.","Foundations. Start with a username, email address or phone number and learn to verify your first leads.")},
 {slug:'the-shadow-files-vol-2-cross-platform-attribution', theme:0, title:'The Shadow Files', cover:t('img/uploads/Cover_ShadowFiles_Vol2_UK.png','img/uploads/Cover_ShadowFiles_Vol2_EN.png'),
  desc:t("Кросплатформна атрибуція. Як перевірити, чи належать профілі в різних мережах одній людині.","Cross-Platform Attribution. How can you tell whether profiles on different platforms belong to the same person?")},
 {slug:'the-shadow-files-vol-3-hard-targets', theme:0, title:'The Shadow Files', cover:t('img/uploads/Cover_ShadowFiles_Vol3_UK.png','img/uploads/Cover_ShadowFiles_Vol3_EN.png'),
  desc:t("Важкі цілі. Де шукати сліди видаленого акаунта і як визначити місце зйомки за фото без метаданих.","Hard Targets. Trace a deleted account or locate the scene of a photograph stripped of its metadata.")},
 {slug:'the-shadow-files-vol-4-the-craft', theme:0, title:'The Shadow Files', cover:t('img/uploads/Cover_ShadowFiles_Vol4_UK.png','img/uploads/Cover_ShadowFiles_Vol4_EN.png'),
  desc:t("Ремесло. Як узгодити межі розслідування з клієнтом і пояснити, наскільки надійні висновки.","The Craft. Agree the scope of an investigation with a client and explain how much confidence to place in your findings.")},
 {slug:'the-blue-room', theme:1, title:t("Блакитна кімната","The Blue Room"), cover:t('img/uploads/Cover_BlueRoom_UK.webp','img/uploads/Cover_BlueRoom_EN.webp'),
  desc:t("Telegram OSINT. Як перетворити знахідки на перевірений звіт.","Telegram OSINT, from discovery to a verified report.")},
 {slug:'the-snow-room', theme:2, title:t("Снігова кімната","The Snow Room"), cover:t('img/uploads/Cover_TheSnowRoom_UK.png','img/uploads/Cover_TheSnowRoom_UK.png'),
  desc:t("Саппоро. Зима. Перша книга трилогії «Файли Ляльковика».","Winter in Sapporo. The Puppeteer Files begin.")},
 {slug:'nine-rooms', theme:3, title:t("Дев’ять кімнат","Nine Rooms"), cover:t('img/uploads/Cover_NineRooms_UK.png','img/uploads/Cover_NineRooms_UK.png'),
  desc:t("Зачинений бар у Сусукіно. Друга книга трилогії.","A shuttered bar in Susukino. Book two.")},
 {slug:'the-last-room', theme:4, title:t("Остання кімната","The Last Room"), cover:t('img/uploads/Cover_TheLastRoom_UK.png','img/uploads/Cover_TheLastRoom_UK.png'),
  desc:t("Мис Ерімо. Фінал «Файлів Ляльковика».","Cape Erimo. The trilogy ends.")},
 {slug:'reputation', theme:5, title:t("REPUTATION","REPUTATION"), cover:t('img/uploads/Cover_REPUTATION_UK.png','img/uploads/Cover_REPUTATION_UK.png'),
  desc:t("Сіетл. Звичайна перевірка репутації стає справою приватного детектива.","A Seattle detective takes a reputation screening assignment.")},
 {slug:'behind-the-digital-trace', theme:6, title:t("За цифровим слідом","Behind the Digital Trace"), cover:t('img/uploads/Cover_BehindDigitalTrace_UK.png','img/uploads/Cover_BehindDigitalTrace_EN.png'),
  desc:t("Мемуар про увагу.","A memoir about attention.")}
]
const tabs=arr=>'<div class="tabs">'+arr.map((n,i)=>'<button data-i="'+i+'" aria-pressed="'+(i===sub)+'">'+n+'</button>').join('')+'</div>'
const scene=(tag,title,p,actions='',media='')=>media+'<article><small>'+tag+'</small><h1>'+title+'</h1><p>'+p+'</p><div class="actions">'+actions+'</div></article>'
const photo=i=>'img/uploads/events/dduvs-guest-expert-2026-10-31/dduvs-guest-expert-2026-10-31-0'+i+'.png'
const stories=[
 [6,'call-centre','crypto-scam-call-centre','case-office.png','Кол-центр','Call centre','КРИПТОШАХРАЙСТВО','CRYPTO FRAUD','Усередині<br><em>кол-центру.</em>','Inside the<br><em>call centre.</em>','Два дні я спостерігав, як шахраї завойовують довіру людей. Згодом упізнав цю схему в історії друга й допоміг йому зберегти 30 000 доларів.','I spent two days watching scammers earn people’s trust. Later, I recognised the same tactics in a friend’s story and helped him avoid losing $30,000.'],
 [5,'telegram','numeric-identifier','case-telegram.png','ID у Telegram','Telegram ID','ВСТАНОВЛЕННЯ ОСОБИ','IDENTITY','Один ID.<br><em>Дві країни.</em>','One ID.<br><em>Two countries.</em>','На початку я мав лише числовий ID у Telegram. Менш ніж за три години знайшов розбіжність між заявленою країною проживання та цифровими слідами.','I started with just a Telegram ID. In under three hours, I found a discrepancy between the stated country of residence and the account’s digital traces.'],
 [7,'plates','plate-geolocation-attribution','case-plates.png','Номери авто','Licence plates','БЕЗПЕКА ЦИВІЛЬНИХ','CIVILIAN SAFETY','Чужі номери<br><em>у кадрі.</em>','Caught<br><em>on camera.</em>','Двоє водіїв нічого не публікували. Їхні авто випадково потрапили у 18-секундне відео після удару. Що це може розкрити про власників?','Neither driver posted a thing. Their cars appeared in an 18-second video after a strike. What could that reveal about the owners?'],
 [8,'balcony','strike-video-attribution','case-balcony.png','Відео з балкона','Balcony video','БЕЗПЕКА ЦИВІЛЬНИХ','CIVILIAN SAFETY','20 секунд<br><em>з балкона.</em>','20 seconds<br><em>on a balcony.</em>','Після спалаху камера опускається. У кадрі — двір, автомийка й край балкона. Чому навіть коротке відео може видати місце зйомки?','After a flash, the camera tilts down. A courtyard, a car wash, the edge of a balcony. How much can a short video reveal about where it was filmed?'],
 [9,'jar','monobank-jar-volunteer-attribution','case-jar.png','Банка monobank','Donation jar','БЕЗПЕКА ВОЛОНТЕРІВ','VOLUNTEER PRIVACY','Банка<br><em>на видноті.</em>','A jar in<br><em>plain sight.</em>','На сторінці збору видно повне ім’я волонтерки. На змодельованому прикладі показую, як захистити приватність родини й зберегти довіру донорів.','A fundraising page displays a volunteer’s full name. This fictional example explores how to protect family privacy while keeping donors’ trust.'],
 [10,'waze','waze-username-attribution','case-waze.png','Нік у Waze','Waze username','ЦИФРОВА ПРИВАТНІСТЬ','DIGITAL PRIVACY','Один нік<br><em>у Waze.</em>','One username<br><em>on Waze.</em>','Я натиснув на позначку ДТП й побачив нік автора повідомлення. Що можна дізнатися про людину, яка просто хотіла попередити інших водіїв?','I tapped a crash report and saw the name of the person who posted it. What could a username reveal about someone who just wanted to warn other drivers?'],
 [11, "steam", "steam-id-to-identity", "case-steam.webp", "Steam ID", "Steam ID", "ВСТАНОВЛЕННЯ ОСОБИ", "IDENTITY", "За межами<br><em>гри.</em>", "Beyond<br><em>the game.</em>", "Я мав лише Steam ID. Старі ігрові ніки привели мене до профілів в інших мережах. Як я перевірив, що за ними стоїть одна людина?", "I started with a Steam ID. Old gaming aliases led me to profiles on other platforms. How did I check they belonged to the same person?"],
 [12, "impostor", "telegram-military-impostor-donation-scam", "case-impostor.webp", "Фальшивий збір", "Fake fundraiser", "ШАХРАЙСТВО", "FRAUD", "Чужа<br><em>форма.</em>", "Borrowed<br><em>uniform.</em>", "Учителька переказала 2 500 доларів на дрони. «Командир» зник із Telegram. Військовий на фото теж став жертвою шахраїв.", "A teacher sent $2,500 for drones. The ‘commander’ vanished from Telegram. The soldier in the photos was a victim too."],
 [13, "family", "family-chain", "case-family.webp", "Сімейне фото", "Family photo", "ПЕРЕВІРКА КАНДИДАТА", "CANDIDATE SCREENING", "Сімейне<br><em>фото.</em>", "A family<br><em>photo.</em>", "У профілі кандидата я не помітив нічого підозрілого. А тоді сестра його дружини опублікувала фото зі спільної подорожі. Так я вийшов на другий акаунт у Telegram.", "Nothing in the candidate’s profile raised concerns. Then his sister-in-law posted a holiday photo that led me to a second Telegram account."],
 [14, "shadow", "anonymous-x-attribution", "case-shadow.webp", "Анонім у X", "Anonymous on X", "ОНЛАЙН-ЦЬКУВАННЯ", "ONLINE HARASSMENT", "Тінь<br><em>у профілі.</em>", "Behind<br><em>the avatar.</em>", "Три місяці анонім у X цькував мого клієнта. На аватарці видно лише пів обличчя. А от в архіві зберігся старий нік.", "For three months, an anonymous account on X harassed my client. The avatar showed half a face. An archived page revealed an old username."],
 [15, "passport", "passport-fraud-multi-source", "case-passport.webp", "Паспорт", "Passport", "ПЕРЕВІРКА КОНТРАГЕНТА", "DUE DILIGENCE", "Фото<br><em>в паспорті.</em>", "A passport<br><em>photo.</em>", "Перед великою закупівлею компанія засумнівалася в справжності паспорта. Я почав із фотографії. Чи збігалися дані в документі з тим, що я знайшов?", "Before a major purchase, a company questioned a supplier’s passport. I started with the photograph. Would the details in the document match what I found?"],
 [16, "seven", "instagram-teen-fake-attribution", "case-seven.webp", "Сім профілів", "Seven profiles", "БЕЗПЕКА ДІТЕЙ", "CHILD SAFETY", "Один хлопець.<br><em>Сім профілів.</em>", "One boy.<br><em>Seven profiles.</em>", "Батько попросив з’ясувати, з ким його 14-річна донька спілкується в Instagram. Я знайшов сім акаунтів, які діяли синхронно.", "A father asked me who his 14-year-old daughter was talking to on Instagram. I found seven accounts acting in sync."],
 [17, "private", "private-accounts-access-layer", "case-private.webp", "Закритий профіль", "Private profile", "ЦИФРОВА ПРИВАТНІСТЬ", "DIGITAL PRIVACY", "Профіль<br><em>закрито.</em>", "A private<br><em>profile.</em>", "Instagram закритий. Пошук за електронною адресою нічого не дав. Першу зачіпку я знайшов у публічній суперечці матері в Threads.", "His Instagram was private. His email address led nowhere. My first lead came from a public argument his mother had joined on Threads."],
 [18, "twins", "twin-candidate-screening", "case-twins.webp", "Близнюки", "Twins", "ПЕРЕВІРКА КАНДИДАТА", "CANDIDATE SCREENING", "Хто був<br><em>на співбесіді?</em>", "Who did we<br><em>interview?</em>", "Компанія вже готувала пропозицію про роботу. Тоді я знайшов архівний запис, який змусив перевірити, чи не проходив співбесіди брат-близнюк кандидата.", "The company was ready to make an offer. Then an archived post made me question whether the candidate’s twin brother had stood in for him."]
]
const durations=[10,stories.length*caseSeconds,books.length*4,152,27,16,72,36,24,40]
const timeline=stories.map(x=>x[0])
const storyFor=k=>stories.find(x=>x[0]===k)||stories[0]
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
let rotate=false,seconds=0
function moveStory(dir,manual=true){
 const focused=document.activeElement?.id
 const next=timeline[(timeline.indexOf(sub)+dir+timeline.length)%timeline.length]
 go(1,false,next)
 if(manual){rotate=false;syncPause();if(focused)document.getElementById(focused)?.focus({preventScroll:true})}
}
function syncPause(){
 const b=$('#casePause')
 b.textContent=rotate||running?'Ⅱ':'▶'
 b.setAttribute('aria-label',rotate||running?t('Призупинити зміну справ','Pause cases'):t('Відновити зміну справ','Play cases'))
}
function storyControls(){
 $('.actions').insertAdjacentHTML('afterbegin','<div class="caseNav"><button id="prevCase" aria-label="'+t('Попередня справа','Previous case')+'">←</button><button id="casePause"></button><button id="nextCase" aria-label="'+t('Наступна справа','Next case')+'">→</button></div>')
 $('#prevCase').onclick=()=>moveStory(-1)
 $('#nextCase').onclick=()=>moveStory(1)
 $('#casePause').onclick=()=>{rotate=!(rotate||running);running=false;seconds=0;syncPause()}
 syncPause()
 const preload=new Image()
 preload.src=stories[(timeline.indexOf(sub)+1)%stories.length][3]
}
function compose(){
 const old=page===1&&stage.querySelector('.extra:not(.leaving)')
 stage.scrollTop=0
 stage.className='s'+page
 if(page===0){
 stage.innerHTML=scene(t('ЄГОР СЕЛІН','YEHOR SELIN')+'　 /　 OSINT · SOCMINT',t('Кожна тінь<br><em>має ім’я.</em>','Every shadow<br><em>has a name.</em>'),t('Я проводжу міжнародні OSINT-розслідування. Встановлюю особи, викриваю шахрайські схеми та відновлюю приховані зв’язки між людьми, акаунтами й організаціями.','I conduct international OSINT investigations. I identify people, uncover fraud schemes and trace hidden connections between people, accounts and organisations.'),btn(t('До справи ↓','Explore cases ↓'),'skip'),'<canvas></canvas>')
 draw($('canvas'),!portraitSeen)
 portraitSeen=true
 try{sessionStorage.setItem('trace.portraitSeen','1')}catch{}
 $('#skip').onclick=()=>go(1)
 }
 if(page===1){
 const x=storyFor(sub)
 stage.innerHTML=scene(t('РЕКОНСТРУКЦІЯ','RECONSTRUCTION')+'　 /　 '+t(x[6],x[7]),t(x[8],x[9]),t(x[10],x[11]),link('cases.html?slug='+x[2],t('Читати справу','Read case'))+link('cases.html',t('Читати всі справи','Read all cases')),'<div class="art extra story-'+x[1]+'" style="background-image:url('+x[3]+')"></div>')
 storyControls()
 if(old&&!reduced.matches){
  old.classList.add('leaving');stage.querySelector(".extra").after(old)
  old.animate([{opacity:1},{opacity:0}],{duration:850,easing:'ease-out'}).finished.then(()=>old.remove())
 }
 }
 if(page===6){
 const files=["fbparser-overview.png fbparser-new-analysis.png fbparser-relationship-finder.png","tgparser-dashboard.png tgparser-graph-chats.png tgparser-graph-full.png","kiriko-chat.jpg kiriko-report.jpg kiriko-export.png","uawar-map_empty.jpg uawar-trajectories.jpg uawar-report.png","kagamiid-splash.png kagamiid-search.png kagamiid-dorks.png","thundertrace-screen1.png thundertrace-screen2.png thundertrace-screen3.png"][sub].split(' ')
 stage.innerHTML=scene(t('МОЇ РОЗРОБКИ','MY PROJECTS'),lab[sub],demo[sub],tabs(lab)+link('project.html?slug='+lab[sub].toLowerCase(),t('Про розробку','View project')),'<div class="gallery"><button id="zoom"><img alt="'+lab[sub]+'"></button><div>'+btn('←','prevShot')+'<span></span>'+btn('→','nextShot')+'</div></div><dialog><button id="dismiss">×</button><img alt="'+lab[sub]+'"></dialog>')
 let idx=0
 function shot(i){idx=(i+files.length)%files.length;$('#zoom img').src='img/uploads/projects/'+files[idx];$('.gallery span').textContent='0'+(idx+1)+' / 0'+files.length}
 shot(0)
 $('#prevShot').onclick=()=>{running=false;shot(idx-1)}
 $('#nextShot').onclick=()=>{running=false;shot(idx+1)}
 $('#zoom').onclick=()=>{running=false;$('dialog img').src=$('#zoom img').src;$('dialog').showModal()}
 $('#dismiss').onclick=()=>$('dialog').close()
 }
 if(page===2){
 const book=books[sub],number=i=>String(i+1).padStart(2,'0')
 stage.dataset.book=book.theme
 const volume=sub<4?'　 /　 '+t('ТОМ ','VOL. ')+['I','II','III','IV'][sub]:''
 const controls='<small class="choose">'+t('Обрати книгу','Choose a book')+'</small>'+tabs(books.map((_,i)=>number(i)))
 const links=link('books.html#book-'+book.slug,t('Переглянути книгу','View book'))+link('books.html',t('Уся бібліотека','Full library'))
 stage.innerHTML=scene(t('КНИГИ','BOOKS')+'　 /　 '+number(sub)+' — '+books.length+volume,book.title,book.desc,controls+links,'<div class="shelf"><div class="book"><img alt="" src="'+book.cover+'"></div></div>')
 $('.shelf').onpointermove=e=>$('.book').style.transform='rotateY('+((e.clientX/innerWidth-.78)*95-15)+'deg) rotateX('+((.5-e.clientY/innerHeight)*28)+'deg)'
 }
 if(page===4){
 stage.innerHTML=scene('OSINT　 /　 '+(sub===1?'UDEMY':t('ДДУВС · 31.10.2026','DDUVS · 31 Oct 2026')),t('Що ми<br><em>знаємо?</em>','What do<br><em>we know?</em>'),t('На заняттях я прошу пояснити, чому обрано джерело, що підтверджує версію і де закінчуються докази.','In my sessions we ask why a source was chosen, what supports a theory and where the evidence ends.'),tabs(t(['Заняття','Відео','Практика'],['Class','Video','Practice']))+link('guide.html',t('OSINT з нуля · 15 хв','OSINT basics · 15 min'))+link('mentoring.html',t('Менторство','Mentoring')),sub===1?'<video class="demo" controls autoplay muted playsinline src="lesson.mp4"></video>':'<div class="art classpic" style="background-image:url('+photo(sub===2?3:2)+')"></div>')
 if(sub===2){$('article p').textContent=t('Два профілі мають однаковий нік. Чи доводить це, що власник один?','Two profiles share a username. Does this prove common ownership?');$('.actions').insertAdjacentHTML('afterbegin',btn(t('Так','Yes'),'yes')+btn(t('Ні','No'),'no'));for(let id of ['yes','no'])$('#'+id).onclick=()=>{$('article p').textContent=(id==='no'?t('Саме так. ','Correct. '):t('Ще ні. ','Not yet. '))+t('Збіг ніків — лише підказка. Потрібне незалежне підтвердження.','A shared username is only a clue. Look for independent confirmation.');running=false;$('#yes').remove();$('#no').remove();$('.actions').insertAdjacentHTML('afterbegin',link('simulator.html',t('До симуляторів','Try the simulators')))}}
 }

 if(page===3)stage.innerHTML=scene(t('МЕМУАРИ　 /　 ДНІПРО','MEMOIR　 /　 DNIPRO'),t('Все добре','Everything<br>Is Fine'),t('Моя найособистіша книга. Про страх за родину, про тих, кого вже немає, і про роботу, яку треба продовжувати.','My most personal book. About fear for my family, those who are gone, and the work that must continue.'),'<a class="link" target="_blank" href="content/books/pdfs/Everything_Is_Fine_'+(en?'EN':'UK')+'.pdf">'+t('Читати книгу','Read the book')+' ↗</a>'+btn(t('Зупинити автопоказ','Stop autoplay'),'hold'),memoirPlayer(en))
 if(page===3&&running){const v=$('.trailer');v.muted=!ac;v.play().catch(()=>{if(v.isConnected)running=false})}
 if(page>=8)showArchive()
 if(page===7)stage.innerHTML=scene(t('ЄГОР СЕЛІН　 /　 ДНІПРО','YEHOR SELIN　 /　 DNIPRO'),titles[7],t('Мій професійний шлях розпочався в кримінальній розвідці Національної поліції України, де я працював над міжнародними розслідуваннями та протидією транснаціональній організованій злочинності.<br><br>Сьогодні я — OSINT-аналітик і тимлід із SOCMINT-розслідувань в оборонному секторі. Поєдную OSINT, SOCMINT, GEOINT та IMINT для встановлення особи, деанонімізації, розслідування шахрайства, перевірки кандидатів, компаній і виявлення внутрішніх загроз.<br><br>Розробляю власні аналітичні інструменти та інтерактивні симулятори. Автор чотиритомної серії The Shadow Files, мемуарів «Все добре» та інших книг. Викладаю, проводжу вебінари та займаюся менторством.<span class="principle">Кожна версія потребує перевірки. Кожен висновок — доказів.</span>','I began my career in criminal intelligence with Ukraine’s National Police, working on international investigations and combating transnational organised crime.<br><br>Today I’m an OSINT analyst and SOCMINT investigations team lead in the defence sector. I combine OSINT, SOCMINT, GEOINT and IMINT to verify identities, identify people behind aliases, investigate fraud, vet candidates and companies, and assess insider threats.<br><br>I develop analytical tools and interactive simulators. I wrote the four-volume series The Shadow Files, the memoir Everything Is Fine and other books. I teach, run webinars and mentor investigators.<span class="principle">Every hypothesis needs testing. Every conclusion needs evidence.</span>'),link('about.html',t('Мій шлях','My story'))+link('contact.html',t('Зв’язатися','Contact')),'<div class="art portrait"></div>')
 if(page===5){
 stage.innerHTML=scene('CASE ZERO　 /　 STOLEN FACE',t('Викрадене<br><em>обличчя.</em>','Stolen<br><em>Face.</em>'),t('Хтось використовує чужі фотографії в Instagram. У моїй грі ви самі вивчаєте докази й вирішуєте, кому вірити.','Someone is using another person’s photos on Instagram. In my game you examine the evidence and decide whom to trust.'),link('play.html',t('Case Zero · для ПК','Case Zero · desktop'))+link('simulator.html',t('Симулятори','Simulators'))+btn(t('Оглянути кадр','Inspect frame'),'inspect'),'<video class="gamefilm" src="zero.mp4" autoplay loop muted playsinline></video>')
 $('#inspect').onclick=()=>{running=false;stage.classList.toggle('inspect');const v=$('video');v.paused?v.play().catch(()=>{if(v.isConnected&&v.paused)stage.classList.add('inspect')}):v.pause();$('#inspect').textContent=v.paused?t('Продовжити','Resume'):t('Оглянути кадр','Inspect frame')}
 }
 if($('#hold'))$('#hold').onclick=()=>{running=false;$('#hold').hidden=true}
 all('[data-i]').forEach(b=>b.onclick=()=>go(page,false,+b.dataset.i,page===1&&+b.dataset.i>=5))
 const vid=$('video')
 if(vid){vid.muted=page!==3||running&&!ac;vid.onplay=()=>{if(page===3&&!running)elapsed=vid.currentTime};vid.onpointerdown=()=>running=false;if(page===3){vid.ontimeupdate=()=>elapsed=vid.currentTime;vid.onended=()=>{if(running)go(4,true)}}}
}
function chapterHash(){
 if(page===2&&sub)return '#3/'+books[sub].slug
 return page===1&&sub!==6?'#2/'+storyFor(sub)[1]:'#'+(page+1)
}
function go(i,auto=false,k=i===1?6:0,push=false){
 $('dialog[open]')?.close()
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)document.body.classList.remove('still')
 seconds=0;rotate=i===1&&!auto&&!reduced.matches
 archiveStart=0;page=(i+titles.length)%titles.length;sub=k;elapsed=page===1?caseSeconds*Math.max(0,timeline.indexOf(k)):k*({2:4,4:9,6:12}[page]||0);running=auto;panel.hidden=true
 if(push)history.pushState(null,'',chapterHash());else history.replaceState(null,'',chapterHash())
 compose();all('nav button').forEach((b,j)=>b.classList.toggle('active',page===j))
 if(ac&&page!==3){const buf=ac.createBuffer(1,ac.sampleRate*.48,ac.sampleRate),a=buf.getChannelData(0);for(let j=0;j<a.length;j++)a[j]=(Math.random()-.5)*Math.sin(j/a.length*Math.PI)*.11
 const source=ac.createBufferSource(),f=ac.createBiquadFilter();f.frequency.value=1200;f.frequency.exponentialRampToValueAtTime(90,ac.currentTime+.47);source.buffer=buf;source.connect(f).connect(ac.destination);source.start()}
}
nav.innerHTML=titles.map((n,i)=>'<button><b>'+String(i+1).padStart(2,'0')+'</b> '+n+'</button>').join('')
all('nav button').forEach((b,i)=>b.onclick=()=>go(i))
panel.innerHTML=nav.innerHTML+link('cases.html',t('Всі справи','All cases'))+link('projects.html',t('Усі розробки','All projects'))+link('contact.html',t('Контакти','Contact'))
all('aside button').forEach((b,i)=>b.onclick=()=>go(i))
for(const [name,ua,eng] of [['books','Бібліотека','Library'],['play','Case Zero','Case Zero'],['simulator','Симулятори','Simulators'],['mentoring','Менторство','Mentoring'],['speaking','Виступи','Talks'],['education','Курси','Courses'],['guide','OSINT-гайд','OSINT guide'],['tools','Інструменти','Tools'],['about','Про мене','About'],['blog','Новини','News'],['certificates','Сертифікати','Certificates'],['awards','Відзнаки','Awards'],['recommendations','Рекомендації','Recommendations'],['support','На каву','Support']])panel.insertAdjacentHTML('beforeend',link(name+'.html',t(ua,eng)))
const chapters=all('aside button'),links=all('aside a')
panel.replaceChildren()
function group(name,items){const box=document.createElement('section');box.innerHTML='<small>'+name+'</small>';box.append(...items);panel.append(box)}
group(t('Розділи сайту','Site sections'),chapters)
group(t('Дослідження','Research'),[0,1,3,4,5,10].map(i=>links[i]))
group(t('Навчання','Education'),[6,7,8,9].map(i=>links[i]))
links[13].textContent=t('Усі сертифікати','All certificates')+' ↗'
links[15].textContent=t('Усі рекомендації','All recommendations')+' ↗'
group(t('Автор','Author'),[11,12,13,14,15,2,16].map(i=>links[i]))
$('#menu').onclick=()=>{running=false;panel.hidden=!panel.hidden;chapters.forEach((b,i)=>b.classList.toggle('active',i===page));if(!panel.hidden)$('video')?.pause()}
new MutationObserver(()=>{$('#menu').textContent=panel.hidden?'☰':'×';stage.inert=!panel.hidden;$('footer').inert=!panel.hidden}).observe(panel,{attributes:true,attributeFilter:['hidden']})
$('#language').textContent=en?'UA':'EN';$('#language').onclick=()=>{const u=new URL(location.href);u.searchParams.set('lang',t('en','uk'));u.hash=chapterHash();location.assign(u.href)}
$('#audio').onclick=()=>{if(ac){ac.close();ac=null}else ac=new AudioContext();if(page===3&&$('video'))$('video').muted=!ac;$('#audio').textContent=ac?'◖ ON':'◖ OFF'}
$('#back').onclick=()=>go(page-1);$('#forward').onclick=()=>go(page+1)
$('#play').onclick=()=>{if(page===1)rotate=false;if(page===titles.length-1&&elapsed>=durations[page])return go(0,true);running=!running;if(page===1)syncPause();document.body.classList.toggle('still',!running);const v=$('video');if(v){if(running){if(page===3)v.muted=!ac;v.play().catch(()=>{if(v.isConnected)running=false})}else v.pause()}}
$('.brand').onclick=e=>{e.preventDefault();go(0)}
addEventListener('keydown',e=>{if($('dialog[open]')||e.target.tagName==='VIDEO')return;if(e.key==='Escape')panel.hidden=true;if(!panel.hidden)return;if(page===1&&['ArrowRight','ArrowLeft'].includes(e.key))return moveStory(e.key==='ArrowRight'?1:-1);if(e.key==='ArrowRight')go(page+1);if(e.key==='ArrowLeft')go(page-1)})
let wheelSum=0,lastWheel=0
addEventListener('wheel',e=>{
 if(e.target.closest('video')||e.ctrlKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY)||$('dialog[open]')||!panel.hidden)return
 const dir=Math.sign(e.deltaY),now=performance.now()
 const scrollable=['auto','scroll'].includes(getComputedStyle(stage).overflowY)
 const remaining=dir>0?stage.scrollHeight-stage.clientHeight-stage.scrollTop:stage.scrollTop
 if(scrollable&&remaining>1&&stage.contains(e.target)){wheelSum=0;return}
 e.preventDefault()
 if(now<tick)return
 if(now-lastWheel>180||Math.sign(wheelSum)!==dir)wheelSum=0
 lastWheel=now
 wheelSum+=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?stage.clientHeight:1)
 if(Math.abs(wheelSum)<18)return
 wheelSum=0
 tick=now+480
 go(page+dir)
},{passive:false})
let touch
stage.ontouchstart=e=>{touch=e.touches.length===1&&!e.target.closest('video,dialog,.wheel,input')?e.touches[0]:null}
stage.ontouchend=e=>{if(!touch)return;const d=touch.clientX-e.changedTouches[0].clientX,y=touch.clientY-e.changedTouches[0].clientY;touch=null;if(Math.abs(d)>75&&Math.abs(d)>1.5*Math.abs(y))page===1?moveStory(Math.sign(d)):go(page+Math.sign(d))}
stage.ontouchcancel=()=>touch=null
function time(now){
 const dt=Math.min(.1,(now-stamp)/1000);stamp=now
 if(page===1&&rotate&&!running&&panel.hidden&&!document.hidden&&!stage.querySelector('.link:focus,.link:hover')&&!stage.scrollTop){
  seconds+=dt
  if(seconds>=caseSeconds)moveStory(1,false)
 }
 if(running&&!document.hidden){
 if(page===3)elapsed=$('.trailer').currentTime;else elapsed+=dt
 let k=page===1?timeline[Math.floor(elapsed/caseSeconds)]:page===6?Math.floor(elapsed/12):page===2?Math.floor(elapsed/4):page===4?Math.floor(elapsed/9):page>=8?(archiveStart+Math.floor(elapsed/8))%(page===8?archive.certs.length:archive.reviews.length):0
 if(page!==3&&elapsed>=durations[page]){if(page===titles.length-1)running=false;else go(page+1,true)}
 else if(k!==sub){sub=k;if(page===1||page===2)history.replaceState(null,"",chapterHash());compose()}
 }
 if(page===3)$('#hold').hidden=!running
 $('#play').textContent=running?'Ⅱ':'▶'
 nav.style.setProperty('--progress',100*elapsed/durations[page]+'%')
 requestAnimationFrame(time)
}
if(matchMedia('(prefers-reduced-motion:reduce)').matches)document.body.classList.add('still')
function followAddress(){
 const [num,slug]=location.hash.slice(1).split('/')
 const chapter=Number(num)
 const k=chapter===2?(stories.find(x=>x[1]===slug)?.[0]??6):chapter===3?Math.max(0,books.findIndex(book=>book.slug===slug)):0
 go(Number.isInteger(chapter)&&chapter>=1&&chapter<=titles.length?chapter-1:0,false,k)

}
addEventListener('hashchange',followAddress)
followAddress();requestAnimationFrame(time)

function showArchive(){
 const cert=page===8
 function priority(x){
  if(x.image.endsWith('/imint-lisa-institute.jpg'))return 0
  if(x.title.startsWith('Trace Labs OSINT Foundations'))return 1
  if(x.issuer==='Trace Labs'||x.title.includes('Trace Labs'))return 2
  return ['Prometheus','YouControl Academy'].includes(x.issuer)?4:3
 }
 const items=cert?[...archive.certs].sort((a,b)=>priority(a)-priority(b)):archive.reviews
 const fmt=n=>String(n).padStart(2,'0')
 const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
 const path=s=>safe(s.replace(/^\//,''))
 const label=cert?t('Відкрити сертифікат','View certificate'):t('Читати повністю','Read in full')
 const controls='<div class="turn"><button data-step="-1" aria-label="'+t('Попередній','Previous')+'">←</button><span></span><button data-step="1" aria-label="'+t('Наступний','Next')+'">→</button></div>'
 const choices=items.map((item,i)=>'<button data-pick="'+i+'" aria-label="'+safe(item.title||item.author_name)+'">'+(cert?'':('<img alt="" src="'+path(item.author_avatar)+'">'))+'</button>').join('')
 const heading='<div class="collection"><small>'+t('ЄГОР СЕЛІН','YEHOR SELIN')+'　 /　 '+(cert?'OSINT':'LINKEDIN')+'</small><h1>'+titles[page]+'</h1><div class="pick">'+choices+'</div>'+controls+link(cert?'certificates.html':'recommendations.html',cert?t('Усі сертифікати','All certificates'):t('Усі рекомендації','All recommendations'))+'</div>'
 stage.innerHTML='<section class="archive">'+heading+'<div class="feature" aria-live="polite"></div></section><dialog class="reader"><button class="close-reader" aria-label="'+t('Закрити','Close')+'">×</button><div></div></dialog>'
 if(!cert)$('.archive').insertAdjacentHTML('beforeend','<a class="discuss" href="'+url('contact.html?topic=research')+'#contact-form">'+t('Обговорити завдання','Discuss a project')+' ↗</a>')
 const dialog=$('.reader')
 dialog.querySelector('button').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 function display(i){
  const item=items[i],year=item.date.slice(0,4)
  const title=safe(en&&item.title_en||item.title||item.author_name)
  const text=cert?'':t(item.text_uk,item.text_en)
  const sentences=text.split(/(?<=[.!?])\s+/)
  const excerpt=safe(sentences[[2,1,0,1,0][i]]||sentences[0])
  const picture='<img src="'+path(cert?item.image:item.author_avatar)+'" alt="'+title+'">'
  $('.turn span').textContent=fmt(i+1)+' / '+fmt(items.length)
  all('[data-pick]').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
  $('.feature').innerHTML=cert?
   '<button class="document" aria-label="'+label+'">'+picture+'<span>⤢</span></button><small>'+safe(item.issuer.split(' · ')[0])+'　 /　 '+year+'</small><h2>'+title+'</h2>':
   '<div class="quotation"><div class="quote-mark" aria-hidden="true">“</div><blockquote>'+excerpt+'</blockquote><div class="byline">'+picture+'<div><h2>'+title+'</h2><div>'+safe(item.author_role.split(' · ').slice(0,2).join(' · '))+'</div></div></div><button class="read-more">'+label+'　↗</button></div>'
  $('.feature button').onclick=()=>{
   running=false
   const href=cert?item.verify_url:item.author_linkedin
   dialog.querySelector('div').innerHTML=(cert?picture:'<h2>'+title+'</h2><p>'+safe(text)+'</p>')+(/^https:\/\//.test(href)?'<a class="link" target="_blank" rel="noopener" href="'+safe(href)+'">'+(cert?t('Перевірити сертифікат','Verify certificate'):'LinkedIn')+' ↗</a>':'')
   dialog.showModal();dialog.scrollTop=0
  }
 }
 function select(i){running=false;sub=(i+items.length)%items.length;archiveStart=sub;elapsed=0;display(sub)}
 all('[data-pick]').forEach(b=>b.onclick=()=>select(+b.dataset.pick))
 all('[data-step]').forEach(b=>b.onclick=()=>select(sub+Number(b.dataset.step)))
 display(sub)
}

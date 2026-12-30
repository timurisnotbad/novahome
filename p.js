/* Nova Home — guest selection page (p.html?k=CODE), data from Realtycalendar basket API */
(function(){
var RC='https://realtycalendar.ru/external/v1/baskets/';
var API=(window.NV_BOOK_API||'https://novahome-booking.timurzakirov200528.workers.dev').replace(/\/$/,'');
var IG='https://t.me/novahome_uzb';
var q=new URLSearchParams(location.search);
var code=(q.get('k')||'').replace(/[^A-Za-z0-9]/g,'').slice(0,32);
var nl=(q.get('l')||navigator.language||'ru').slice(0,2).toLowerCase();
var L=nl==='uz'?'uz':(nl==='ru'||nl==='kk'||nl==='ky'||nl==='be'||nl==='uk')?'ru':'en';
document.documentElement.lang=L;
var T={
ru:{eb:'Подборка Nova Home',title:function(n){return 'Подобрали для вас '+n+' '+pl(n,'квартиру','квартиры','квартир')},nights:function(n){return n+' '+pl(n,'ночь','ночи','ночей')},guests:function(n){return n+' '+pl(n,'гость','гостя','гостей')},
 inout:function(a,b){return 'Заезд с '+a+' · выезд до '+b},note:'Листайте фото каждой квартиры. Цены — для ваших дат. Какая понравится, напишите нам — сразу закрепим за вами.',
 floor:'этаж',area:'м²',rooms:function(n){return n+' '+pl(n,'комната','комнаты','комнат')},sleeps:'спальных мест',night:'/ сутки',total:function(n){return 'итого за '+n+' '+pl(n,'ночь','ночи','ночей')},
 want:'Написать менеджеру',book:'Забронировать',upto:function(n){return 'до '+n+' '+pl(n,'гостя','гостей','гостей')},block:'блок',na:'Уже занята',naText:'Уже занята — напишите, подберём другую',write:'Написать нам',
 msg:function(name,a,b){return 'Здравствуйте! Хочу забронировать '+name+' на '+a+' – '+b},copied:'Текст скопирован — вставьте в чат',
 oldH:'Подборка устарела',oldP:'Напишите нам — пришлём свежую подборку на ваши даты.',errH:'Не удалось загрузить подборку',errP:'Проверьте интернет и обновите страницу или напишите нам.',retry:'Обновить',
 mon:['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],
 howEb:'Как проходит заселение',howH:'три шага',s1h:'Выбираете квартиру',s1p:'Напишите нам, какая понравилась, — закрепим её за вами на ваши даты.',s2h:'Получаете инструкцию',s2p:'Накануне присылаем инструкцию, в день заезда менеджер пришлёт номер квартиры и код.',s3h:'Заезжаете сами',s3p:'Заезд с 14:00, выезд до 11:00. Мы на связи 24/7.',fchat:'Понравилась квартира?<small>Напишите — закрепим за вами</small>',photo:'фото'},
en:{eb:'Nova Home selection',title:function(n){return n+(n===1?' apartment':' apartments')+' picked for you'},nights:function(n){return n+(n===1?' night':' nights')},guests:function(n){return n+(n===1?' guest':' guests')},
 inout:function(a,b){return 'Check-in from '+a+' · check-out by '+b},note:'Swipe through the photos of each apartment. Prices are for your dates. Tell us which one you like — we will hold it for you.',
 floor:'floor',area:'m²',rooms:function(n){return n+(n===1?' room':' rooms')},sleeps:'sleeping places',night:'/ night',total:function(n){return 'total for '+n+(n===1?' night':' nights')},
 want:'Message our manager',book:'Book',upto:function(n){return 'up to '+n+(n===1?' guest':' guests')},block:'block',na:'Already booked',naText:'Already booked — message us and we will find another',write:'Message us',
 msg:function(name,a,b){return 'Hello! I would like to book '+name+' for '+a+' – '+b},copied:'Text copied — paste it into the chat',
 oldH:'This selection has expired',oldP:'Message us and we will send a fresh selection for your dates.',errH:'Could not load the selection',errP:'Check your connection and refresh the page, or message us.',retry:'Refresh',
 mon:['January','February','March','April','May','June','July','August','September','October','November','December'],
 howEb:'How check-in works',howH:'three steps',s1h:'Choose an apartment',s1p:'Tell us which one you like and we will hold it for your dates.',s2h:'Get the guide',s2p:'The day before we send the check-in guide; on arrival day the manager sends the apartment number and door code.',s3h:'Check in yourself',s3p:'Check-in from 14:00, check-out by 11:00. We are available 24/7.',fchat:'Like an apartment?<small>Message us — we will hold it</small>',photo:'photo'},
uz:{eb:'Nova Home tanlovi',title:function(n){return 'Siz uchun '+n+' ta apartament tanladik'},nights:function(n){return n+' kecha'},guests:function(n){return n+' mehmon'},
 inout:function(a,b){return 'Kirish '+a+' dan · chiqish '+b+' gacha'},note:'Har bir apartament suratlarini varaqlang. Narxlar sizning sanalaringiz uchun. Qaysi biri yoqsa, yozing — darhol siz uchun band qilamiz.',
 floor:'qavat',area:'m²',rooms:function(n){return n+' xona'},sleeps:'yotoq joyi',night:'/ kecha',total:function(n){return n+' kecha uchun jami'},
 want:'Menejerga yozish',book:'Bron qilish',upto:function(n){return n+' mehmongacha'},block:'blok',na:'Band',naText:'Band — yozing, boshqasini topamiz',write:'Bizga yozing',
 msg:function(name,a,b){return 'Assalomu alaykum! '+name+' ni '+a+' – '+b+' sanalariga bron qilmoqchiman'},copied:'Matn nusxalandi — chatga joylang',
 oldH:'Tanlov eskirgan',oldP:'Bizga yozing — sanalaringizga yangi tanlov yuboramiz.',errH:'Tanlovni yuklab boʻlmadi',errP:'Internetni tekshirib, sahifani yangilang yoki bizga yozing.',retry:'Yangilash',
 mon:['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'],
 howEb:'Joylashish qanday boʻladi',howH:'uch qadam',s1h:'Apartamentni tanlaysiz',s1p:'Qaysi biri yoqqanini yozing — sanalaringizga band qilamiz.',s2h:'Yoʻriqnoma olasiz',s2p:'Bir kun oldin yoʻriqnoma yuboramiz, kirish kuni menejer kvartira raqami va kodini yuboradi.',s3h:'Oʻzingiz kirasiz',s3p:'Kirish 14:00 dan, chiqish 11:00 gacha. Biz 24/7 aloqadamiz.',fchat:'Apartament yoqdimi?<small>Yozing — siz uchun band qilamiz</small>',photo:'surat'}
}[L];
function pl(n,a,b,c){var m=n%10,h=n%100;return (m===1&&h!==11)?a:(m>=2&&m<=4&&(h<10||h>=20))?b:c}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function pd(s){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null}
function fd(d){return L==='en'?T.mon[d.getMonth()]+' '+d.getDate():d.getDate()+(L==='uz'?'-':' ')+T.mon[d.getMonth()]}
function money(n){return '$'+String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,' ')}
function stripHtml(h){var d=document.createElement('div');d.innerHTML=String(h||'').replace(/<br\s*\/?>/gi,' ').replace(/<\/p>/gi,' ');return (d.textContent||'').replace(/\s+/g,' ').trim()}
var $=function(id){return document.getElementById(id)};
document.querySelectorAll('[data-t]').forEach(function(e){var k=e.getAttribute('data-t');if(T[k])e.innerHTML=T[k]});
$('pbEb').textContent=T.eb;
function toast(t){var d=document.createElement('div');d.className='pb-toast';d.textContent=t;document.body.appendChild(d);requestAnimationFrame(function(){d.classList.add('on')});setTimeout(function(){d.classList.remove('on');setTimeout(function(){d.remove()},400)},2400)}
function msgBox(h,p,btn){$('pbTitle').textContent=h;$('pbChips').innerHTML='';$('pbNote').textContent='';$('pbGrid').innerHTML='<div class="pb-msg" style="grid-column:1/-1"><p>'+esc(p)+'</p><a class="btn btn-primary" href="'+IG+'" target="_blank" rel="noopener"><i class="ph-fill ph-telegram-logo"></i>'+T.write+'</a>'+(btn?' <button class="btn btn-ghost" type="button" onclick="location.reload()">'+T.retry+'</button>':'')+'</div>'}
if(!code){msgBox(T.oldH,T.oldP);return}
var site=null,basket=null,failed=false;
function aptCode(addr){var m=/([A-Za-zА-Яа-я])\s*-\s*(\d{1,4})\s*$/.exec(String(addr||''));return m?{label:'NEST '+m[1].toUpperCase().replace('А','A').replace('В','B')+'-'+m[2],id:('000'+m[2]).slice(-3),block:m[1].toUpperCase()}:null}
/* Realty id -> site id, for units whose address has no flat code */
var RC={376289:'459'};
function render(){
 if(!basket||!site)return;
 var A={};site.forEach(function(a){A[a.id]=a});
 var D1=pd(basket.dates&&basket.dates.begin_date),D2=pd(basket.dates&&basket.dates.end_date),g=+basket.guests_count||0;
 var nights=(D1&&D2)?Math.max(0,Math.round((D2-D1)/864e5)):0;
 var list=(basket.apartments||[]).slice();
 if(!list.length){msgBox(T.oldH,T.oldP);return}
 $('pbTitle').textContent=T.title(list.length);
 var r0=list[0].check_in_rules||{},ci=(r0.arrival_time&&r0.arrival_time.from)||'14:00',co=(r0.departure_time&&r0.departure_time.to)||'11:00';
 var rng=(D1&&D2)?(D1.getMonth()===D2.getMonth()&&L!=='en'?D1.getDate()+'–'+fd(D2):fd(D1)+' – '+fd(D2)):'';
 var ch=rng?'<span><i class="ph-bold ph-calendar-check"></i>'+[rng,T.nights(nights),g?T.guests(g):''].filter(Boolean).join(' · ')+'</span>':'';
 $('pbChips').innerHTML=ch;
 var html=list.map(function(x){
  var c=aptCode(x.address),s=A[c?c.id:RC[x.id]]||{},ok=true;
  var name=s.name||(c?c.label:'Nest One');
  var floor=x.floor||s.floor,view=s.view,area=x.area||s.area,rooms=x.rooms,beds=x.sleeps||s.beds;
  var pr=x.prices||{},day=+pr.day_amount||0,tot=+pr.amount||0;
  var ph=(x.photos||[]).map(function(p){return p&&p.url}).filter(Boolean);
  if(!ph.length&&s.img)ph=['assets/'+s.img];
  var eb=['Nest One'+(c?' · '+(L==='en'?'Block ':L==='uz'?'':T.block+' ')+c.block+(L==='uz'?' '+T.block:''):''),floor?(L==='en'?T.floor+' '+floor:floor+' '+T.floor):''].filter(Boolean).join(' · ');
  var gmax=+s.guests||0;
  var meta=[s.type,area?area+' '+T.area:'',gmax?T.upto(gmax):(beds?beds+' '+T.sleeps:'')].filter(Boolean).join(' · ');
  var qs=D1&&D2?'checkin='+basket.dates.begin_date+'&checkout='+basket.dates.end_date+(g?'&guests='+g:''):'';
  if(qs&&day&&tot)qs+='&pb='+encodeURIComponent(code)+'&pp='+Math.round(day)+'&pt='+Math.round(tot);
  var page=s.url||'';var book=page?(qs?page+(page.indexOf('?')>-1?'&':'?')+qs:page):'';
  var gal='<div class="pb-gal"'+(book?' data-go="'+esc(book)+'"':'')+'>'+(ph.length?'<div class="pb-strip">'+ph.map(function(u,i){var k=list.indexOf(x);return '<img '+(i?'data-src':'src')+'="'+esc(u)+'" alt="'+esc(name)+', '+T.photo+' '+(i+1)+'"'+(i?'':(k<2?' fetchpriority="high"':' loading="lazy"'))+' decoding="async" referrerpolicy="no-referrer" onerror="this.style.visibility=\'hidden\'">'}).join('')+'</div>':'<div class="pb-noph"><i class="ph-bold ph-image"></i></div>')+
   (s.tag?'<span class="pb-tag">'+esc(s.tag)+'</span>':'')+
   (ph.length>1?'<span class="pb-cnt">1 / '+ph.length+'</span><button type="button" class="pb-arr l" aria-label="‹"><i class="ph-bold ph-caret-left"></i></button><button type="button" class="pb-arr r" aria-label="›"><i class="ph-bold ph-caret-right"></i></button>':'')+'</div>';
  var msg=T.msg(name+(c&&s.name?' ('+c.label.replace('NEST ','')+')':''),D1?fd(D1):'',D2?fd(D2):'');
  var btns='<a class="btn btn-primary" href="'+IG+'" target="_blank" rel="noopener" data-msg="'+esc(msg)+'"><i class="ph-fill ph-telegram-logo"></i>'+T.want+'</a>'+(book?'<a class="btn btn-ghost" href="'+esc(book+'#pc')+'">'+T.book+'</a>':'');
  var head='<div class="eyebrow">'+esc(eb)+'</div><h3>'+esc(name)+(book?'<i class="ph-bold ph-caret-right"></i>':'')+'</h3><div class="m">'+esc(meta)+'</div>';
  return '<article class="pb-card">'+gal+'<div class="pb-bd">'+(book?'<a class="pb-hd" href="'+esc(book)+'">'+head+'</a>':'<div class="pb-hd">'+head+'</div>')+
   (day?'<div class="pb-pr"><div class="pd"><b>'+money(day)+'</b><span>'+T.night+'</span></div>'+(tot&&nights>1?'<div class="pb-tot">'+T.total(nights)+' <b>'+money(tot)+'</b></div>':'')+'</div>':'')+
   '<div class="pb-btns">'+btns+'</div></div></article>';
 }).join('');
 $('pbGrid').innerHTML=html;
 $('pbGrid').querySelectorAll('.pb-gal').forEach(function(gx){var s=gx.querySelector('.pb-strip'),c=gx.querySelector('.pb-cnt');if(!s||!c)return;var n=s.children.length,w=function(){return s.clientWidth||1};
  var ld=function(i){for(var j=i;j<=i+1&&j<n;j++){var im=s.children[j];if(im&&im.dataset.src){im.src=im.dataset.src;im.removeAttribute('data-src')}}};
  var warm=function(){ld(1);gx.removeEventListener('pointerenter',warm);gx.removeEventListener('touchstart',warm)};gx.addEventListener('pointerenter',warm,{passive:true});gx.addEventListener('touchstart',warm,{passive:true});
  s.addEventListener('scroll',function(){var i=Math.round(s.scrollLeft/w());ld(i);c.textContent=Math.min(n,i+1)+' / '+n},{passive:true});
  gx.querySelector('.l').onclick=function(){s.scrollBy({left:-w(),behavior:'smooth'})};gx.querySelector('.r').onclick=function(){s.scrollBy({left:w(),behavior:'smooth'})}});
 $('pbGrid').querySelectorAll('.pb-gal[data-go]').forEach(function(gx){var sx=0,st=0;gx.addEventListener('pointerdown',function(e){sx=e.clientX;st=(gx.querySelector('.pb-strip')||{}).scrollLeft||0},{passive:true});gx.addEventListener('click',function(e){if(e.target.closest('.pb-arr'))return;var s2=gx.querySelector('.pb-strip');if(Math.abs(e.clientX-sx)>8||(s2&&Math.abs(s2.scrollLeft-st)>8))return;location.href=gx.dataset.go})});
 $('pbGrid').querySelectorAll('[data-msg]').forEach(function(b){b.addEventListener('click',function(){try{navigator.clipboard.writeText(b.dataset.msg).then(function(){toast(T.copied)})}catch(e){}})});
}
var shown='';
function show(d){var j=JSON.stringify(d);if(j===shown)return;shown=j;basket=d;render()}
var C=window.__pbC;if(C&&C.apartments)show(C);
(window.__pbS||fetch('apartments.json').then(function(r){return r.json()})).then(function(d){site=d;render()}).catch(function(){site=[];render()});
var F=window.__pbF;if(!F||window.__pbK!==code){var ctl=window.AbortController?new AbortController():null;setTimeout(function(){ctl&&ctl.abort()},15000);F=fetch(RC+encodeURIComponent(code)+'/info',{signal:ctl&&ctl.signal}).then(function(r){if(r.status===404||r.status===410)return {gone:1};if(!r.ok)throw 0;return r.json()})}
F.then(function(d){
 if(d.gone||d.failure_description||!d.apartments){try{localStorage.removeItem('pb:'+code)}catch(e){}msgBox(T.oldH,T.oldP);return}
 try{localStorage.setItem('pb:'+code,JSON.stringify(d))}catch(e){}show(d)}).catch(function(){if(!shown)msgBox(T.errH,T.errP,1)});
// page note from admin (optional, if the API host is reachable)
if(L==='ru'){fetch(API+'/public/settings',{cache:'no-store'}).then(function(r){return r.json()}).then(function(s){if(s&&s.podborNote&&basket)$('pbNote').textContent=s.podborNote;else if(s&&s.podborNote)$('pbNote').textContent=s.podborNote}).catch(function(){})}
try{var b=JSON.stringify({p:'podborka',m:matchMedia('(max-width:760px)').matches?1:0});if(navigator.sendBeacon)navigator.sendBeacon(API+'/hit',new Blob([b],{type:'application/json'}))}catch(e){}
})();

/* Nova Home — booking success screen, calendar chooser, "Guest key" story (v4) */
(function(){
var T=function(x){return (window.NV_T||function(s){return s})(x)};
var ROOT=window.NV_ROOT||'';
var POSTER=ROOT+'assets/nest-one-poster.webp',POSTER_S=ROOT+'assets/nest-one-poster-s.webp';
var MAP='https://yandex.uz/maps/?pt=69.25195,41.31208&z=17&l=map',GMAP='https://www.google.com/maps/dir/?api=1&destination=41.31208,69.25195';
var ADDR='Nest One, ул. Батыра Закирова 1А/1, Ташкент';
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var EN=document.documentElement.lang==='en',UZ=document.documentElement.lang==='uz';
var MR=['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'],ME=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],WR=['вс','пн','вт','ср','чт','пт','сб'],WE=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
var MU=['yan','fev','mar','apr','may','iyn','iyl','avg','sen','okt','noy','dek'],WU=['yak','du','se','chor','pay','ju','sha'];
function fd(s,wd){var p=s.split('-'),d=new Date(s+'T00:00:00');return (EN?ME[+p[1]-1]+' '+(+p[2]):(+p[2])+' '+(UZ?MU:MR)[+p[1]-1])+(wd?', '+(EN?WE:UZ?WU:WR)[d.getDay()]:'')}
function nw(n){if(UZ)return n+' kecha';if(EN)return n+(n===1?' night':' nights');var m=n%10,h=n%100;return n+' '+(h>=11&&h<=14?'ночей':m===1?'ночь':m>=2&&m<=4?'ночи':'ночей')}
function gw(n){if(UZ)return n+' mehmon';if(EN)return n+(n==1?' guest':' guests');n=+n;return n+' '+(n===1?'гость':n<5?'гостя':'гостей')}
function floorY(f){f=+f||0;if(!f||f>51)return 46;return Math.max(27,Math.min(77,77-(f/51)*51))}/* % of poster height, tower spans ~26%..78% */

/* ---------- styles (loaded once, only when the screen is shown) ---------- */
var CSS='.nok-mode{padding:0!important;gap:0!important;overflow:auto}.nok-mode .bk-x{z-index:5;background:rgba(0,0,0,.35);color:#fff;border-color:rgba(255,255,255,.25);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}'+
'.nok{display:flex;flex-direction:column;text-align:left}.nok-hero{position:relative;height:340px;overflow:hidden;background:#0b0b0c;color:#fff;border-radius:22px 22px 0 0;isolation:isolate}'+
'.nok-hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 38%;transform:scale(1.14);opacity:0;animation:nokZoom 2.6s cubic-bezier(.19,1,.22,1) .05s forwards}'+
'.nok-hero:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.25) 0%,rgba(0,0,0,0) 30%,rgba(0,0,0,.15) 55%,rgba(5,5,6,.92) 100%);z-index:1}'+
'.nok-win{position:absolute;left:50.5%;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;background:#FFD79A;box-shadow:0 0 0 0 rgba(255,200,120,.7),0 0 18px 6px rgba(255,190,100,.75);z-index:2;opacity:0;animation:nokWin 1s ease 1.1s forwards,nokPulse 2.4s ease-in-out 2.1s infinite}'+
'.nok-tag{position:absolute;left:calc(50.5% + 14px);z-index:2;transform:translateY(-50%);font:600 11px/1 var(--font);letter-spacing:.12em;text-transform:uppercase;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.28);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);padding:6px 9px;border-radius:99px;opacity:0;animation:nokUp .7s cubic-bezier(.19,1,.22,1) 1.5s forwards;white-space:nowrap}'+
'.nok-cap{position:absolute;left:22px;right:22px;bottom:20px;z-index:3}.nok-chk{width:44px;height:44px;border-radius:50%;background:#fff;display:grid;place-items:center;margin-bottom:12px;transform:scale(0);animation:nokPop .7s cubic-bezier(.34,1.56,.64,1) .45s forwards;box-shadow:0 8px 30px rgba(0,0,0,.35)}'+
'.nok-chk svg{width:22px;height:22px}.nok-chk path{stroke:#111;stroke-width:3;fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:24;stroke-dashoffset:24;animation:nokDraw .45s ease .85s forwards}'+
'.nok-cap small{display:block;font:600 11px/1 var(--font);letter-spacing:.22em;text-transform:uppercase;color:rgba(255,255,255,.72)}.nok-cap h3{color:#fff!important;font:600 27px/1.1 var(--font)!important;letter-spacing:-.03em;margin:8px 0 0!important}'+
'.nok-body{padding:18px 22px 20px;display:flex;flex-direction:column;gap:14px}.nok-body>*{opacity:0;transform:translateY(12px);animation:nokUp .7s cubic-bezier(.19,1,.22,1) forwards}'+
'.nok-body>*:nth-child(1){animation-delay:.55s}.nok-body>*:nth-child(2){animation-delay:.65s}.nok-body>*:nth-child(3){animation-delay:.75s}.nok-body>*:nth-child(4){animation-delay:.85s}.nok-body>*:nth-child(5){animation-delay:.95s}.nok-body>*:nth-child(n+6){animation-delay:1.05s}'+
'.nok-itm{display:flex;gap:14px;align-items:center;padding:12px;border:1px solid #eee;border-radius:16px}.nok-itm i.th{width:64px;height:64px;border-radius:12px;background:#111 center/cover;flex:none}.nok-itm b{display:block;font:700 16px/1.25 var(--font);letter-spacing:-.01em}.nok-itm span{display:block;color:#6b6b6b;font-size:13px;line-height:1.45;margin-top:2px}.nok-itm em{margin-left:auto;font:700 13px/1 var(--font);font-style:normal;background:#111;color:#fff;border-radius:99px;padding:7px 10px;white-space:nowrap}'+
'.nok-os h4{font:700 15px/1 var(--font);margin:2px 0 6px;letter-spacing:-.01em}.nok-os dl{margin:0;font-size:14px}.nok-os dl>div{padding:8px 0;border-bottom:1px dashed #e6e6e6}.nok-os dl>div:last-child{border:0;padding-top:12px}.nok-os dl>div:last-child dt{color:#111;font-weight:700}.nok-os dl>div:last-child dd{font-size:18px}'+
'.nok-pill{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:56px;border-radius:99px;background:#0b0b0c;color:#fff!important;font:700 16px/1 var(--font);box-shadow:0 14px 30px rgba(0,0,0,.18);transition:transform .4s var(--spring)}.nok-pill:hover{transform:translateY(-2px)}.nok-pill i{font-size:20px}'+
'.nok-acts{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.nok-acts button,.nok-acts a{display:flex;flex-direction:column;align-items:center;gap:7px;padding:12px 4px 10px;border:1px solid #ececec;border-radius:16px;background:#fff;font:600 12.5px/1.15 var(--font);color:#111;cursor:pointer;transition:transform .35s var(--spring),background .3s}.nok-acts button:hover,.nok-acts a:hover{transform:translateY(-2px);background:#fafafa;color:#111}.nok-acts i{width:40px;height:40px;border-radius:50%;background:#f3f3f3;display:grid;place-items:center;font-size:19px}'+
'.nok-acts .ig i{background:radial-gradient(circle at 30% 110%,#ffd776 0,#f9a04b 25%,#e9405f 55%,#b23ec4 80%,#6a4ff0 100%);color:#fff}'+
'.nok-note{margin:0;text-align:center;font-size:13px;color:#7a7a7a}.nok-note a{color:#111;font-weight:600;border-bottom:1px solid #ccc}'+
'.nok-page .nok-hero{border-radius:22px}.nok-page .nok-body{padding:18px 0 0}'+
/* calendar sheet */
'.ncal{position:fixed;inset:0;z-index:3000;background:rgba(0,0,0,0);display:flex;align-items:flex-end;justify-content:center;transition:background .3s}.ncal.on{background:rgba(0,0,0,.45)}'+
'.ncal-c{width:min(440px,100%);background:#fff;border-radius:22px 22px 0 0;padding:10px 18px calc(18px + env(safe-area-inset-bottom));transform:translateY(100%);transition:transform .45s cubic-bezier(.19,1,.22,1)}.ncal.on .ncal-c{transform:none}@media(min-width:761px){.ncal{align-items:center}.ncal-c{border-radius:22px}}'+
'.ncal-c:before{content:"";display:block;width:38px;height:4px;border-radius:9px;background:#ddd;margin:0 auto 14px}.ncal-c h4{font:700 18px/1.2 var(--font);margin:0 0 4px}.ncal-c p{margin:0 0 12px;color:#777;font-size:13.5px}'+
'.ncal-o{display:flex;align-items:center;gap:12px;width:100%;padding:12px;border:1px solid #eee;border-radius:14px;background:#fff;margin-top:8px;cursor:pointer;font:600 15px/1.2 var(--font);color:#111;text-align:left}.ncal-o:hover{background:#fafafa;color:#111}.ncal-o i{width:38px;height:38px;border-radius:10px;background:#f2f2f2;display:grid;place-items:center;font-size:19px;flex:none}.ncal-o small{display:block;color:#888;font-weight:500;font-size:12px;margin-top:2px}'+
'.ncal-o.best{border-color:#111;box-shadow:0 0 0 1px #111 inset}.ncal-o.best:after{content:"'+T('Рекомендуем')+'";margin-left:auto;font:700 10px/1 var(--font);letter-spacing:.1em;text-transform:uppercase;background:#111;color:#fff;padding:6px 8px;border-radius:99px}'+
'.ncal-x{width:100%;margin-top:10px;padding:12px;border:0;background:none;font:600 15px var(--font);color:#777;cursor:pointer}'+
'.nok-toast{position:fixed;left:50%;bottom:28px;transform:translate(-50%,20px);background:#111;color:#fff;padding:12px 18px;border-radius:99px;font:600 14px var(--font);z-index:3100;opacity:0;transition:all .4s cubic-bezier(.19,1,.22,1)}.nok-toast.on{opacity:1;transform:translate(-50%,0)}'+
'@keyframes nokZoom{to{transform:scale(1);opacity:1}}@keyframes nokWin{from{opacity:0;transform:scale(.2)}to{opacity:1;transform:scale(1)}}@keyframes nokPulse{0%,100%{box-shadow:0 0 0 0 rgba(255,200,120,.6),0 0 18px 6px rgba(255,190,100,.75)}50%{box-shadow:0 0 0 12px rgba(255,200,120,0),0 0 26px 10px rgba(255,190,100,.95)}}'+
'@keyframes nokPop{to{transform:scale(1)}}@keyframes nokDraw{to{stroke-dashoffset:0}}@keyframes nokUp{to{opacity:1;transform:none}}'+
'@media(prefers-reduced-motion:reduce){.nok-hero img,.nok-win,.nok-tag,.nok-chk,.nok-chk path,.nok-body>*{animation:none!important;opacity:1!important;transform:none!important;stroke-dashoffset:0!important}}'+
'@media(max-width:760px){.nok-hero{height:300px}}';
function css(){if(document.getElementById('nokCss'))return;var s=document.createElement('style');s.id='nokCss';s.textContent=CSS;document.head.appendChild(s)}
function toast(t){var d=document.createElement('div');d.className='nok-toast';d.textContent=t;document.body.appendChild(d);requestAnimationFrame(function(){d.classList.add('on')});setTimeout(function(){d.classList.remove('on');setTimeout(function(){d.remove()},500)},2600)}

/* ---------- calendar ---------- */
function z(s){return s.replace(/-/g,'')}
function icsText(r){var desc=T('Бронь ')+r.id+'\\n'+T('Заезд с 14:00, выезд до 11:00')+'\\n'+(r.total?T('Итого: ')+r.total+'\\n':'')+T('Менеджер: @novahome_uzb · +998 90 011 50 74');
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Nova Home//Booking//RU','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VTIMEZONE','TZID:Asia/Tashkent','BEGIN:STANDARD','DTSTART:19700101T000000','TZOFFSETFROM:+0500','TZOFFSETTO:+0500','TZNAME:+05','END:STANDARD','END:VTIMEZONE',
 'BEGIN:VEVENT','UID:'+r.id+'@novahome.uz','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART;TZID=Asia/Tashkent:'+z(r.from)+'T140000','DTEND;TZID=Asia/Tashkent:'+z(r.to)+'T110000',
 'SUMMARY:Nova Home · '+(r.title||'Nest One').replace(/,/g,'\\,'),'LOCATION:'+ADDR.replace(/,/g,'\\,'),'GEO:41.31208;69.25195','URL:https://novahome.uz/bron.html?id='+r.id+'&t='+(r.tk||''),'DESCRIPTION:'+desc.replace(/,/g,'\\,'),
 'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+T('Завтра заезд в Nova Home'),'TRIGGER:-P1D','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n')}
function dlIcs(r){var b=new Blob([icsText(r)],{type:'text/calendar;charset=utf-8'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='novahome-'+r.id+'.ics';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(u);a.remove()},1500)}
function gUrl(r){var p=new URLSearchParams({action:'TEMPLATE',text:'Nova Home · '+(r.title||'Nest One'),dates:z(r.from)+'T140000/'+z(r.to)+'T110000',ctz:'Asia/Tashkent',location:ADDR,details:T('Бронь ')+r.id+'\n'+T('Заезд с 14:00, выезд до 11:00')+'\nhttps://novahome.uz/bron.html?id='+r.id+'&t='+(r.tk||'')});return 'https://calendar.google.com/calendar/render?'+p.toString()}
function oUrl(r){var p=new URLSearchParams({path:'/calendar/action/compose',rru:'addevent',subject:'Nova Home · '+(r.title||'Nest One'),startdt:r.from+'T14:00:00+05:00',enddt:r.to+'T11:00:00+05:00',location:ADDR,body:T('Бронь ')+r.id+'. '+T('Заезд с 14:00, выезд до 11:00')});return 'https://outlook.live.com/calendar/0/deeplink/compose?'+p.toString()}
function cal(r){css();var ua=navigator.userAgent,best=/iPhone|iPad|Macintosh/.test(ua)&&!/Android/.test(ua)?'apple':/SamsungBrowser|SM-[A-Z]/.test(ua)?'samsung':/Android/.test(ua)?'google':/Windows/.test(ua)?'outlook':'google';
 var o=[['apple','ph-fill ph-apple-logo',T('Календарь iPhone / Mac'),T('Откроется окно «Добавить событие»')],['google','ph-fill ph-google-logo','Google Calendar',T('Android и браузер')],['samsung','ph-fill ph-device-mobile',T('Samsung и другие'),T('Файл .ics — откройте его календарём')],['outlook','ph-fill ph-microsoft-outlook-logo','Outlook',T('Outlook.com и Office 365')]];
 o.sort(function(a,b){return (b[0]===best)-(a[0]===best)});
 var d=document.createElement('div');d.className='ncal';d.innerHTML='<div class="ncal-c" role="dialog" aria-label="'+T('Добавить в календарь')+'"><h4>'+T('Добавить в календарь')+'</h4><p>'+fd(r.from,1)+' 14:00 → '+fd(r.to,1)+' 11:00 · '+T('напомним за день')+'</p>'+o.map(function(x){return '<button type="button" class="ncal-o'+(x[0]===best?' best':'')+'" data-k="'+x[0]+'"><i class="'+x[1]+'"></i><span>'+x[2]+'<small>'+x[3]+'</small></span></button>'}).join('')+'<button type="button" class="ncal-x">'+T('Отмена')+'</button></div>';
 document.body.appendChild(d);requestAnimationFrame(function(){d.classList.add('on')});
 function close(){d.classList.remove('on');setTimeout(function(){d.remove()},400)}
 d.addEventListener('click',function(e){if(e.target===d||e.target.closest('.ncal-x'))return close();var b=e.target.closest('.ncal-o');if(!b)return;var k=b.getAttribute('data-k');
  if(typeof gtag==='function')gtag('event','add_to_calendar',{method:k});
  if(k==='google')window.open(gUrl(r),'_blank','noopener');else if(k==='outlook')window.open(oUrl(r),'_blank','noopener');else{dlIcs(r);toast(k==='apple'?T('Нажмите «Добавить» в открывшемся окне'):T('Откройте файл novahome-')+r.id+'.ics')}
  close()})}

/* ---------- Instagram story "Guest key" ---------- */
function loadImg(src){return new Promise(function(ok,no){var i=new Image();i.crossOrigin='anonymous';i.onload=function(){ok(i)};i.onerror=no;i.src=src})}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function storyBlob(r){var W=1080,H=1920,cv=document.createElement('canvas');cv.width=W;cv.height=H;var c=cv.getContext('2d');
 var fnt=(document.fonts&&document.fonts.load)?Promise.all([document.fonts.load('700 40px Manrope'),document.fonts.load('500 40px Manrope')]).catch(function(){}):Promise.resolve();
 return Promise.all([loadImg(POSTER),fnt]).then(function(a){var im=a[0];c.fillStyle='#050506';c.fillRect(0,0,W,H);
  var s=Math.max(W/im.width,1500/im.height),iw=im.width*s,ih=im.height*s;c.drawImage(im,(W-iw)/2,0,iw,ih);
  var g=c.createLinearGradient(0,900,0,1600);g.addColorStop(0,'rgba(5,5,6,0)');g.addColorStop(1,'rgba(5,5,6,1)');c.fillStyle=g;c.fillRect(0,900,W,1020);
  var g2=c.createLinearGradient(0,0,0,360);g2.addColorStop(0,'rgba(0,0,0,.55)');g2.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g2;c.fillRect(0,0,W,360);
  /* lit window */
  var wy=ih*floorY(r.floor)/100,wx=W/2+5;var rg=c.createRadialGradient(wx,wy,0,wx,wy,70);rg.addColorStop(0,'rgba(255,215,154,1)');rg.addColorStop(.18,'rgba(255,200,120,.85)');rg.addColorStop(1,'rgba(255,190,100,0)');c.fillStyle=rg;c.beginPath();c.arc(wx,wy,70,0,7);c.fill();
  c.fillStyle='#fff';c.textBaseline='alphabetic';c.font='800 44px Manrope, Arial';c.fillText('NOVA HOME',72,140);c.font='500 30px Manrope, Arial';c.globalAlpha=.75;c.fillText('Nest One · Tashkent',72,188);c.globalAlpha=1;
  c.font='600 26px Manrope, Arial';var tg=(EN?'FLOOR ':T('ЭТАЖ '))+(r.floor||'');if(r.floor){var tw=c.measureText(tg).width;rr(c,wx+40,wy-26,tw+36,52,26);c.fillStyle='rgba(255,255,255,.16)';c.fill();c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=2;c.stroke();c.fillStyle='#fff';c.fillText(tg,wx+58,wy+9)}
  /* card */
  var cy=1250;rr(c,60,cy,W-120,560,44);c.fillStyle='rgba(255,255,255,.1)';c.fill();c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=2;c.stroke();
  c.fillStyle='rgba(255,255,255,.7)';c.font='700 26px Manrope, Arial';c.fillText(EN?'GUEST KEY':'КЛЮЧ ГОСТЯ',110,cy+86);
  c.fillStyle='#fff';c.font='700 76px Manrope, Arial';var tt=r.title||'Nest One';while(c.measureText(tt).width>W-220&&tt.length>4)tt=tt.slice(0,-2);c.fillText(tt,106,cy+186);
  c.font='500 40px Manrope, Arial';c.fillStyle='rgba(255,255,255,.85)';c.fillText(fd(r.from)+' → '+fd(r.to)+' · '+nw(+r.nights||1),110,cy+262);
  c.strokeStyle='rgba(255,255,255,.2)';c.setLineDash([10,10]);c.beginPath();c.moveTo(110,cy+320);c.lineTo(W-110,cy+320);c.stroke();c.setLineDash([]);
  c.font='600 34px Manrope, Arial';c.fillStyle='#fff';c.fillText(EN?'Tashkent’s tallest tower':'Самая высокая башня Ташкента',110,cy+390);
  c.font='500 30px Manrope, Arial';c.fillStyle='rgba(255,255,255,.65)';c.fillText(EN?'Self check-in 24/7 · city view':'Заселение 24/7 · вид на Tashkent City',110,cy+440);
  rr(c,110,cy+472,300,56,28);c.fillStyle='#fff';c.fill();c.fillStyle='#111';c.font='700 26px Manrope, Arial';c.fillText('@novahome_uzb',134,cy+509);
  return new Promise(function(ok){cv.toBlob(ok,'image/png')})})}
function story(r,btn){if(btn)btn.disabled=true;if(typeof gtag==='function')gtag('event','share_story');
 storyBlob(r).then(function(b){var f=new File([b],'novahome-'+r.id+'.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f],title:'Nova Home · Nest One'}).catch(function(){});
  var u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=f.name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(u);a.remove()},1500);toast(T('Картинка сохранена — добавьте её в сторис и отметьте @novahome_uzb'))
 }).catch(function(){toast(T('Не получилось создать картинку'))}).then(function(){if(btn)btn.disabled=false})}

/* ---------- screen ---------- */
/* r: {id,tk,title,from,to,nights,guests,total,status,floor,img}; o: {instant,bot,page,extra(html after summary),pageMode} */
function html(r,o){css();o=o||{};var ok=r.status==='confirmed'||o.instant;var fy=floorY(r.floor);
 var bot=o.bot||('https://t.me/novahome_bookings_bot?start='+r.id+'_'+(r.tk||''));
 return '<div class="nok'+(o.pageMode?' nok-page':'')+'"><div class="nok-hero"'+(r.img?' style="background:#0b0b0c url(\''+esc(r.img)+'\') center/cover"':'')+'><img src="'+(matchMedia('(max-width:760px)').matches?POSTER_S:POSTER)+'" alt="" decoding="async" onerror="this.remove()"><span class="nok-win" style="top:'+fy+'%"></span>'+(r.floor?'<span class="nok-tag" style="top:'+fy+'%">'+T('Ваш этаж')+' · '+esc(r.floor)+'</span>':'')+
 '<div class="nok-cap"><div class="nok-chk"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7"/></svg></div><small>'+(ok?T('Бронь подтверждена'):T('Заявка отправлена'))+' · '+esc(r.id)+'</small><h3>'+T('До встречи в Nest One')+'</h3></div></div>'+
 '<div class="nok-body"><div class="nok-itm"><i class="th" style="background-image:url(\''+esc(r.img||POSTER_S)+'\')"></i><div><b>'+esc(r.title||'Nest One')+'</b><span>'+fd(r.from)+' → '+fd(r.to)+' · '+nw(+r.nights||1)+'</span><span>'+gw(r.guests||1)+'</span></div></div>'+
 '<div class="nok-os"><h4>'+T('Детали брони')+'</h4><dl><div><dt>'+T('Заезд')+'</dt><dd>'+fd(r.from,1)+', '+T('с 14:00')+'</dd></div><div><dt>'+T('Выезд')+'</dt><dd>'+fd(r.to,1)+', '+T('до 11:00')+'</dd></div><div><dt>'+T('Адрес')+'</dt><dd>Nest One, '+T('Батыра Закирова 1А/1')+'</dd></div><div><dt>'+T('Итого')+'</dt><dd>'+esc(r.total||'—')+'</dd></div></dl></div>'+
 (o.extra||'')+
 '<a class="nok-pill" href="'+bot+'" target="_blank" rel="noopener"><i class="ph-fill ph-telegram-logo"></i>'+(r.tg?T('Открыть бронь в Telegram'):T('Получить ключ в Telegram'))+'</a>'+
 '<div class="nok-acts"><button type="button" data-a="cal"><i class="ph-bold ph-calendar-plus"></i>'+T('Календарь')+'</button><a href="'+MAP+'" target="_blank" rel="noopener" data-a="map"><i class="ph-bold ph-navigation-arrow"></i>'+T('Маршрут')+'</a><button type="button" class="ig" data-a="story"><i class="ph-bold ph-instagram-logo"></i>'+T('В сторис')+'</button></div>'+
 (o.page?'<p class="nok-note"><a href="'+o.page+'">'+T('Страница брони')+'</a> · '+T('бронь сохранена на этом устройстве')+'</p>':'<p class="nok-note">'+T('Код от двери и Wi-Fi придут в Telegram в день заезда')+'</p>')+
 '</div></div>'}
function bind(root,r){root.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b||!root.contains(b))return;var a=b.getAttribute('data-a');
 if(a==='cal'){e.preventDefault();cal(r)}else if(a==='story'){e.preventDefault();story(r,b)}else if(a==='map'){if(typeof gtag==='function')gtag('event','route_click')}})}
window.NV_OK={html:html,bind:bind,cal:cal,story:story,ics:dlIcs,css:css};
window.NV_ICS=function(r){cal(r)};
})();

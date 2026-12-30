/* v7.3: nightly prices from the RealtyCalendar chessboard through the Nova CRM (CRM → Подключения → «Цены на сайт»).
   Switched off in the CRM (or not reachable) → NV_RC.data stays null and the admin-panel prices work as before. */
(function(){
var SRC=(window.NV_RC_API||'https://app.novahomedashboard.com').replace(/\/$/,'')+'/api/public/prices?days=190';
var R=window.NV_RC={data:null,map:{}};
function code(n){var m=/(\d{1,4})\s*$/.exec(String(n||''));return m?('000'+m[1]).slice(-3):''}
function add(i,n){var d=new Date(i+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function use(d){if(!d||!d.enabled||!d.apartments)return;R.data=d;R.map={};d.apartments.forEach(function(a){var c=code(a.name);if(c&&!R.map[c])R.map[c]=a})}
R.night=function(apt,day){var a=R.data&&R.map[apt];if(!a)return null;var i=Math.round((Date.parse(day+'T00:00:00Z')-Date.parse(R.data.from+'T00:00:00Z'))/864e5),c=a.days[i];return c&&c[0]?c[0]:null};
/* prices of every night [ci, co). A night without a price in the chessboard counts at the «from» price the guest sees on the card */
R.sum=function(apt,ci,co){if(!R.data||!R.map[apt]||!ci||!co)return null;var n=Math.round((Date.parse(co)-Date.parse(ci))/864e5);if(!(n>0)||n>190)return null;var L=[];var base=0;for(var i=0;i<n;i++){var p=R.night(apt,add(ci,i));if(!p)p=base||(base=R.from(apt)||0);if(!p)return null;L.push(p)}return L};
/* «from» price: the lowest free night of the next 30 days (any priced night if all are taken) */
R.from=function(apt){var a=R.data&&R.map[apt];if(!a)return null;var best=null,any=null;for(var i=0;i<30&&i<a.days.length;i++){var c=a.days[i];if(!c[0])continue;if(any===null||c[0]<any)any=c[0];if(c[1]&&(best===null||c[0]<best))best=c[0]}return best||any};
var k=null;try{k=JSON.parse(sessionStorage.getItem('nvRc')||'null')}catch(e){}
if(k&&Date.now()-k.t<300000){use(k.d);R.ready=Promise.resolve(R);return}
var ctl=window.AbortController?new AbortController():null;if(ctl)setTimeout(function(){ctl.abort()},6000);
R.ready=fetch(SRC,ctl?{signal:ctl.signal}:{}).then(function(r){return r.ok?r.json():null}).then(function(d){try{sessionStorage.setItem('nvRc',JSON.stringify({t:Date.now(),d:d}))}catch(e){}use(d);document.dispatchEvent(new Event('nv:rc'));return R}).catch(function(){return R});
})();
/* NV_CLEAN: clean URLs on the live site — novahome.uz/booking instead of /booking.html */
(function(){if(!/(^|\.)novahome\.uz$/.test(location.hostname))return;
function clean(p){return p.replace(/(^|\/)index\.html$/,'$1').replace(/\.html$/,'')}
try{var p=clean(location.pathname);if(p!==location.pathname)history.replaceState(history.state,'',p+location.search+location.hash)}catch(e){}
function links(root){(root||document).querySelectorAll('a[href]').forEach(function(a){var h=a.getAttribute('href');if(!h||/^(#|mailto:|tel:|javascript:)/.test(h)||!/\.html(\?|#|$)/.test(h))return;try{var u=new URL(h,location.href);if(u.host!==location.host||/\/(admin|google[a-z0-9]+)\.html$/.test(u.pathname))return;a.setAttribute('href',clean(u.pathname)+u.search+u.hash)}catch(e){}})}
function run(){links();new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1){if(n.matches&&n.matches('a[href]'))links(n.parentNode);else links(n)}})})}).observe(document.body,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run()})();
/* data-bg-loader: lazy backgrounds, light versions on phones / slow networks */
(function(){
var c=navigator.connection||{},slow=c.saveData||/(^|-)2g|3g/.test(c.effectiveType||''),mob=matchMedia('(max-width:760px)').matches;
var useM=mob||slow;
function load0(el){if(el.hasAttribute('data-cms')){el.removeAttribute('data-bg');el.removeAttribute('data-bg-m');el.classList.add('bg-in');return}var src=(useM&&el.getAttribute('data-bg-m'))||el.getAttribute('data-bg');el.removeAttribute('data-bg');el.removeAttribute('data-bg-m');if(!src)return;if(el.style.backgroundImage&&/\/img\//.test(el.style.backgroundImage)){el.classList.add('bg-in');return}var im=new Image();im.onload=function(){if(el.hasAttribute('data-cms'))return;el.style.backgroundImage='url("'+src+'")';el.classList.add('bg-in')};im.onerror=function(){el.classList.add('bg-in')};im.src=src}
var CMSSEL='.mcard .ph,.tile .ph,.cat-card .im,.card .im,.apt-photo',cmsDone=!window.NV_BOOK_API||!document.querySelector('script[src*="content.js"]'),cmsQ=[];function cmsGo(){if(cmsDone)return;cmsDone=true;cmsQ.forEach(load0);cmsQ=[]}document.addEventListener('nv:cms',cmsGo);
function load(el){if(!cmsDone&&!el.hasAttribute('data-cms')&&el.matches&&el.matches(CMSSEL)){if(!cmsQ.length)setTimeout(cmsGo,700);cmsQ.push(el);return}load0(el)}
var ran=false;function run(){if(ran)return;ran=true;var els=document.querySelectorAll('[data-bg]');if(!('IntersectionObserver' in window)){els.forEach(load);return}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);load(e.target)}})},{rootMargin:(slow?'200px 80px':'500px 240px')});
var vh=innerHeight*1.2,vw=innerWidth+60,now=[];/* read all positions first, then write: no forced reflow */els.forEach(function(el){var r=el.getBoundingClientRect();if(r.top<vh&&r.bottom>-200&&r.left<vw&&r.right>-60)now.push(el);else io.observe(el)});now.forEach(load);
window.NV_BG=function(root){(root||document).querySelectorAll('[data-bg]').forEach(function(el){io.observe(el)})}}
if(document.readyState==='complete')run();else{document.addEventListener('DOMContentLoaded',run);addEventListener('load',run)}
if(slow)document.documentElement.classList.add('nv-slow');
})();
/* Nova Home — site.js */
(function(){
var nav=document.getElementById('nav'),bt=document.getElementById('burger'),mn=document.getElementById('mnav');
if(nav){function onS(){nav.classList.toggle('glass',scrollY>40)}(function(){var q=false;addEventListener('scroll',function(){if(q)return;q=true;requestAnimationFrame(function(){onS();q=false})},{passive:true})})();requestAnimationFrame(onS)}
if(bt&&mn){bt.addEventListener('click',function(){var o=!mn.classList.contains('open');mn.classList.toggle('open',o);document.body.classList.toggle('menu-open',o);bt.setAttribute('aria-expanded',o);bt.firstElementChild.className=o?'ph-bold ph-x':'ph-bold ph-list';if(o){mn.removeAttribute('inert');mn.setAttribute('aria-hidden','false');document.body.style.overflow='hidden'}else{mn.setAttribute('inert','');mn.setAttribute('aria-hidden','true');document.body.style.overflow=''}});
mn.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){bt.click()})});
addEventListener('keydown',function(e){if(e.key==='Escape'&&mn.classList.contains('open'))bt.click()})}
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var els=document.querySelectorAll('.reveal');
if(reduce||!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')})}
else{var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08,rootMargin:'0px 0px 18% 0px'});els.forEach(function(e){io.observe(e)})}
var cnts=document.querySelectorAll('.cnt');
if('IntersectionObserver' in window&&!reduce){var co=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;co.unobserve(e.target);var el=e.target,to=+el.dataset.to,t0=performance.now();(function f(t){var p=Math.min(1,(t-t0)/2000);p=1-Math.pow(1-p,3);el.textContent=Math.round(to*p);if(p<1)requestAnimationFrame(f)})(t0)})},{threshold:.4});cnts.forEach(function(c){co.observe(c)})}else{cnts.forEach(function(c){c.textContent=c.dataset.to})}
var fl=document.querySelectorAll('#facList li'),fi=document.querySelectorAll('#facImg img');function facSel(i){fl.forEach(function(x,k){x.classList.toggle('on',k===i)});fi.forEach(function(x,k){x.classList.toggle('on',k===i)})}fl.forEach(function(li,i){li.addEventListener('mouseenter',function(){facSel(i)});li.addEventListener('click',function(){facSel(i)});li.addEventListener('focus',function(){facSel(i)});li.setAttribute('tabindex','0')});
var ds=document.querySelectorAll('details.svc');
function closeD(d){if(!d.open||d.__t)return;d.classList.add('closing');d.__t=setTimeout(function(){d.open=false;d.classList.remove('closing');d.__t=0},reduce?0:330)}
function openD(d){if(d.__t){clearTimeout(d.__t);d.__t=0;d.classList.remove('closing')}d.open=true}
ds.forEach(function(d){var s=d.querySelector('summary');if(!s)return;s.addEventListener('click',function(e){e.preventDefault();if(d.open&&!d.classList.contains('closing')){closeD(d)}else{ds.forEach(function(x){if(x!==d)closeD(x)});openD(d)}})});
document.addEventListener('click',function(e){var a=e.target.closest('a[href*="#book"],a.btn-primary');if(a&&typeof gtag==='function')gtag('event','book_click',{event_category:'booking',event_label:a.dataset.apt||location.pathname})},true);
/* mobile: tabbar, chips, search pill */
var tb=document.querySelector('.tabbar');if(tb){var pg=location.pathname.split('/').pop()||'index.html';tb.querySelectorAll('a').forEach(function(a){var hr=a.getAttribute('href');a.classList.toggle('on',hr===pg)});var tm=document.getElementById('tabMenu');if(tm&&bt)tm.addEventListener('click',function(){bt.click()})}
var chips=document.querySelectorAll('.chip');chips.forEach(function(c){c.addEventListener('click',function(){chips.forEach(function(x){x.classList.remove('on')});c.classList.add('on');var f=c.dataset.f;document.querySelectorAll('.mrow:not(.small) .mcard').forEach(function(k){var ok=f==='all'||k.dataset.type===f||(f==='g4'&&+k.dataset.guests>=4)||(k.dataset.tags||'').split(' ').indexOf(f)>-1;k.style.display=ok?'':'none'})})});
var ms=document.querySelector('.msearch');if(ms)ms.addEventListener('click',function(){var hs=document.querySelector('.hs');if(hs&&getComputedStyle(hs).display!=='none'){scrollTo({top:hs.getBoundingClientRect().top+scrollY-90,behavior:'smooth'});var f=hs.querySelector('[name=from]');if(f){f.focus();f.showPicker&&f.showPicker()}return}location.href='booking.html#apts'});
/* mobile dock drawer */
var dk=document.getElementById('mdock');if(dk){var dt=document.getElementById('mdockTab'),dx=document.getElementById('mdockX'),dp=document.getElementById('mdockPanel');if(!dt||!dx)return;var sc=document.createElement('div');sc.className='mdock-scrim';dk.parentNode.insertBefore(sc,dk.nextSibling);
function dOpen(){dk.classList.add('open');sc.classList.add('on');document.body.classList.add('dock-open');dt.setAttribute('aria-expanded','true');if(dp)dp.inert=false}function dClose(){dk.classList.remove('open');sc.classList.remove('on');document.body.classList.remove('dock-open');dt.setAttribute('aria-expanded','false');if(dp)dp.inert=true}
dt.addEventListener('click',dOpen);dx.addEventListener('click',dClose);sc.addEventListener('click',dClose);addEventListener('keydown',function(e){if(e.key==='Escape')dClose()});
var ly=scrollY;addEventListener('scroll',function(){if(Math.abs(scrollY-ly)>60&&dk.classList.contains('open'))dClose();ly=scrollY},{passive:true});
dk.querySelectorAll('.mdock-panel a').forEach(function(a){a.addEventListener('click',function(){setTimeout(dClose,200)})});
var hideNear=function(){var t=document.querySelector('.pc, #book');if(!t)return;var r=t.getBoundingClientRect();var over=r.top<innerHeight*.8&&r.bottom>0;dk.style.opacity=over?'0':'1';dk.style.pointerEvents=over?'none':''};addEventListener('scroll',hideNear,{passive:true});hideNear()}
/* mobile: nest more + review dots */
var nm=document.getElementById('nestMore');if(nm)nm.addEventListener('click',function(){var w=nm.closest('.dark-grid>div');var o=w.classList.toggle('more-on');nm.firstChild.nodeValue=o?'Свернуть ':'Подробнее '});
var rg=document.querySelector('.rev-grid'),rd=document.getElementById('revDots');if(rg&&rd){var cards=rg.querySelectorAll('.review');cards.forEach(function(_,i){var s=document.createElement('span');if(!i)s.className='on';rd.appendChild(s)});var upd=function(){var i=Math.round(rg.scrollLeft/(cards[0].offsetWidth+12));rd.querySelectorAll('span').forEach(function(s,k){s.classList.toggle('on',k===i)})};rg.addEventListener('scroll',upd,{passive:true})}
/* inner hero slideshow */
var hsEl=document.querySelector('.hero-show');if(hsEl){var hsImgs=hsEl.querySelectorAll('.media'),hsDots=hsEl.querySelectorAll('.hs-dots button'),hsCap=document.getElementById('hsCap'),hsI=[].findIndex.call(hsImgs,function(x){return x.classList.contains('on')}),hsT;
var hsGo=function(i){hsHyd();hsI=(i+hsImgs.length)%hsImgs.length;hsImgs.forEach(function(x,k){x.classList.toggle('on',k===hsI)});hsDots.forEach(function(x,k){x.classList.toggle('on',k===hsI)});if(hsCap){hsCap.style.opacity='0';setTimeout(function(){hsCap.textContent=hsImgs[hsI].dataset.cap;hsCap.style.opacity='1'},300)}};
var hsHyd=function(){hsImgs.forEach(function(x){var s=x.getAttribute('data-src');if(!s)return;var ss=x.getAttribute('data-srcset');if(ss)x.setAttribute('srcset',ss);x.setAttribute('src',s);x.removeAttribute('data-src');x.removeAttribute('data-srcset')})};if(document.readyState==='complete')setTimeout(hsHyd,1200);else addEventListener('load',function(){setTimeout(hsHyd,1200)});
var hsArm=function(){clearInterval(hsT);if(!reduce)hsT=setInterval(function(){hsGo(hsI+1)},+hsEl.dataset.auto||4200)};
hsDots.forEach(function(b,k){b.addEventListener('click',function(){hsGo(k);hsArm()})});var hp=hsEl.querySelector('.hs-p'),hn=hsEl.querySelector('.hs-n');if(hp)hp.addEventListener('click',function(){hsGo(hsI-1);hsArm()});if(hn)hn.addEventListener('click',function(){hsGo(hsI+1);hsArm()});
hsEl.addEventListener('mouseenter',function(){clearInterval(hsT)});hsEl.addEventListener('mouseleave',hsArm);var tx0=0;hsEl.addEventListener('touchstart',function(e){tx0=e.touches[0].clientX},{passive:true});hsEl.addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-tx0;if(Math.abs(d)>40){hsGo(hsI+(d<0?1:-1));hsArm()}});
document.addEventListener('visibilitychange',function(){document.hidden?clearInterval(hsT):hsArm()});hsArm()}
document.querySelectorAll('a[data-scroll]').forEach(function(a){a.addEventListener('click',function(e){var t=document.getElementById(a.dataset.scroll);if(!t)return;e.preventDefault();scrollTo({top:t.getBoundingClientRect().top+scrollY-84,behavior:'smooth'})})});
var rm=document.getElementById('revMore');if(rm)rm.addEventListener('click',function(){document.querySelector('.rev-grid').classList.add('all')});
/* catalog filters */
(function(){var grid=document.getElementById('catGrid');if(!grid)return;var cnt=document.getElementById('catCount'),empty=document.getElementById('catEmpty'),sort=document.getElementById('catSort'),seq=0;
/* v7.5: everything is read from the cards at the moment of sorting — prices, photos and new apartments arrive after the page has opened */
var T=function(x){return window.NV_T?window.NV_T(x):x};
function cards(){return [].slice.call(grid.querySelectorAll('.cat-card'))}
function meta(c){if(c.__i==null)c.__i=seq++;var m=((c.querySelector('.m')||{}).textContent||'').match(/(\d+)\s*[mм]²/),d=c.dataset;return{el:c,type:d.type,guests:+d.guests||0,complex:d.complex,price:+(grid.classList.contains('searched')&&d.stay||d.price)||0,floor:+d.floor||0,extra:(d.extra||'').split(','),area:m?+m[1]:0,idx:c.__i}}
function word(n){var m=n%10,h=n%100;return T(h>=11&&h<=14?'апартаментов':m===1&&(n===1||(document.documentElement.lang||'ru')==='ru')?'апартамент':m>=2&&m<=4?'апартамента':'апартаментов')}
cards().forEach(function(c){c.classList.add('in');c.style.removeProperty('--d');meta(c)});
var st={type:'all',guests:'all',extra:'all',complex:'all'};
function apply(){var v=sort.value,n=0,arr=cards().map(meta),up=function(k,dir){return function(a,b){if(!a[k]!==!b[k])return a[k]?-1:1;return (a[k]-b[k])*dir||a.idx-b.idx}};
arr.sort(v==='price'?up('price',1):v==='price-d'?up('price',-1):v==='floor-d'?up('floor',-1):v==='area-d'?up('area',-1):function(a,b){return a.idx-b.idx});
var S=grid.classList.contains('searched')&&window.NV_STAY,frag=document.createDocumentFragment();arr.forEach(function(m){var ok=(st.complex==='all'||m.complex===st.complex)&&(st.type==='all'||m.type===st.type)&&(st.guests==='all'||m.guests>=+st.guests)&&(st.extra==='all'||(st.extra==='high'?m.floor>=10:m.extra.indexOf(st.extra)>-1));m.el.classList.toggle('hide',!ok);if(ok&&!(S&&m.el.classList.contains('na')))n++;frag.appendChild(m.el)});grid.insertBefore(frag,grid.firstChild);
var fil=Object.keys(st).some(function(k){return st[k]!=='all'});window.NV_CAT={n:n};
if(S)cnt.innerHTML=(n||fil?'<b>'+n+'</b> '+T('свободно'):T('На эти даты всё занято'))+' · '+S.label+' · <a href="#" class="av-reset">'+T('сбросить')+'</a>';
else cnt.textContent=n+' '+word(n);
empty.hidden=n>0||!fil}
window.NV_CAT_APPLY=apply;
document.querySelectorAll('.cat-group[data-key]').forEach(function(g){var k=g.dataset.key;g.addEventListener('click',function(e){var b=e.target.closest('.fchip');if(!b)return;g.querySelectorAll('.fchip').forEach(function(x){x.classList.remove('on')});b.classList.add('on');st[k]=b.dataset.v;apply()})});
sort.addEventListener('change',apply);['nv:cms','nv:rc','nv:guest'].forEach(function(e){document.addEventListener(e,function(){setTimeout(apply,0)})});
document.getElementById('catReset').addEventListener('click',function(){st={type:'all',guests:'all',extra:'all',complex:'all'};document.querySelectorAll('.cat-group[data-key] .fchip').forEach(function(b){b.classList.toggle('on',b.dataset.v==='all')});sort.value='rec';sort.dispatchEvent(new Event('change',{bubbles:true}))});
var qs=new URLSearchParams(location.search);['type','complex','guests','extra'].forEach(function(k){var q=qs.get(k);if(!q||(k==='guests'&&qs.get('checkin')))return;var b=document.querySelector('.cat-group[data-key="'+k+'"] .fchip[data-v="'+q.replace(/"/g,'')+'"]');if(b)b.click()});apply();
})();
addEventListener('hashchange',function(){if(mn&&mn.classList.contains('open')&&bt)bt.click()});
/* hidden admin entry: 5 fast taps on the footer copyright */
(function(){var el=document.querySelector('footer .copy');if(!el)return;var n=0,t;el.addEventListener('click',function(e){if(e.target.closest('a'))return;n++;clearTimeout(t);t=setTimeout(function(){n=0},1200);if(n>=5){n=0;location.href=(/\/(en|uz)\//.test(location.pathname)?'../':'')+'admin.html'}})})();
/* lang dropdown */
var ld=document.getElementById('langdd');if(ld){var lb=ld.querySelector('.langdd-btn'),lp=ld.querySelector('.langdd-panel');lb.addEventListener('click',function(e){e.stopPropagation();var o=!lp.classList.contains('open');lp.classList.toggle('open',o);lb.setAttribute('aria-expanded',o)});document.addEventListener('click',function(){lp.classList.remove('open');lb.setAttribute('aria-expanded','false')});
lp.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){document.getElementById('langddCur').textContent=b.dataset.short})})}
/* floating chat + mobile cta */
var fc=document.querySelector('.fchat'),mc=document.querySelector('.mcta');
function scrollUI(){var y=scrollY;if(fc)fc.classList.toggle('on',y>420);if(mc){var hide=document.querySelector('.pc, #book');var h2=hide&&hide.getBoundingClientRect();var over=h2&&h2.top<innerHeight&&h2.bottom>0;mc.classList.toggle('on',y>360&&!over)}}
(function(){var q=false;addEventListener('scroll',function(){if(q)return;q=true;requestAnimationFrame(function(){scrollUI();q=false})},{passive:true})})();scrollUI();
/* v7.5 gallery: one component for the static page and for the photos from the admin panel. Phone: native swipe, the next photo peeks in, counter, arrows; full screen: the same swipe */
window.NV_GAL=function(gal,ph,name){if(!gal||!ph.length)return;var T=function(x){return window.NV_T?window.NV_T(x):x},N=ph.length,wrap=gal.parentNode;
wrap.querySelectorAll('.gal-cnt,.gal-nav').forEach(function(x){x.remove()});document.querySelectorAll('.lb').forEach(function(x){x.remove()});
var mob=matchMedia('(max-width:760px)').matches,e=function(x){return String(x==null?'':x).replace(/"/g,'&quot;').replace(/</g,'&lt;')};
gal.className='gal'+(N<5?' few n'+N:'');
gal.innerHTML=(mob?ph:ph.slice(0,5)).map(function(p,i){return '<div class="g in slot-real"><img src="'+e(p.src)+'"'+(p.srcset?' srcset="'+e(p.srcset)+'" sizes="(max-width:760px) 100vw, 60vw"':'')+' alt="'+e(name)+' — '+T('фото')+' '+(i+1)+'" decoding="async" draggable="false" '+(i?'loading="lazy"':'fetchpriority="high"')+'></div>'}).join('');
if(N>1){var all=document.createElement('button');all.type='button';all.className='all';all.innerHTML='<i class="ph-bold ph-images"></i>'+T('Все фото')+' ('+N+')';gal.firstChild.appendChild(all)}
var L=document.createElement('div');L.className='lb';L.setAttribute('role','dialog');L.setAttribute('aria-modal','true');L.setAttribute('aria-label',T('Фото'));
L.innerHTML='<div class="lb-t">'+ph.map(function(p){return '<div class="lb-s"><img alt="'+e(name)+'" draggable="false" data-src="'+e(p.src)+'"></div>'}).join('')+'</div><button type="button" class="lb-x" aria-label="'+T('Закрыть')+'"><i class="ph-bold ph-x"></i></button>'+(N>1?'<button type="button" class="lb-p" aria-label="'+T('Назад')+'"><i class="ph-bold ph-caret-left"></i></button><button type="button" class="lb-n" aria-label="'+T('Вперёд')+'"><i class="ph-bold ph-caret-right"></i></button><div class="lb-c"></div>':'');
document.body.appendChild(L);var tr=L.querySelector('.lb-t'),sl=tr.children,cur=0;
function near(){for(var i=Math.max(0,cur-1);i<=Math.min(N-1,cur+2);i++){var im=sl[i].firstChild;if(im.dataset.src){im.src=im.dataset.src;im.removeAttribute('data-src')}}var c=L.querySelector('.lb-c');if(c){c.textContent=(cur+1)+' / '+N;L.querySelector('.lb-p').disabled=!cur;L.querySelector('.lb-n').disabled=cur===N-1}}
function go(i,s){i=Math.max(0,Math.min(N-1,i));tr.scrollTo({left:i*tr.clientWidth,behavior:s?'smooth':'instant'});if(!s){cur=i;near()}}
tr.addEventListener('scroll',function(){var i=Math.round(tr.scrollLeft/(tr.clientWidth||1));if(i!==cur){cur=i;near()}},{passive:true});
function open(i){L.classList.add('on');document.documentElement.classList.add('lb-open');go(i)}
function close(){L.classList.remove('on');document.documentElement.classList.remove('lb-open');if(mob&&gal.children[cur])gal.scrollTo({left:gal.children[cur].offsetLeft-gal.offsetLeft,behavior:'instant'})}
L.addEventListener('click',function(ev){if(ev.target.closest('.lb-p'))go(cur-1,1);else if(ev.target.closest('.lb-n'))go(cur+1,1);else if(ev.target.tagName!=='IMG')close()});
addEventListener('keydown',function(ev){if(!L.classList.contains('on'))return;if(ev.key==='Escape')close();if(ev.key==='ArrowLeft')go(cur-1,1);if(ev.key==='ArrowRight')go(cur+1,1)});addEventListener('resize',function(){if(L.classList.contains('on'))go(cur)});
[].forEach.call(gal.children,function(g,i){g.addEventListener('click',function(){open(i)})});
if(N>1){var c=document.createElement('div');c.className='gal-cnt';c.innerHTML='<i class="ph-bold ph-images"></i><span>1 / '+N+'</span>';gal.after(c);c.addEventListener('click',function(){open(at())});
 var nav=document.createElement('div');nav.className='gal-nav';nav.innerHTML='<button type="button" class="p" aria-label="'+T('Назад')+'" hidden><i class="ph-bold ph-caret-left"></i></button><button type="button" class="n" aria-label="'+T('Вперёд')+'"><i class="ph-bold ph-caret-right"></i></button>';gal.after(nav);
 var step=function(){return gal.children[1]?gal.children[1].offsetLeft-gal.children[0].offsetLeft:gal.clientWidth},at=function(){return gal.scrollLeft+gal.clientWidth>=gal.scrollWidth-4?gal.children.length-1:Math.round(gal.scrollLeft/step())};
 nav.addEventListener('click',function(ev){var b=ev.target.closest('button');if(b)gal.scrollTo({left:(at()+(b.className==='n'?1:-1))*step(),behavior:'smooth'})});
 var q=0;gal.addEventListener('scroll',function(){if(q)return;q=1;requestAnimationFrame(function(){q=0;var i=at();c.lastChild.textContent=(i+1)+' / '+N;nav.firstChild.hidden=!i;nav.lastChild.hidden=i>=N-1})},{passive:true})}};
/* photos that are in the page itself (shown until the admin panel answers, or if it is not reachable) */
var gal=document.querySelector('.gal');if(gal){var gi=[].slice.call(gal.querySelectorAll('img'));if(gi.length)window.NV_GAL(gal,gi.map(function(x){return{src:x.getAttribute('src'),srcset:x.getAttribute('srcset')||''}}),(document.querySelector('.ap-head h1')||{}).textContent||'Nova Home')}
/* hero intro */
var intro=document.getElementById('intro');if(intro){var on=document.body.classList.contains('intro-on');var mob=matchMedia('(max-width:760px)').matches;
if(!on||reduce){intro.remove();document.body.classList.remove('intro-on')}else{
var done=false,t0=performance.now();
var fin=function(){if(done)return;done=true;var wait=Math.max(0,450-(performance.now()-t0));setTimeout(function(){intro.classList.add('out');document.body.classList.remove('intro-on');document.body.classList.add('intro-go');setTimeout(function(){intro.remove()},800)},wait)};
var hero=document.querySelector('.hero-photo img.media');var ready=[];if(hero&&!hero.complete)ready.push(new Promise(function(r){hero.addEventListener('load',r,{once:true});hero.addEventListener('error',r,{once:true})}));
Promise.all(ready).then(fin);setTimeout(fin,1200)}
/* hero video: desktop only, after load, fades back to photo at end */
var hv=document.getElementById('heroVid'),hi=document.querySelector('.hero-bg img.media');
if(hv&&!reduce&&matchMedia('(min-width:981px)').matches&&!(navigator.connection&&(navigator.connection.saveData||/2g|3g/.test(navigator.connection.effectiveType||'')))){var startV=function(){hv.src=(window.NV_ROOT||'')+(hv.getAttribute('data-src')||'assets/hero-city.mp4?v=2');hv.load();hv.addEventListener('canplay',function(){hv.play().then(function(){hv.classList.add('on')}).catch(function(){})},{once:true});hv.loop=true;};setTimeout(startV,on?2600:400)}
var hp=document.querySelector('.hero-bg');if(hp&&!reduce&&matchMedia('(pointer:fine)').matches){addEventListener('scroll',function(){var y=Math.min(scrollY,600);hp.style.transform='translateY('+(y*.18)+'px) scale('+(1+y/6000)+')'},{passive:true})}}
})();
/* apartment page: calendar + calc + share */
(function(){
(function(){
var pc=document.querySelector('.pc');if(!pc)return;var P=+pc.dataset.price,APT=pc.dataset.apt,ci=document.getElementById('ci'),co=document.getElementById('co'),bk=document.getElementById('bookBtn');
var dr=document.getElementById('dr'),btn=document.getElementById('drBtn'),cg=document.getElementById('cg'),cm=document.getElementById('cm'),cfT=document.getElementById('cfT');
var T=function(x){return window.NV_T?window.NV_T(x):x},M=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'].map(T),MN=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'].map(T);
var iso=function(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
var today=new Date();today.setHours(0,0,0,0);
var s=new Date(today);s.setDate(s.getDate()+1);var e=new Date(s);e.setDate(e.getDate()+2);
var view=new Date(s.getFullYear(),s.getMonth(),1),mode='in',hov=null; // mode: 'in' = editing check-in, 'out' = editing check-out
var ciBox=btn.children[0],coBox=btn.children[2];
function fmt(d){return d?d.getDate()+' '+M[d.getMonth()]:'—'}
function nb(x){return !!(window.NV_BUSY&&window.NV_BUSY[x]&&x>=iso(today))}
function rb(a,b){for(var t=new Date(a);t<b;t.setDate(t.getDate()+1))if(nb(iso(t)))return true;return false}
function word(n){var m=n%10,h=n%100;return T(h>=11&&h<=14?'ночей':m===1&&(n===1||(document.documentElement.lang||'ru')==='ru')?'ночь':m>=2&&m<=4?'ночи':'ночей')}
function labels(){document.getElementById('ciL').textContent=fmt(s);var l=document.getElementById('coL');l.textContent=e?fmt(e):T('Выберите');l.classList.toggle('ph',!e);ciBox.classList.toggle('act',mode==='in');coBox.classList.toggle('act',mode==='out');cfT.textContent=!e?T('Теперь дату выезда'):(mode==='in'&&!dr.classList.contains('open')?Math.round((e-s)/864e5)+' '+word(Math.round((e-s)/864e5)):(mode==='in'?T('Выберите новую дату заезда')+' · '+Math.round((e-s)/864e5)+' '+word(Math.round((e-s)/864e5)):Math.round((e-s)/864e5)+' '+word(Math.round((e-s)/864e5))))}
function render(){cm.textContent=MN[view.getMonth()]+' '+view.getFullYear();document.getElementById('cp').disabled=view<=new Date(today.getFullYear(),today.getMonth(),1);
var first=new Date(view),off=(first.getDay()+6)%7,days=new Date(view.getFullYear(),view.getMonth()+1,0).getDate(),h='';
for(var i=0;i<off;i++)h+='<button type="button" class="out" tabindex="-1" disabled></button>';
var rs=s,re=e||(mode==='out'&&hov&&hov>s?hov:null),lim=null;if(mode==='out'&&s&&window.NV_BUSY){var t=new Date(s);for(var k=0;k<370;k++){if(nb(iso(t))){lim=new Date(t);break}t.setDate(t.getDate()+1)}}
for(var d=1;d<=days;d++){var dt=new Date(view.getFullYear(),view.getMonth(),d),c=[],di=iso(dt),bz=dt>=today&&nb(di);var far=mode==='out'&&s&&lim&&dt>lim;var dis=dt<today||(bz&&!(mode==='out'&&s&&lim&&iso(dt)===iso(lim)));if(mode==='out'&&s&&dt<=s&&!bz)c.push('pre');if(far&&!bz)c.push('far');if(bz)c.push('busy');if(bz&&!dis)c.push('co');
if(rs&&iso(dt)===iso(rs)){c.push('s');if(re&&iso(re)!==iso(rs))c.push('r')}if(re&&iso(dt)===iso(re))c.push('e');if(rs&&re&&dt>rs&&dt<re)c.push('in');if(iso(dt)===iso(today))c.push('today');
h+='<button type="button" data-d="'+iso(dt)+'" class="'+c.join(' ')+'"'+(dis?' disabled':'')+'><span>'+d+'</span></button>'}
cg.innerHTML=h}
cg.addEventListener('click',function(ev){var b=ev.target.closest('button[data-d]');if(!b||b.disabled)return;ev.stopPropagation();var d=new Date(b.dataset.d+'T00:00:00');
var lm=null;if(window.NV_BUSY){var t2=new Date(s);for(var k2=0;k2<370;k2++){if(nb(iso(t2))){lm=t2;break}t2.setDate(t2.getDate()+1)}}
if(mode==='in'){s=d;e=null;mode='out'}else{if(d<=s||(lm&&d>lm)){if(nb(iso(d)))return;s=d;e=null;mode='out'}else{e=d;mode='in';labels();render();calc();setTimeout(close,220);return}}
labels();render();calc()});
var hq=0;cg.addEventListener('mouseover',function(ev){var b=ev.target.closest('button[data-d]');if(!b||mode!=='out'||e||b.classList.contains('far')||b.classList.contains('pre'))return;if(hov&&iso(hov)===b.dataset.d)return;hov=new Date(b.dataset.d+'T00:00:00');if(hq)return;hq=requestAnimationFrame(function(){hq=0;render()})});
cg.addEventListener('mouseleave',function(){if(hov){hov=null;render()}});
document.getElementById('cp').addEventListener('click',function(ev){ev.stopPropagation();view.setMonth(view.getMonth()-1);render()});
document.getElementById('cn').addEventListener('click',function(ev){ev.stopPropagation();view.setMonth(view.getMonth()+1);render()});
document.getElementById('cClr').addEventListener('click',function(ev){ev.stopPropagation();var t=new Date(today);t.setDate(t.getDate()+1);for(var k=0;k<370&&nb(iso(t));k++)t.setDate(t.getDate()+1);s=t;e=new Date(t);e.setDate(e.getDate()+1);if(rb(s,e)){e=null;mode='out'}else mode='in';view=new Date(s.getFullYear(),s.getMonth(),1);labels();render();calc()});
function open(m){mode=m||'in';dr.classList.add('open');try{document.dispatchEvent(new CustomEvent('nv:calopen'))}catch(_){}btn.setAttribute('aria-expanded','true');var ref=(mode==='out'&&e)?e:s;view=new Date(ref.getFullYear(),ref.getMonth(),1);labels();render()}
function close(){if(!dr.classList.contains('open'))return;dr.classList.remove('open');btn.setAttribute('aria-expanded','false');hov=null;if(!e){e=new Date(s);e.setDate(e.getDate()+1)}mode='in';labels();render();calc()}
ciBox.addEventListener('click',function(ev){ev.stopPropagation();dr.classList.contains('open')&&mode==='in'?close():open('in')});
coBox.addEventListener('click',function(ev){ev.stopPropagation();dr.classList.contains('open')&&mode==='out'?close():open('out')});
btn.addEventListener('click',function(ev){if(ev.target===btn||ev.target.classList.contains('ar')){dr.classList.contains('open')?close():open('in')}});
document.getElementById('cal').addEventListener('click',function(ev){ev.stopPropagation()});
document.addEventListener('click',function(ev){if(!dr.contains(ev.target))close()});
addEventListener('keydown',function(ev){if(ev.key==='Escape')close()});
function calc(){if(!s||!e)return;var n=Math.round((e-s)/864e5);ci.value=iso(s);co.value=iso(e);
var PP=window.NV_PRICE||P;var RCL=window.NV_RC&&window.NV_RC.sum(APT,iso(s),iso(e));if(RCL&&RCL.length===n)PP=Math.round(RCL.reduce(function(x,y){return x+y},0)/n);var dp=n>=30?20:n>=7?10:0;var sub=RCL&&RCL.length===n?RCL.reduce(function(x,y){return x+y},0):PP*n,lsd=Math.round(sub*dp/100);var promo=window.NV_PROMO&&window.NV_PROMO.percent&&(!window.NV_PROMO.apts.length||window.NV_PROMO.apts.indexOf(APT)>-1)?Math.round(sub*window.NV_PROMO.percent/100):0;var drl=document.querySelector('#disRow span');if(drl)drl.textContent=[dp?T(n>=30?'Скидка от 30 ночей':'Скидка от 7 ночей')+' −'+dp+'%':'',promo?T('Акция')+' −'+window.NV_PROMO.percent+'%':''].filter(Boolean).join(' · ');var dis=lsd+promo;var gd=window.NV_GUEST&&window.NV_GUEST.token?(window.NV_GUEST.discount||5):0;var gdis=RCL&&RCL.length===n?RCL.reduce(function(x,y){return x+Math.round(y*gd/100)},0):Math.round(PP*gd/100)*n;var grow=document.getElementById('gdRow');if(!grow&&gd){grow=document.createElement('div');grow.className='dis gd';grow.id='gdRow';grow.innerHTML='<span><i class="ph-fill ph-seal-percent"></i>'+T('Ваш профиль')+' −'+gd+'%</span><b id="gdis"></b>';var dr=document.getElementById('disRow');dr.parentNode.insertBefore(grow,dr.nextSibling)}if(grow){grow.hidden=!gd;var ge=document.getElementById('gdis');if(ge)ge.textContent='−$'+gdis}var rowDis=dis;dis+=gdis;var tot=sub-dis;
var OF=window.NV_OFFER,useOf=!!(OF&&OF.from===ci.value&&OF.to===co.value&&OF.total>0),pcEl=document.getElementById('pc');
if(pcEl){var topP=pcEl.querySelector('.top .price');if(topP&&!topP.__orig)topP.__orig=topP.innerHTML;
 if(useOf){pcEl.classList.add('offer');sub=OF.total;rowDis=0;tot=OF.total;if(grow)grow.hidden=true;if(topP){topP.removeAttribute('data-price');topP.innerHTML='$'+OF.day+'<span> / сутки</span><small class="offer-tag"><i class="ph-fill ph-seal-check"></i>Индивидуальная цена</small>'}}
 else if(pcEl.classList.contains('offer')){pcEl.classList.remove('offer');if(topP){topP.innerHTML=topP.__orig;topP.setAttribute('data-price',P);if(window.nvApplyDisc)window.nvApplyDisc()}}
 var r1=pcEl.querySelector('.sum>div:first-child>span');if(r1&&r1.firstChild&&r1.firstChild.nodeType===3)r1.firstChild.nodeValue='$'+(useOf?OF.day:RCL&&RCL.length===n&&Math.min.apply(null,RCL)!==Math.max.apply(null,RCL)?Math.min.apply(null,RCL)+'–'+Math.max.apply(null,RCL):PP)+' × '}
document.getElementById('n').textContent=n;document.getElementById('nw').textContent=word(n);document.getElementById('sub').textContent='$'+sub;
var drw=document.getElementById('disRow');drw.hidden=!rowDis;document.getElementById('dis').textContent='−$'+rowDis;
var el=document.getElementById('tot'),from=+el.textContent.replace(/\D/g,'')||tot,t0=performance.now(),tok=(window.__nvTot=(window.__nvTot||0)+1);if(from===tot){el.textContent='$'+tot}else(function f(ts){if(tok!==window.__nvTot)return;var p=Math.min(1,(ts-t0)/420);p=1-Math.pow(1-p,3);el.textContent='$'+Math.round(from+(tot-from)*p);if(p<1)requestAnimationFrame(f);else el.textContent='$'+tot})(t0);
bk.href='booking.html?checkin='+ci.value+'&checkout='+co.value+'&apt='+APT+'#book'}
labels();calc();document.addEventListener('nv:guest',function(){try{calc()}catch(e){}});
window.NV_CAL={recalc:function(){calc()},refresh:function(){if(s&&(nb(iso(s))||(e&&rb(s,e)))){var t=new Date(today);for(var g=0;g<400&&nb(iso(t));g++)t.setDate(t.getDate()+1);s=t;e=new Date(t);e.setDate(e.getDate()+1);mode='in';view=new Date(s.getFullYear(),s.getMonth(),1)}labels();render();calc()},set:function(a,b,g){var x=new Date(a+'T00:00:00'),y=new Date(b+'T00:00:00');if(isNaN(x)||isNaN(y)||y<=x||x<today)return;s=x;e=y;var gs=document.getElementById('gs');if(g&&gs&&gs.querySelector('option[value="'+g+'"]'))gs.value=g;labels();render();calc()}};
var sh=document.getElementById('share');if(sh)sh.addEventListener('click',function(){var d={title:document.title,url:location.href};if(navigator.share){navigator.share(d).catch(function(){})}else{navigator.clipboard&&navigator.clipboard.writeText(location.href);var t=sh.innerHTML;sh.innerHTML='<i class="ph-bold ph-check"></i>Ссылка скопирована';setTimeout(function(){sh.innerHTML=t},1800)}});
})();
})();
/* registration + guest profile (server-backed, 5% discount) */
(function(){
function nvApplyDisc(){
var g=window.NV_GUEST,on=!!(g&&g.token),dp=on?(g.discount||5):0;
document.documentElement.classList.toggle('nv-guest',on);
var re=new RegExp('^(\\D*)\\$(\\d+)(.*)$');
document.querySelectorAll('[data-price]').forEach(function(n){if(n.classList.contains('cat-card'))return;/* v7.5: catalogue cards are painted by book.js (stay total) */var base=+n.getAttribute('data-price');if(!base)return;var el=n.querySelector('.pr-v')||n.querySelector('b');var host0=el||n,tn=null;for(var ch=host0.firstChild;ch;ch=ch.nextSibling){if(ch.nodeType===3&&/\$\d/.test(ch.nodeValue)){tn=ch;break}}if(!tn)return;if(n.closest&&n.closest('.pc.offer'))return;var out=on?base-Math.round(base*dp/100):base;var m=tn.nodeValue.match(re);if(!m)return;var txt=m[1]+'$'+out+m[3];if(tn.nodeValue!==txt)tn.nodeValue=txt;
  var host=tn.parentNode,was=host.querySelector(':scope > s.was'),tag=n.querySelector('.disc-tag');
  if(on){if(!was){was=document.createElement('s');was.className='was';host.insertBefore(was,tn)}was.textContent='$'+base;
    if(!tag){tag=document.createElement('span');tag.className='disc-tag';tag.innerHTML='<i class="ph-fill ph-seal-percent"></i>−'+dp+'% ваш профиль';n.appendChild(tag)}}
  else{if(was)was.remove();if(tag)tag.remove()}
  n.classList.toggle('disc',on)});
}
window.nvApplyDisc=nvApplyDisc;document.addEventListener('nv:guest',nvApplyDisc);addEventListener('nv:guest',nvApplyDisc);document.addEventListener('DOMContentLoaded',nvApplyDisc);setTimeout(nvApplyDisc,800);setTimeout(nvApplyDisc,2500);
var K='nvGuest',API=(window.NV_BOOK_API||'').replace(/\/$/,'');
function get(){try{return JSON.parse(localStorage.getItem(K)||'null')}catch(e){return null}}
function set(p){try{localStorage.setItem(K,JSON.stringify(p))}catch(e){}window.NV_GUEST=p;dispatchEvent(new Event('nv:guest'));document.dispatchEvent(new CustomEvent('nv:guest',{detail:p}))}
(function(){var m=document.getElementById('mnav');if(!m||m.querySelector('.mn-bron'))return;var hasL=false;try{hasL=JSON.parse(localStorage.getItem('nvBookings')||'[]').length>0}catch(_){}var g=get();if(!(g&&g.token)&&!hasL)return;
 var a=document.createElement('a');a.className='mn-bron';a.href=(window.NV_ROOT||'')+'bron.html';a.textContent=(document.documentElement.lang||'ru').slice(0,2)==='en'?'My bookings':(document.documentElement.lang||'').slice(0,2)==='uz'?'Bronlarim':'Мои брони';
 var ref=[].slice.call(m.querySelectorAll('a')).filter(function(x){return /booking\.html$/.test(x.getAttribute('href')||'')})[0];if(ref&&ref.nextSibling)m.insertBefore(a,ref.nextSibling);else m.insertBefore(a,m.firstChild)})();
var reg=document.getElementById('nvReg'),prof=document.getElementById('nvProfile');if(!reg)return;
var p=get();window.NV_GUEST=p;dispatchEvent(new Event('nv:guest'));
function esc2(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function renderAcc(){var na=document.querySelector('.nav-actions');if(!na)return;if(!document.getElementById('nvAccCrit')){var cs=document.createElement('style');cs.id='nvAccCrit';cs.textContent='.nv-accm{position:absolute;opacity:0;pointer-events:none}.nv-accw.open .nv-accm{opacity:1;pointer-events:auto}';document.head.insertBefore(cs,document.head.firstChild)}var old=document.getElementById('nvAccW');if(old)old.remove();var g=get();
  var w=document.createElement('div');w.id='nvAccW';w.className='nv-accw';
  if(g&&g.token){var nm=(g.name||'').trim(),first=nm.split(' ')[0]||'Профиль',d=g.discount||5;
    w.innerHTML='<button type="button" id="nvAcc" class="nv-acc on" aria-haspopup="true" aria-expanded="false"><span class="av">'+esc2(first.charAt(0).toUpperCase())+'</span><span class="nm">'+esc2(first)+'</span><b>−'+d+'%</b></button>'+
      '<div class="nv-accm" role="menu"><div class="hd"><span class="av lg">'+esc2(first.charAt(0).toUpperCase())+'</span><div><b>'+esc2(nm||first)+'</b>'+(g.email?'<small>'+esc2(g.email)+'</small>':'')+'</div></div>'+
      '<div class="perk"><i class="ph-fill ph-seal-percent"></i><div><b>Скидка −'+d+'% активна</b><small>Применяется ко всем броням автоматически</small></div></div>'+
      '<a role="menuitem" href="bron.html"><i class="ph-bold ph-calendar-check"></i>Мои брони</a><a role="menuitem" href="booking.html"><i class="ph-bold ph-magnifying-glass"></i>Найти апартамент</a><button type="button" role="menuitem" class="out"><i class="ph-bold ph-sign-out"></i>Выйти</button></div>';
    var btn=w.querySelector('#nvAcc'),mn=w.querySelector('.nv-accm');
    btn.onclick=function(e){e.stopPropagation();var o=w.classList.toggle('open');btn.setAttribute('aria-expanded',o)};
    document.addEventListener('click',function(e){if(!w.contains(e.target)){w.classList.remove('open');btn.setAttribute('aria-expanded','false')}});
    addEventListener('keydown',function(e){if(e.key==='Escape')w.classList.remove('open')});
    w.querySelector('.out').onclick=function(){localStorage.removeItem(K);window.NV_GUEST=null;dispatchEvent(new Event('nv:guest'));document.dispatchEvent(new CustomEvent('nv:guest'));renderAcc();if(prof)prof.style.display='none'};
  }else{w.innerHTML='<button type="button" id="nvAcc" class="nv-acc" title="Войти или создать профиль гостя"><i class="ph-bold ph-user-circle"></i><span class="nm">Войти</span><b>−5%</b></button>';w.querySelector('#nvAcc').onclick=function(){if(window.NV_openReg)window.NV_openReg(true)}}
  na.insertBefore(w,na.firstChild)}
renderAcc();
function showProfile(p){reg.hidden=true;renderAcc();nvApplyDisc();if(!prof)return;prof.style.display='none';return;prof.style.display='flex';prof.querySelector('.av').textContent=(p.name||'?').trim().charAt(0).toUpperCase();prof.querySelector('.nm').textContent=(p.name||'').split(' ')[0]+' · −'+(p.discount||5)+'%';prof.title='Выйти из профиля';prof.onclick=function(){if(confirm('Выйти из профиля гостя?')){localStorage.removeItem(K);location.reload()}}}
if(p&&p.token){showProfile(p);if(API)fetch(API+'/guest/me?t='+p.token).then(function(r){return r.ok?r.json():null}).then(function(d){if(d&&d.ok){set(d);showProfile(d)}else if(d===null){}}).catch(function(){});return}
var shown=false;
function openReg(force){if(get()&&get().token)return;if(shown&&!force)return;shown=true;reg.hidden=false;document.body.classList.add('reg-open');requestAnimationFrame(function(){reg.classList.add('on')})}
window.NV_openReg=openReg;
document.querySelectorAll('.nv-reg-open').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();shown=false;openReg()})});
/* invite: after 20s on page, or when guest scrolls past 60%, once per session */
try{if(!sessionStorage.getItem('nvRegClosed')){var t=setTimeout(openReg,20000);addEventListener('scroll',function sc(){if(scrollY>document.body.scrollHeight*.5){removeEventListener('scroll',sc);clearTimeout(t);setTimeout(openReg,1200)}},{passive:true})}}catch(e){}
reg.querySelector('.x').addEventListener('click',function(){reg.classList.remove('on');document.body.classList.remove('reg-open');try{sessionStorage.setItem('nvRegClosed','1')}catch(e){}setTimeout(function(){reg.hidden=true},600)});
reg.querySelector('.go').addEventListener('click',function(){
var go=reg.querySelector('.go'),LBL=go.textContent;
if(go.disabled)return;
var name=document.getElementById('nvRegName').value.trim().replace(/[<>"'\\]/g,'').slice(0,80),email=document.getElementById('nvRegEmail').value.trim().slice(0,120),phoneEl=document.getElementById('nvRegPhone'),phone=phoneEl?(window.NV_PHONE?NV_PHONE.normalize(phoneEl.value):phoneEl.value).trim().slice(0,30):'';
function msg(t,ms){go.textContent=t;setTimeout(function(){go.textContent=LBL;go.disabled=false},ms||2200)}
if(!name||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){msg('Заполните имя и email',1800);return}
go.disabled=true;go.textContent='Сохраняем…';
function done(d){set(d);var f=reg.querySelector('.form'),x=document.createElement('div');x.className='done';x.textContent='Готово, '+d.name.split(' ')[0]+'! Скидка '+d.discount+'% уже применяется к вашим броням на сайте.';f.replaceChildren(x);
if(typeof gtag==='function')gtag('event','sign_up',{method:'site'});
setTimeout(function(){reg.classList.remove('on');document.body.classList.remove('reg-open');setTimeout(function(){reg.hidden=true;showProfile(d)},600)},2800)}
if(!API){done({token:'',name:name,email:email,discount:5});return}
var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort()},9000);
fetch(API+'/guest/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:name,email:email,phone:phone,lang:document.documentElement.lang||'ru',website:(document.getElementById('nvRegHp')||{}).value||''}),signal:ctl.signal})
.then(function(r){return r.json().then(function(d){if(!r.ok)throw new Error(d.message||'error');return d})})
.then(function(d){clearTimeout(tm);done(d)})
.catch(function(e){clearTimeout(tm);msg(e.name==='AbortError'?'Сервер не ответил, попробуйте ещё раз':(e.message||'Не получилось, попробуйте позже'),2600)});
});
})();

/* HomeReserve fallback */
(function(){
function arm(sel,ms){var el=document.querySelector(sel);if(!el)return;setTimeout(function(){
if(el.querySelector('iframe')||Array.prototype.some.call(el.children,function(c){return !c.classList.contains('nv-hr-fb')&&c.getBoundingClientRect().height>24}))return;
if(el.querySelector('.nv-hr-fb'))return;
var d=document.createElement('div');d.className='nv-hr-fb';d.setAttribute('role','status');
d.style.cssText='display:flex;flex-direction:column;gap:14px;align-items:flex-start;padding:22px 20px;border:1px dashed rgba(166,124,78,.45);border-radius:14px;background:#FBF7F0;font:500 15px/1.55 Manrope,sans-serif;color:#5e5547';
var p=document.createElement('div');p.textContent='Календарь загружается дольше обычного. Напишите нам — подберём даты и подтвердим бронь за 5 минут.';
var row=document.createElement('div');row.style.cssText='display:flex;gap:10px;flex-wrap:wrap';
function btn(href,txt,primary){var a=document.createElement('a');a.href=href;a.textContent=txt;if(href.indexOf('http')===0){a.target='_blank';a.rel='noopener'}
a.style.cssText='text-decoration:none;font:700 14px Manrope,sans-serif;padding:12px 20px;border-radius:999px;display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box;'+(primary?'background:linear-gradient(135deg,#FF9D2E,#FB7A1E 52%,#EE5A12);color:#fff':'border:1.5px solid #A67C4E;color:#A67C4E');return a}
row.appendChild(btn('https://t.me/novahome_uzb','Написать в Telegram',true));row.appendChild(btn('tel:+998900115074','Позвонить',false));
d.appendChild(p);d.appendChild(row);el.appendChild(d);
if('MutationObserver' in window){var obs=new MutationObserver(function(){for(var i=0;i<el.children.length;i++){if(!el.children[i].classList.contains('nv-hr-fb')){d.remove();obs.disconnect();return}}});obs.observe(el,{childList:true})}
try{typeof gtag==='function'&&gtag('event','widget_fail',{event_category:'booking',event_label:sel})}catch(e){}
},ms)}
if(location.protocol!=='file:'){arm('[data-instance-id="search"]',7000);arm('[data-instance-id="list"]',9000)}
})();
/* i18n on demand: Russian pages fetch the dictionaries only when another language is chosen */
(function(){if(window.NV_T||window.NV_STATIC_LANG||document.querySelector('script[src*="i18n.js"]'))return;
var sv='ru';try{sv=localStorage.getItem('novahome_lang')||'ru'}catch(e){}
var R=window.NV_ROOT||'',me=document.querySelector('script[src*="site.js"]'),v=((me&&me.getAttribute('src')||'').match(/\?v=\w+/)||[''])[0],st=0,q=[];
function ld(cb){if(st===2){if(cb)cb();return}if(cb)q.push(cb);if(st)return;st=1;var fs=['i18n-en.js','i18n-extra.js','i18n.js'],n=0;
fs.forEach(function(f){var s=document.createElement('script');s.src=R+f+v;s.async=false;s.onload=s.onerror=function(){if(++n===fs.length){st=2;q.forEach(function(c){c()});q=[]}};document.head.appendChild(s)})}
if(sv!=='ru'){ld();return}
document.addEventListener('click',function(e){if(st===2)return;var b=e.target&&e.target.closest&&e.target.closest('.langsw button,.langdd-panel button');if(!b||b.getAttribute('data-lang')==='ru')return;e.preventDefault();e.stopImmediatePropagation();ld(function(){b.click()})},true);
})();

(function(){if(window.NV_PHONE||document.getElementById('nvPhoneJs'))return;var sc=document.createElement('script');sc.id='nvPhoneJs';sc.src=(window.NV_ROOT||'')+'phone.js?v=v66';sc.defer=true;document.head.appendChild(sc)})();
/* v6.9 — referral / traffic source tracking: ?ref=ig-bio, utm_*, or the referrer */
(function(){try{
 var q=new URLSearchParams(location.search),clean=function(x){return String(x||'').toLowerCase().replace(/[^a-z0-9_.-]/g,'').slice(0,32)};
 var r=clean(q.get('ref'));if(!r&&q.get('utm_source'))r=clean(q.get('utm_source')+(q.get('utm_medium')?'-'+q.get('utm_medium'):''));
 if(!r&&/\/p(\.html)?$/.test(location.pathname))r='podborka';
 var first=!sessionStorage.getItem('nvSess');
 if(!r&&first){var h='';try{h=document.referrer?new URL(document.referrer).hostname:''}catch(e){}
  if(h&&h!==location.hostname){r=/google\./.test(h)?'google':/yandex\.|ya\.ru/.test(h)?'yandex':/instagram\./.test(h)?'instagram':/(^|\.)t\.me$|telegram/.test(h)?'telegram':/facebook\.|fb\./.test(h)?'facebook':/bing\./.test(h)?'bing':/tripadvisor\./.test(h)?'tripadvisor':/booking\.com/.test(h)?'booking':/chatgpt|openai|perplexity|claude\.ai|gemini/.test(h)?'ai':clean(h.replace(/^www\./,''))}
  else if(!h)r='direct'}
 var now=Date.now(),D30=180*864e5;
 if(r){var cur=null;try{cur=JSON.parse(localStorage.getItem('nvRef')||'null')}catch(e){}
  if(r!=='direct'||!cur||now-cur.t>D30)localStorage.setItem('nvRef',JSON.stringify({r:r,t:now}));
  if(!localStorage.getItem('nvRef1'))localStorage.setItem('nvRef1',JSON.stringify({r:r,t:now}))}
 if(first||q.get('ref')){sessionStorage.setItem('nvSess','1');if(r){var api=(window.NV_BOOK_API||'').replace(/\/$/,'');if(api){var pl=JSON.stringify({p:'_ref',r:r});if(navigator.sendBeacon)navigator.sendBeacon(api+'/hit',new Blob([pl],{type:'application/json'}));else fetch(api+'/hit',{method:'POST',body:pl,keepalive:true})}}}
 if(q.get('ref')&&history.replaceState){q.delete('ref');var s=q.toString();history.replaceState(history.state,'',location.pathname+(s?'?'+s:'')+location.hash)}
}catch(e){}
window.NV_REF=function(){var o={};try{var a=JSON.parse(localStorage.getItem('nvRef')||'null'),b=JSON.parse(localStorage.getItem('nvRef1')||'null');if(a&&Date.now()-a.t<180*864e5)o.ref=a.r;if(b)o.ref1=b.r}catch(e){}return o}})();
/* v7.1 — analytics: Yandex Metrika + Meta Pixel + one set of goals for GA4 / Metrika / Pixel.
   Fill the two IDs below. Empty ID = that system is off. */
(function(){
 var YM_ID='115116028',FB_PIXEL='1181968434569311';
 if(!/(^|\.)novahome\.uz$/.test(location.hostname)||/\/admin(\.html)?$/.test(location.pathname))return;
 var ym_on=!!YM_ID,fb_on=!!FB_PIXEL;
 if(ym_on){(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,'script','https://mc.yandex.ru/metrika/tag.js','ym');
  ym(+YM_ID,'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});
  try{var R=window.NV_REF&&NV_REF();if(R&&R.ref)ym(+YM_ID,'params',{source:R.ref,first_source:R.ref1||R.ref})}catch(e){}}
 if(fb_on){!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init',FB_PIXEL);fbq('track','PageView');}
 // Meta standard events for our goal names
 var FB={booking_request:'Lead',corporate_request:'Lead',begin_checkout:'InitiateCheckout',sign_up:'CompleteRegistration',contact_telegram:'Contact',contact_whatsapp:'Contact',contact_phone:'Contact',contact_instagram:'Contact',booking_form_open:'InitiateCheckout',search_dates:'Search',apartment_view:'ViewContent'};
 function mirror(name,p){p=p||{};
  if(ym_on)try{ym(+YM_ID,'reachGoal',name,p)}catch(e){}
  if(fb_on)try{var s=FB[name],d={};if(p.value!=null){d.value=+p.value||0;d.currency=p.currency||'USD'}if(p.apt)d.content_ids=[String(p.apt)];
   if(s)fbq('track',s,d)}catch(e){}}
 // every gtag('event',…) already on the site also goes to Metrika and Pixel
 var g0=window.gtag;window.gtag=function(){var a=arguments;try{if(a[0]==='event')mirror(a[1],a[2])}catch(e){}return g0?g0.apply(this,a):(window.dataLayer=window.dataLayer||[]).push(a)};
 var last={};window.NV_GOAL=function(name,p){var t=Date.now();if(last[name]&&t-last[name]<2000)return;last[name]=t;window.gtag('event',name,p||{})};
 // contact clicks: Telegram, WhatsApp, phone, Instagram
 document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href')||'',n='';
  if(/^tel:/.test(h))n='contact_phone';else if(/(^|\/\/)(t\.me|telegram\.me)\//.test(h))n='contact_telegram';else if(/wa\.me|whatsapp\.com/.test(h))n='contact_whatsapp';else if(/instagram\.com/.test(h))n='contact_instagram';
  if(n)NV_GOAL(n,{event_label:location.pathname,link:h.slice(0,80)})},true);
 // apartment page viewed (funnel step 1)
 var am=location.pathname.match(/apartment-(\d+)/);if(am)NV_GOAL('apartment_view',{apt:am[1]});
 // date search on catalog forms (funnel step 2)
 document.addEventListener('submit',function(e){var f=e.target;if(f&&f.querySelector&&f.querySelector('[name=from],[name=checkin],#ci'))NV_GOAL('search_dates',{event_label:location.pathname})},true);
 // scrolled 75% of a page
 var sd=0;addEventListener('scroll',function(){if(sd)return;var h=document.documentElement;if((scrollY+innerHeight)/h.scrollHeight>.75){sd=1;NV_GOAL('scroll_75',{event_label:location.pathname})}},{passive:true});
 // podborka opened (guest page p.html)
 if(/\/p(\.html)?$/.test(location.pathname))NV_GOAL('podborka_open',{event_label:new URLSearchParams(location.search).get('k')||''});
})();

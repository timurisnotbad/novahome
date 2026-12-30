/* Nova Home — site content from admin panel (photos, prices, texts, promos, blog, hidden apts) */
(function(){
var NV_T=function(s){return window.NV_T?window.NV_T(s):s};
var API=(window.NV_BOOK_API||'').replace(/\/$/,'');if(!API)return;
var IMG=function(k){if(!k)return '';var lm=String(k).match(/claudeusercontent\.com\/.*\/serve\/[^\/]+\/(assets\/[^?#]+)/);if(lm)return (window.NV_ROOT||'')+lm[1];if(/^assets\//.test(k))return (window.NV_ROOT||'')+k;return /^https?:/.test(k)?k:API+'/img/'+k};
/* image picker: cards get ~1200px (m) or full on retina, 480px thumb only on slow/save-data */
var NV_C=navigator.connection||{},NV_SLOW=!!(NV_C.saveData||/(^|-)2g|3g/.test(NV_C.effectiveType||'')),NV_DPR=window.devicePixelRatio||1;
var CARD=function(p){if(!p)return '';/* v7.5: the 480px thumb was blurry on phones (cards are 1000+ device pixels tall) — it is used only on slow networks */if(NV_SLOW)return IMG(p.t||p.m||p.k);return IMG(p.m||p.k)};
/* full-quality photo first; if the photo server is not reachable, the photo from the site itself stays */
var BG=function(el,p){var st=el.getAttribute('data-bg-m')||el.getAttribute('data-bg'),st2=el.getAttribute('data-bg')||st;el.removeAttribute('data-bg');el.removeAttribute('data-bg-m');el.setAttribute('data-cms','1');var sn=el.querySelector('.im-soon');if(sn)sn.remove();var u=CARD(p),go=function(){var i=new Image();i.onload=function(){el.style.backgroundImage='url("'+u+'")';el.classList.add('bg-in')};i.onerror=function(){if(st2)el.style.backgroundImage='url("'+st2+'")';el.classList.add('bg-in')};i.src=u};if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es.some(function(x){return x.isIntersecting})){io.disconnect();go()}},{rootMargin:'700px 400px'});io.observe(el)}else go()};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function load(){var c=null;try{c=JSON.parse(sessionStorage.getItem('nvCms')||'null')}catch(e){}
  if(c&&Date.now()-c.t<60000)return Promise.resolve(c.d);
  var get=function(){var a=window.AbortController?new AbortController():null;if(a)setTimeout(function(){a.abort()},9000);return fetch(API+'/public/data',{cache:'no-store',signal:a?a.signal:undefined}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})};
  return get().catch(get).then(function(d){var s=JSON.stringify({t:Date.now(),d:d});try{sessionStorage.setItem('nvCms',s);localStorage.setItem('nvCmsLast',s)}catch(e){}return d}).catch(function(e){/* server not reachable: the last answer this browser has seen */var l=null;try{l=JSON.parse(localStorage.getItem('nvCmsLast')||'null')}catch(_){}if(l&&l.d)return l.d;throw e})}
/* prices from the chessboard; also works when the admin server is not reachable */
function PRICES(A){var R=window.NV_RC;if(!R||!R.data)return;var min=0;Object.keys(R.map).forEach(function(id){var p=R.from(id);if(!p)return;if(A[id])A[id].price=p;if((!A[id]||!A[id].hidden)&&(!min||p<min)&&document.querySelector('.cat-card[href*="apartment-'+id+'"],article.apt a[href*="apartment-'+id+'"]'))min=p;
    document.querySelectorAll('.cat-card').forEach(function(c){if(CID(c)!==id)return;c.dataset.price=p;var x=c.querySelector('.pr span:first-child');if(x)x.innerHTML='$'+p+' <small>'+NV_T('/ сутки')+'</small>'})});
  var pc=document.getElementById('pc');if(pc){var p=R.from(pc.dataset.apt);if(p)PCPRICE(pc,p)}else if(min)BAR(min)}
function CID(c){var m=(c.getAttribute('href')||'').match(/apartment-(\d+)|[?&]id=(\d+)/)||[];return m[1]||m[2]}
function BAR(p){document.querySelectorAll('.mcta b,.mdock-price').forEach(function(b){var t=b.firstChild;if(t&&t.nodeType===3)t.nodeValue=t.nodeValue.replace(/\$\s?\d[\d,]*/,'$'+p)})}
function PCPRICE(pc,p){pc.dataset.price=p;BAR(p);var pr=pc.querySelector('.top .price');if(pr){pr.__orig=null;if(pr.hasAttribute('data-price'))pr.setAttribute('data-price',p);pr.innerHTML='$'+p+'<span> '+NV_T('/ сутки')+'</span><small class="uzs">≈ '+String(p*(window.NV_UZS_RATE||12000)).replace(/\B(?=(\d{3})+$)/g,' ')+' '+NV_T('сум')+'</small>'}window.NV_PRICE=+p;if(window.nvApplyDisc)window.nvApplyDisc();if(window.NV_CAL&&window.NV_CAL.recalc)window.NV_CAL.recalc()}
document.addEventListener('nv:rc',function(){PRICES(window.NV_APTS||{})});
/* views */
try{var pg=(location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'')||'index';var payload=JSON.stringify({p:pg,m:matchMedia('(max-width:760px)').matches?1:0});
  if(!sessionStorage.getItem('nvHit:'+pg)){sessionStorage.setItem('nvHit:'+pg,'1');if(navigator.sendBeacon)navigator.sendBeacon(API+'/hit',new Blob([payload],{type:'application/json'}));else fetch(API+'/hit',{method:'POST',body:payload,headers:{'Content-Type':'application/json'},keepalive:true})}}catch(e){}

var RCW=window.NV_RC&&window.NV_RC.ready?Promise.race([window.NV_RC.ready,new Promise(function(r){setTimeout(r,2500)})]):Promise.resolve();
Promise.all([load(),RCW]).then(function(X){var D=X[0];
  var A=D.apts||{},ids=Object.keys(A);
  /* v8.0: one naming standard — name first, then the number; no name → Suite */
  ids.forEach(function(id){var n=String(A[id].name||'').trim(),m=n.match(/^(\d{3})\s+(\S.*)$/);if(!n||n===id)A[id].name='Suite '+id;else if(m&&m[1]===id)A[id].name=m[2]+' '+id});
  if(window.NV_RC&&window.NV_RC.data)ids.forEach(function(id){var p=window.NV_RC.from(id);if(p)A[id].price=p});window.NV_APTS=A;document.dispatchEvent(new Event('nv:apts'));
  /* ---- apartment page ---- */
  var pc=document.getElementById('pc');
  var qid=new URLSearchParams(location.search).get('id');
  var aptId=pc&&(pc.dataset.apt||qid);
  if(pc&&qid&&!pc.dataset.apt){pc.dataset.apt=qid}
  if(pc&&aptId){var a=A[aptId];
    if(!a&&qid){document.title='Апартамент не найден — Nova Home';return}
    if(a){
      var name=a.name||('Suite '+aptId);
      document.querySelectorAll('.ap-head h1, .crumbs span').forEach(function(el){el.textContent=name});
      document.title=name+' — '+NV_T([a.type,a.area?a.area+' м²':''].filter(Boolean).join(' · '))+' — Nova Home';
      var h2=document.querySelector('.ap-body h2');if(h2)h2.textContent=[a.type,a.area?a.area+' м²':'',a.floor?a.floor+' этаж':''].filter(Boolean).join(' · ');
      var lead=document.querySelector('.ap-body .lead');if(lead&&a.desc)lead.textContent=a.desc;
      if(a.price)PCPRICE(pc,a.price);
      var gs=document.getElementById('gs');if(gs&&a.guests){var cur=gs.value;gs.innerHTML='';for(var g=1;g<=a.guests;g++){var o=document.createElement('option');o.value=g;o.textContent=NV_T(g+(g===1?' гость':g<5?' гостя':' гостей'));gs.appendChild(o)}if(cur&&+cur<=a.guests)gs.value=cur}
      document.querySelectorAll('.facts-grid .fact, .ap-facts .fact').forEach(function(f){var k=(f.querySelector('.k')||{}).textContent||'';var v=f.querySelector('.v');if(!v)return;
        if(/формат/i.test(k)&&a.type)v.textContent=a.type;if(/площад/i.test(k)&&a.area)v.textContent=a.area;if(/этаж/i.test(k)&&a.floor)v.textContent=a.floor;if(/спальн/i.test(k)&&a.beds)v.textContent=a.beds});
      if(a.hidden){var bb=document.getElementById('bookBtn');if(bb){bb.textContent=NV_T('Временно недоступен');bb.setAttribute('aria-disabled','true');bb.style.pointerEvents='none';bb.style.opacity='.5'}}
      if(a.photos&&a.photos.length)buildGallery(a.photos,name);
    }
  }
  function buildGallery(ph,name){if(window.NV_GAL)window.NV_GAL(document.querySelector('.gal'),ph.map(function(p){return{src:IMG(p.k),srcset:p.m?(p.t?IMG(p.t)+' 640w, ':'')+IMG(p.m)+' 1200w, '+IMG(p.k)+' '+(Math.max(p.w||0,p.h||0)||2400)+'w':''}}),name)}
  /* ---- catalog cards (booking.html) + index articles ---- */
  document.querySelectorAll('.cat-card').forEach(function(c){var id=(c.getAttribute('href').match(/apartment-(\d+)|[?&]id=(\d+)/)||[]);id=id[1]||id[2];var a=A[id];if(!a)return;
    if(a.hidden){c.remove();return}
    if(a.photos&&a.photos[0]){var im=c.querySelector('.im');if(im)BG(im,a.photos[0])}
    if(a.price){c.dataset.price=a.price;var pr=c.querySelector('.pr span:first-child');if(pr)pr.innerHTML='$'+a.price+' <small>/ сутки</small>'}
    if(a.name){var h3=c.querySelector('h3');if(h3)h3.textContent=a.name}
    if(a.type)c.dataset.type=a.type;if(a.guests)c.dataset.guests=a.guests;
    var m=c.querySelector('.m');if(m)m.textContent=[a.type,a.area?a.area+' м²':'',a.guests?'до '+a.guests+' гостей':''].filter(Boolean).join(' · ');
    var eb=c.querySelector('.eyebrow');if(eb)eb.textContent=[a.complex,a.floor?a.floor+' этаж':'',a.view].filter(Boolean).join(' · ');
    var tg=c.querySelector('.apt-tag');if(tg){if(a.tag)tg.textContent=a.tag;else tg.remove()}
  });
  /* new apartments without static page */
  var grid=document.getElementById('catGrid');
  if(grid){var have={};grid.querySelectorAll('.cat-card').forEach(function(c){var id=(c.getAttribute('href').match(/apartment-(\d+)|[?&]id=(\d+)/)||[]);have[id[1]||id[2]]=1});
    ids.filter(function(id){return !have[id]&&!A[id].hidden}).forEach(function(id){var a=A[id];var el=document.createElement('a');el.className='reveal in cat-card';el.href=(window.NV_ROOT||'')+'apartment.html?id='+id;el.dataset.type=a.type||'';el.dataset.guests=a.guests||'';el.dataset.complex=a.complex||'';el.dataset.price=a.price||'';el.dataset.floor=a.floor||'';el.dataset.extra=a.extra||'';
      el.innerHTML='<div class="im">'+(a.tag?'<span class="apt-tag">'+esc(a.tag)+'</span>':'')+'</div><div class="bd"><div class="eyebrow" style="font-size:11px">'+esc([a.complex,a.floor?a.floor+' этаж':'',a.view].filter(Boolean).join(' · '))+'</div><h3>'+esc(a.name||'Suite '+id)+'</h3><div class="m">'+esc([a.type,a.area?a.area+' м²':'',a.guests?'до '+a.guests+' гостей':''].filter(Boolean).join(' · '))+'</div><div class="pr"><span>$'+esc(a.price||'—')+' <small>/ сутки</small></span></div></div>';
      grid.appendChild(el);if(a.photos&&a.photos[0])BG(el.querySelector('.im'),a.photos[0])});
  }
  document.querySelectorAll('article.apt').forEach(function(ar){var l=ar.querySelector('a[href*="apartment-"]');var id=l&&(l.getAttribute('href').match(/apartment-(\d+)/)||[])[1];var a=A[id];if(!a)return;
    if(a.hidden){ar.remove();return}
    if(a.photos&&a.photos[0]){var ph=ar.querySelector('.apt-photo');if(ph)BG(ph,a.photos[0])}
    if(a.price){var pr=ar.querySelector('.price');if(pr&&pr.hasAttribute('data-price'))pr.setAttribute('data-price',a.price);if(pr)pr.innerHTML='от $'+a.price+'<span> / сутки</span>'}
    if(a.name){var h3=ar.querySelector('h3');if(h3)h3.textContent=a.name}
  });
  document.querySelectorAll('.mcard, .tile').forEach(function(el){var m=(el.getAttribute('href')||'').match(/apartment-(\d+)/);var id=m&&m[1];var a=id&&A[id];if(!a)return;if(a.hidden){el.remove();return}var ph=el.querySelector('.ph');if(ph&&a.photos&&a.photos[0])BG(ph,a.photos[0]);if(a.price){var mp=el.querySelector('.mp');if(mp)mp.innerHTML='$'+a.price+' <small>/ сутки</small>'}if(a.name){var b=el.querySelector('.mt b');if(b)b.textContent=a.name}});
  /* ---- promo banner ---- */
  var today=new Date().toISOString().slice(0,10);
  var promo=(D.promos||[]).filter(function(p){return p.active&&(!p.from||p.from<=today)&&(!p.to||p.to>=today)})[0];
  if(promo&&!sessionStorage.getItem('nvPromoX:'+promo.id)&&!document.getElementById('pc')){
    var b=document.createElement('div');b.className='nv-promo';b.innerHTML='<i class="ph-fill ph-seal-percent"></i><div><b>'+esc(promo.title)+'</b>'+(promo.text?'<span>'+esc(promo.text)+'</span>':'')+'</div>'+(promo.code?'<code>'+esc(promo.code)+'</code>':'')+'<button aria-label="Закрыть"><i class="ph-bold ph-x"></i></button>';
    document.body.appendChild(b);requestAnimationFrame(function(){b.classList.add('on')});b.querySelector('button').onclick=function(){b.classList.remove('on');sessionStorage.setItem('nvPromoX:'+promo.id,'1');setTimeout(function(){b.remove()},400)};
  }
  if(promo&&promo.percent)window.NV_PROMO={percent:+promo.percent,title:promo.title,apts:promo.apts||[]};
  /* ---- blog ---- */
  var bg=document.querySelector('.blog-grid');var posts=(D.blog||[]).filter(function(p){return p.published});
  if(bg&&posts.length){var wrap=bg.parentNode;
    posts.forEach(function(p,i){var card=document.createElement('a');card.className='post reveal in';card.href='#'+p.slug;card.innerHTML='<div class="img" style="background-image:url(\''+esc(IMG(p.cover))+'\')"></div><div class="body"><div class="eyebrow">'+esc(p.cat||NV_T('Блог'))+(p.min?' · '+p.min+' мин':'')+'</div><h3>'+esc(p.title)+'</h3><p>'+esc(p.excerpt||'')+'</p><span class="arrow-link">Читать статью</span></div>';bg.insertBefore(card,bg.firstChild);
      var art=document.createElement('article');art.className='article reveal in';art.id=p.slug;art.innerHTML='<div class="img" style="background-image:url(\''+esc(IMG(p.cover))+'\')"></div><div><div class="eyebrow">'+esc(p.cat||NV_T('Блог'))+'</div><h2>'+esc(p.title)+'</h2>'+String(p.body||'').split(/\n{2,}/).map(function(t){return '<p>'+esc(t).replace(/\n/g,'<br>')+'</p>'}).join('')+'<a class="arrow-link" href="booking.html">Забронировать апартаменты</a></div>';
      var firstArt=wrap.querySelector('article.article');wrap.insertBefore(art,firstArt)});
    var cnt=wrap.querySelector('.eyebrow');if(cnt&&/стат/i.test(cnt.textContent)){var n=wrap.querySelectorAll('.post').length;cnt.textContent=n+' '+(n%10===1&&n%100!==11?'статья':n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?'статьи':'статей')}
  }
PRICES(A);document.dispatchEvent(new Event('nv:cms'));
}).catch(function(){RCW.then(function(){PRICES({});document.dispatchEvent(new Event('nv:cms'))})});
/* mini map per apartment (lazy) */
(function(){var fr=document.getElementById('aptMapFrame');if(!fr)return;var id=(location.pathname.match(/apartment-(\d+)/)||[])[1]||new URLSearchParams(location.search).get('id');
fetch((window.NV_ROOT||'')+'apartments.json',{cache:'force-cache'}).then(function(r){return r.json()}).then(function(j){var L=Array.isArray(j)?j:(j.apts||Object.values(j));var a=L.filter(function(x){return String(x.id)===String(id)})[0]||{};var cm=window.NV_APTS&&window.NV_APTS[id];if(cm){['lat','lng','address','mapUrl','complex'].forEach(function(k){if(cm[k])a[k]=cm[k]})}if(!a.lat)return;
 var t=document.getElementById('aptMapTitle'),ad=document.getElementById('aptMapAddr'),lk=document.getElementById('aptMapLink');if(t)t.textContent='ЖК '+a.complex;if(ad)ad.textContent=a.address||'';
 var q=a.lat+','+a.lng;if(lk)lk.href=a.mapUrl||('https://www.google.com/maps?q='+q);
 function put(){if(fr.firstChild)return;if(window.NV_APT_MAP){window.NV_APT_MAP(fr,a).catch(function(){});return}var i=document.createElement('iframe');i.title='Карта: '+(a.address||a.complex);i.loading='lazy';i.referrerPolicy='no-referrer-when-downgrade';i.src='https://maps.google.com/maps?q='+encodeURIComponent(q)+'&z=15&output=embed';fr.appendChild(i)}
 if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();put()}},{rootMargin:'400px 0px'});io.observe(fr)}else put()}).catch(function(){})})();

})();

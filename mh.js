/* Nova Home v5 — mobile hero: dates + guests sheet → booking.html */
(function(){
var root=document.querySelector('.mh');if(!root)return;
var L=(document.documentElement.lang||'ru').slice(0,2);
var T={ru:{wd:'ПН ВТ СР ЧТ ПТ СБ ВС',m:['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'],ms:['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'],dw:['Вс','Пн','Вт','Ср','Чт','Пт','Сб'],out:'выезд',inn:'заезд',pick:'Выберите дату выезда',first:'Выберите дату заезда',done:'Готово',n:function(n){var a=n%10,b=n%100;return n+' '+(b>=11&&b<=14?'ночей':a==1?'ночь':a>=2&&a<=4?'ночи':'ночей')},g:function(n){return n+' '+(n==1?'гость':n<5?'гостя':'гостей')},gt:'Гости',gs:'Взрослые и дети',dl:'Даты'},
en:{wd:'MO TU WE TH FR SA SU',m:['January','February','March','April','May','June','July','August','September','October','November','December'],ms:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],dw:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],out:'out',inn:'in',pick:'Choose check-out date',first:'Choose check-in date',done:'Done',n:function(n){return n+(n==1?' night':' nights')},g:function(n){return n+(n==1?' guest':' guests')},gt:'Guests',gs:'Adults and children',dl:'Dates'},
uz:{wd:'DU SE CH PA JU SH YA',m:['Yanvar','Fevral','Mart','Aprel','May','Iyun','Iyul','Avgust','Sentabr','Oktabr','Noyabr','Dekabr'],ms:['yan','fev','mar','apr','may','iyn','iyl','avg','sen','okt','noy','dek'],dw:['Yak','Du','Se','Chor','Pay','Ju','Sha'],out:'chiqish',inn:'kirish',pick:'Chiqish sanasini tanlang',first:'Kirish sanasini tanlang',done:'Tayyor',n:function(n){return n+' kecha'},g:function(n){return n+' mehmon'},gt:'Mehmonlar',gs:'Kattalar va bolalar',dl:'Sanalar'}}[L]||null;
if(!T)return;
var iso=function(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};
var parse=function(s){var p=s.split('-');return new Date(+p[0],p[1]-1,+p[2])};
var add=function(s,n){var d=parse(s);d.setDate(d.getDate()+n);return iso(d)};
var nights=function(a,b){return Math.round((parse(b)-parse(a))/864e5)};
var today=iso(new Date());
var st={ci:today,co:add(today,1),g:2};
try{var sv=JSON.parse(sessionStorage.getItem('nvMh')||'null');if(sv&&sv.ci>=today&&sv.co>sv.ci){st=sv}}catch(_){}
function lab(s){var d=parse(s);return L==='en'?T.dw[d.getDay()]+', '+T.ms[d.getMonth()]+' '+d.getDate():L==='uz'?T.dw[d.getDay()]+', '+d.getDate()+'-'+T.ms[d.getMonth()]:T.dw[d.getDay()]+', '+d.getDate()+' '+T.ms[d.getMonth()]}
function paint(){
 root.querySelector('[data-ci]').textContent=lab(st.ci);root.querySelector('[data-co]').textContent=lab(st.co);
 root.querySelector('[data-nn]').textContent=T.n(nights(st.ci,st.co)).toUpperCase();
 root.querySelector('[data-g]').textContent=T.g(st.g);
 root.querySelector('.mh-go').href=(root.getAttribute('data-book')||'booking.html')+'?checkin='+st.ci+'&checkout='+st.co+'&guests='+st.g+'#apts';
 try{sessionStorage.setItem('nvMh',JSON.stringify(st))}catch(_){}
}
paint();
function sheet(html,bind){var w=document.createElement('div');w.className='mhs';w.innerHTML='<div class="mhs-c" role="dialog">'+html+'</div>';document.body.appendChild(w);document.documentElement.style.overflow='hidden';
 requestAnimationFrame(function(){w.classList.add('on')});
 var close=function(){w.classList.remove('on');document.documentElement.style.overflow='';setTimeout(function(){w.remove()},420)};
 w.addEventListener('click',function(e){if(e.target===w)close()});bind(w,close);return w}
function cal(){
 var a=st.ci,b=st.co,pickEnd=false;
 var wd=T.wd.split(' ').map(function(x){return '<span>'+x+'</span>'}).join('');
 var months='';var d0=parse(today);d0.setDate(1);
 for(var k=0;k<6;k++){var y=d0.getFullYear(),m=d0.getMonth();var first=(new Date(y,m,1).getDay()+6)%7,len=new Date(y,m+1,0).getDate();
  var cells='';for(var i=0;i<first;i++)cells+='<span></span>';
  for(var dd=1;dd<=len;dd++){var s=y+'-'+('0'+(m+1)).slice(-2)+'-'+('0'+dd).slice(-2);cells+='<button type="button" data-d="'+s+'"'+(s<today?' disabled':'')+'>'+dd+'<em></em></button>'}
  months+='<div class="mhs-m">'+T.m[m]+' '+y+'</div><div class="mhs-d">'+cells+'</div>';d0.setMonth(m+1)}
 sheet('<div class="mhs-h"><div class="mhs-g"></div><div class="mhs-w">'+wd+'</div></div><div class="mhs-b">'+months+'</div><div class="mhs-f"><div><span data-r></span><b data-rn></b></div><button type="button" data-ok>'+T.done+'</button></div>',function(w,close){
  function draw(){w.querySelectorAll('.mhs-d button').forEach(function(x){var s=x.getAttribute('data-d');x.className='';var em=x.querySelector('em');em.textContent='';
   if(s===a||s===b)x.className='s';else if(b&&s>a&&s<b)x.className='in';if(s===b)em.textContent=T.out;else if(s===a)em.textContent=T.inn});
   w.querySelector('[data-r]').textContent=b?(lab(a)+' — '+lab(b)):lab(a);w.querySelector('[data-rn]').textContent=b?T.n(nights(a,b)):T.pick;w.querySelector('[data-ok]').disabled=!b}
  draw();var cur=w.querySelector('[data-d="'+a+'"]');if(cur)cur.scrollIntoView({block:'center'});
  w.querySelector('.mhs-b').addEventListener('click',function(e){var x=e.target.closest('button[data-d]');if(!x||x.disabled)return;var s=x.getAttribute('data-d');
   if(!pickEnd||s<=a){a=s;b=null;pickEnd=true}else{if(nights(a,s)>60)return;b=s;pickEnd=false}draw()});
  w.querySelector('[data-ok]').addEventListener('click',function(){if(!b)return;st.ci=a;st.co=b;paint();close()});
 })}
function guests(){var g=st.g;
 sheet('<div class="mhs-h"><div class="mhs-g"></div></div><div class="mhs-gs"><div><b>'+T.gt+'</b><small>'+T.gs+'</small></div><div class="mhs-st"><button type="button" data-m>−</button><span data-v>'+g+'</span><button type="button" data-p>+</button></div></div><div class="mhs-f"><div><b data-gl>'+T.g(g)+'</b></div><button type="button" data-ok>'+T.done+'</button></div>',function(w,close){
  function draw(){w.querySelector('[data-v]').textContent=g;w.querySelector('[data-gl]').textContent=T.g(g);w.querySelector('[data-m]').disabled=g<=1;w.querySelector('[data-p]').disabled=g>=8}draw();
  w.querySelector('[data-m]').onclick=function(){if(g>1)g--;draw()};w.querySelector('[data-p]').onclick=function(){if(g<8)g++;draw()};
  w.querySelector('[data-ok]').onclick=function(){st.g=g;paint();close()}})}
root.querySelector('[data-cal]').addEventListener('click',cal);
if('IntersectionObserver' in window){new IntersectionObserver(function(e){document.body.classList.toggle('mh-in',e[0].isIntersecting)},{threshold:.15}).observe(root)}
root.querySelector('[data-gst]').addEventListener('click',guests);
/* hero video: loads after the page, lighter file on slow networks, skipped on Save-Data / 2G */
(function(){var v=root.querySelector('.mh-vid'),mq=matchMedia('(max-width:760px)');if(!v)return;if(!mq.matches){var onmq=function(e){if(e.matches){mq.removeEventListener?mq.removeEventListener('change',onmq):mq.removeListener(onmq);go()}};mq.addEventListener?mq.addEventListener('change',onmq):mq.addListener(onmq)}
 var c=navigator.connection||{},et=c.effectiveType||'';if(c.saveData||/2g/.test(et)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 var small=et==='3g'||(c.downlink&&c.downlink<3)||(screen.width*(devicePixelRatio||1)<700);
 function go(){if(v.src)return;v.src=small?v.dataset.srcS:v.dataset.src;v.addEventListener('playing',function(){v.classList.add('on')},{once:true});var p=v.play();if(p&&p.catch)p.catch(function(){})}
 document.addEventListener('visibilitychange',function(){if(!v.src)return;document.hidden?v.pause():v.play().catch(function(){})});
 if(!mq.matches)return;if(document.readyState==='complete')setTimeout(go,300);else addEventListener('load',function(){setTimeout(go,300)},{once:true})})();
})();

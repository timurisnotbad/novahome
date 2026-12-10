/* Nova Home — phone input with country code (v6.6)
   Every <input type="tel"> on the page gets a flag + country code picker.
   The input's value is always stored as +<code> <number>, e.g. "+998 90 123 45 67". */
(function(){
if(window.NV_PHONE)return;
var C=[
 ['UZ','🇺🇿','998',[2,3,2,2],'Узбекистан','Uzbekistan',"O'zbekiston"],
 ['RU','🇷🇺','7',[3,3,2,2],'Россия','Russia','Rossiya'],
 ['KZ','🇰🇿','7',[3,3,2,2],'Казахстан','Kazakhstan',"Qozog'iston"],
 ['KG','🇰🇬','996',[3,3,3],'Кыргызстан','Kyrgyzstan',"Qirg'iziston"],
 ['TJ','🇹🇯','992',[2,3,4],'Таджикистан','Tajikistan','Tojikiston'],
 ['TM','🇹🇲','993',[2,6],'Туркменистан','Turkmenistan','Turkmaniston'],
 ['AZ','🇦🇿','994',[2,3,2,2],'Азербайджан','Azerbaijan','Ozarbayjon'],
 ['BY','🇧🇾','375',[2,3,2,2],'Беларусь','Belarus','Belarus'],
 ['UA','🇺🇦','380',[2,3,2,2],'Украина','Ukraine','Ukraina'],
 ['TR','🇹🇷','90',[3,3,2,2],'Турция','Turkey','Turkiya'],
 ['AE','🇦🇪','971',[2,3,4],'ОАЭ','UAE','BAA'],
 ['KR','🇰🇷','82',[2,4,4],'Южная Корея','South Korea','Janubiy Koreya'],
 ['CN','🇨🇳','86',[3,4,4],'Китай','China','Xitoy'],
 ['IN','🇮🇳','91',[5,5],'Индия','India','Hindiston'],
 ['DE','🇩🇪','49',[3,4,4],'Германия','Germany','Germaniya'],
 ['GB','🇬🇧','44',[4,6],'Великобритания','United Kingdom','Buyuk Britaniya'],
 ['US','🇺🇸','1',[3,3,4],'США / Канада','USA / Canada','AQSH / Kanada']
];
var L=(document.documentElement.lang||'ru').slice(0,2),NI=L==='en'?5:L==='uz'?6:4;
function byIso(i){for(var k=0;k<C.length;k++)if(C[k][0]===i)return C[k];return C[0]}
function guess(){var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
 if(/Tashkent|Samarkand/.test(tz))return 'UZ';if(/Almaty|Aqtobe|Aqtau|Oral|Qostanay|Qyzylorda|Atyrau/.test(tz))return 'KZ';if(/Bishkek/.test(tz))return 'KG';if(/Dushanbe/.test(tz))return 'TJ';
 if(/Moscow|Volgograd|Samara|Yekaterinburg|Novosibirsk|Omsk|Krasnoyarsk|Irkutsk|Vladivostok|Kaliningrad/.test(tz))return 'RU';if(/Seoul/.test(tz))return 'KR';if(/Istanbul/.test(tz))return 'TR';if(/Dubai/.test(tz))return 'AE';
 return L==='ko'?'KR':'UZ'}
/* split a full digit string into country + national part */
function detect(d,cur){var best=null;C.forEach(function(c){if(d.indexOf(c[2])===0&&(!best||c[2].length>best[2].length))best=c});
 if(best&&best[2]==='7'){best=(d.charAt(1)==='6'||d.charAt(1)==='7')?byIso('KZ'):(cur&&cur[2]==='7'?cur:byIso('RU'))}
 if(best&&best[2]==='1'&&cur&&cur[2]==='1')best=cur;return best}
function group(n,pat){var out=[],i=0;for(var k=0;k<pat.length&&i<n.length;k++){out.push(n.slice(i,i+pat[k]));i+=pat[k]}if(i<n.length)out.push(n.slice(i));return out.join(' ')}
function max(c){return c[3].reduce(function(a,b){return a+b},0)}
/* turn whatever the guest typed into {c, nat} */
function parse(raw,cur){var s=String(raw||'').trim();if(s.lastIndexOf('+')>0)s=s.slice(s.lastIndexOf('+'));var d=s.replace(/\D/g,'');cur=cur||byIso(guess());
 if(!d)return {c:cur,nat:''};
 if(s.charAt(0)==='+'||d.indexOf('00')===0){if(d.indexOf('00')===0&&s.charAt(0)!=='+')d=d.slice(2);var c=detect(d,cur);if(c)return fix({c:c,nat:d.slice(c[2].length)});return {c:null,nat:d}}
 /* no plus: local formats */
 if(cur[2]==='998'&&d.length<=9)return {c:cur,nat:d};
 if(d.indexOf('998')===0&&d.length>=10)return {c:byIso('UZ'),nat:d.slice(3)};
 if((cur[2]==='7')&&d.length===11&&(d.charAt(0)==='8'||d.charAt(0)==='7'))return {c:cur,nat:d.slice(1)};
 if(d.length>max(cur)){var c2=detect(d,cur);if(c2)return {c:c2,nat:d.slice(c2[2].length)}}
 return {c:cur,nat:d}}
function fix(p){var c=p.c,n=p.nat,m=max(c);if(n.length<=m)return p;
 if(n.indexOf(c[2])===0&&n.length-c[2].length<=m+1)return {c:c,nat:n.slice(c[2].length)};
 if(n.length===11&&n.charAt(0)==='8')return {c:(c[2]==='7'?c:byIso('RU')),nat:n.slice(1)};
 var c2=detect(n,null);if(c2&&n.length-c2[2].length>=Math.min(max(c2),9)-1)return {c:c2,nat:n.slice(c2[2].length)};return p}
function fmt(p){if(!p.c)return '+'+p.nat;var n=p.nat.slice(0,Math.max(max(p.c),15-p.c[2].length));return '+'+p.c[2]+(n?' '+group(n,p.c[3]):' ')}
function normalize(raw){var p=parse(raw,byIso(guess()));return p.nat?fmt(p).trim():''}
function valid(raw){var p=parse(raw);var all=(p.c?p.c[2]:'')+p.nat;return all.length>=10&&all.length<=15&&(!p.c||p.nat.length>=Math.min(max(p.c),9)-1)}
var css=document.createElement('style');css.textContent=
 '.nvp{position:relative;display:block;width:100%}.nvp input{padding-left:58px!important;width:100%}'+
 '.nvp-f{position:absolute;left:1px;top:1px;bottom:1px;width:52px;display:flex;align-items:center;justify-content:center;gap:2px;font-size:19px;line-height:1;border-right:1px solid rgba(0,0,0,.08);pointer-events:none;border-radius:inherit}'+
 '.nvp-f:after{content:"";width:0;height:0;border-left:4px solid transparent;border-right:4px solid transparent;border-top:5px solid #888;margin-left:3px}'+
 '.nvp select{position:absolute;left:0;top:0;bottom:0;width:54px;opacity:0;cursor:pointer;font-size:16px;z-index:2}';
document.head.appendChild(css);
function attach(inp){if(!inp||inp.__nvp||inp.type!=='tel')return;inp.__nvp=1;
 var cur=byIso(guess()),p0=parse(inp.value,cur);if(p0.c)cur=p0.c;
 var w=document.createElement('span');w.className='nvp';inp.parentNode.insertBefore(w,inp);w.appendChild(inp);
 var f=document.createElement('span');f.className='nvp-f';f.setAttribute('aria-hidden','true');
 var sel=document.createElement('select');sel.setAttribute('aria-label',L==='en'?'Country code':L==='uz'?'Mamlakat kodi':'Код страны');
 sel.innerHTML=C.map(function(c){return '<option value="'+c[0]+'">'+c[1]+' '+c[NI]+' +'+c[2]+'</option>'}).join('');
 w.insertBefore(f,inp);w.insertBefore(sel,inp);
 inp.setAttribute('placeholder','+'+cur[2]+' '+group('0'.repeat(max(cur)).replace(/0/g,'0'),cur[3]));
 function show(c){cur=c;f.textContent=c[1];sel.value=c[0];inp.setAttribute('placeholder','+'+c[2]+' '+group('000000000000000'.slice(0,max(c)),c[3]))}
 show(cur);if(inp.value)inp.value=fmt(p0.c?p0:{c:cur,nat:p0.nat});
 sel.addEventListener('change',function(){var p=parse(inp.value,cur);show(byIso(sel.value));inp.value=fmt({c:cur,nat:p.nat});inp.focus();try{inp.setSelectionRange(inp.value.length,inp.value.length)}catch(e){}});
 inp.addEventListener('focus',function(){if(!inp.value.trim()){inp.value='+'+cur[2]+' ';setTimeout(function(){try{inp.setSelectionRange(inp.value.length,inp.value.length)}catch(e){}},0)}});
 inp.addEventListener('input',function(e){var v=inp.value;if(e&&e.inputType&&e.inputType.indexOf('delete')===0&&!/\d/.test(v.replace('+'+cur[2],'')))return;
  var p=parse(v,cur);if(p.c&&p.c!==cur)show(p.c);var nv=p.c?fmt(p):v.replace(/[^+\d ]/g,'');if(nv!==v){inp.value=nv;try{inp.setSelectionRange(nv.length,nv.length)}catch(_){}}
  inp.setCustomValidity('')});
 inp.addEventListener('blur',function(){var t=inp.value.replace(/\D/g,'');if(!t||t===cur[2]){inp.value='';return}var p=parse(inp.value,cur);inp.value=fmt(p).trim();
  inp.setCustomValidity(valid(inp.value)?'':(L==='en'?'Enter the full number with country code':L==='uz'?"Raqamni mamlakat kodi bilan to'liq kiriting":'Введите номер полностью, с кодом страны'))})}
function scan(root){[].forEach.call((root||document).querySelectorAll('input[type="tel"]'),attach)}
window.NV_PHONE={attach:attach,scan:scan,normalize:normalize,valid:valid};
if(document.readyState!=='loading')scan();else document.addEventListener('DOMContentLoaded',function(){scan()});
try{new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(n.nodeType===1){if(n.matches&&n.matches('input[type="tel"]'))attach(n);else if(n.querySelector)scan(n)}})})}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
})();

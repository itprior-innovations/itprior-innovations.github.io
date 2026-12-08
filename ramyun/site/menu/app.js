(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
var M=window.MENU,picks={},cur=null;
var num=function(p){var m=String(p).match(/\d[\d,]*/);return m?parseInt(m[0].replace(/,/g,''),10):0};
var money=function(n){return '\u20b9'+n};
/* currency follows language: approx demo rates, 1 INR = value shown (Dec 2026) */
var EUR=['EUR',0.010];
var CUR={bn:['BDT',1.35],ur:['PKR',3.1],ne:['NPR',1.6],si:['LKR',3.4],sd:['PKR',3.1],af:['ZAR',0.20],sq:['ALL',0.98],am:['ETB',1.55],ar:['AED',0.042],hy:['AMD',4.3],az:['AZN',0.019],eu:EUR,be:['BYN',0.036],bs:['BAM',0.020],bg:['BGN',0.020],my:['MMK',23],ca:EUR,ceb:['PHP',0.66],'zh-CN':['CNY',0.080],'zh-TW':['TWD',0.35],co:EUR,hr:EUR,cs:['CZK',0.25],da:['DKK',0.075],nl:EUR,eo:EUR,et:EUR,fi:EUR,fr:EUR,fy:EUR,gl:EUR,ka:['GEL',0.030],de:EUR,el:EUR,ht:['HTG',1.45],ha:['NGN',17],haw:['USD',0.011],iw:['ILS',0.039],hmn:['USD',0.011],hu:['HUF',3.9],is:['ISK',1.4],ig:['NGN',17],id:['IDR',190],ga:EUR,it:EUR,ja:['JPY',1.75],jw:['IDR',190],kk:['KZT',5.6],km:['KHR',45],rw:['RWF',16],ko:['KRW',16],ku:['TRY',0.48],ky:['KGS',0.96],lo:['LAK',240],la:EUR,lv:EUR,lt:EUR,lb:EUR,mk:['MKD',0.60],mg:['MGA',50],ms:['MYR',0.050],mt:EUR,mi:['NZD',0.019],mn:['MNT',38],no:['NOK',0.115],ny:['MWK',19],ps:['AFN',0.75],fa:['IRR',500],pl:['PLN',0.042],pt:['BRL',0.060],ro:['RON',0.050],ru:['RUB',0.90],sm:['WST',0.031],gd:['GBP',0.0088],sr:['RSD',1.15],st:['ZAR',0.20],sn:['USD',0.011],sk:EUR,sl:EUR,so:['SOS',6.4],es:['MXN',0.21],su:['IDR',190],sw:['KES',1.45],sv:['SEK',0.115],tl:['PHP',0.66],tg:['TJS',0.105],tt:['RUB',0.90],th:['THB',0.38],tr:['TRY',0.48],tk:['TMT',0.039],uk:['UAH',0.46],ug:['CNY',0.080],uz:['UZS',135],vi:['VND',300],cy:['GBP',0.0088],xh:['ZAR',0.20],yi:['ILS',0.039],yo:['NGN',17],zu:['ZAR',0.20]};
var cc=null;
var fm=function(n){return '\u20b9'+n.toLocaleString('en-IN')};
var fx=function(n){if(!cc)return fm(n);return cc[0]+' '+Math.round(n*cc[1]).toLocaleString('en-US')};
var dual=function(t){return cc?fx(t)+' \u00b7 '+fm(t):fm(t)};
function reprice(){document.querySelectorAll('.it').forEach(function(el){var c=M.filter(function(x){return x.id===el.dataset.c})[0];var it=c.items[+el.dataset.i];var pr=el.querySelector('.pr');if(pr)pr.textContent=fx(num(it.p))});if(cur){var dp=document.getElementById('dPrice');if(dp)dp.textContent=fx(num(cur.p))}}
window.__curSet=function(c){cc=CUR[c]||null;reprice();paint();var dr=document.getElementById('drawer');if(dr&&!dr.hidden)drawer()};

var heart='<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z"/></svg>';
var list=$('#list'),tabs=$('#tabs');
function vmark(it){return it.v===2?'<i class="vg"></i><i class="vg nv d2"></i>':it.v===0?'<i class="vg nv"></i>':'<i class="vg"></i>'}
var VI_LEAF='<svg viewBox="0 0 24 24"><path d="M12 3C7 7 4.5 11 4.5 15.5A7.5 7.5 0 0 0 12 23a7.5 7.5 0 0 0 7.5-7.5C19.5 11 17 7 12 3z" fill="#2e9e4f"/><path d="M12 8v11" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>';
var VI_DRUM='<svg viewBox="0 0 24 24"><path d="M14.8 2.8a6 6 0 0 0-6.2 7.3l-5.2 5.2a2.4 2.4 0 1 0 1.4 1.4 2.4 2.4 0 1 0 3.4-2.2l5-5A6 6 0 1 0 14.8 2.8z" fill="#e5252b"/></svg>';
function vicon(it){return '<span class="vi" aria-hidden="true">'+(it.v===1?VI_LEAF:VI_DRUM)+'</span>'}
var vf='all';
M.forEach(function(c){
  var b=document.createElement('button');b.textContent=c.title.replace(/ FUSION| RAMEN/g,'').trim()||c.title;b.dataset.id=c.id;tabs.appendChild(b);
  var s=document.createElement('section');s.className='sec';s.id=c.id;
  var h='<h2>'+c.title+'</h2>'+(c.blurb?'<p class="bl">'+c.blurb+'</p>':'')+'<div class="items">';
  c.items.forEach(function(it,i){
    h+='<div class="it'+(it.img?'':' noimg')+'" role="button" tabindex="0" data-c="'+c.id+'" data-i="'+i+'">'+
      (it.img?'<span class="im"><img loading="eager" decoding="async" src="'+it.img+'?v=14" alt="'+it.n.replace(/"/g,'')+'">'+vmark(it)+'</span>':'')+
      '<span class="tx"><div class="nr"><div class="nm">'+vicon(it)+it.n+(it.star?'<span class="st">&#9733;</span>':'')+'</div><div class="pr">'+it.p+'</div></div>'+(it.d?'<div class="ds">'+it.d+'</div>':'')+'</span>'+
      '<button class="hb" aria-label="Add to my picks">'+heart+'</button></div>';
  });
  h+='</div>'+(c.note?'<p class="note">'+c.note+'</p>':'');
  s.innerHTML=h;list.appendChild(s);
});
function find(e){var el=e.target.closest('.it');if(!el)return null;var c=M.filter(function(x){return x.id===el.dataset.c})[0];return {el:el,c:c,it:c.items[+el.dataset.i]}}
function paint(){
  var n=0,t=0;Object.keys(picks).forEach(function(k){n+=picks[k].q;t+=picks[k].q*num(picks[k].p)});
  $('#bar').hidden=!n;$('#barN').textContent=n;$('#barT').textContent=fx(t);
  document.querySelectorAll('.it').forEach(function(el){var c=M.filter(function(x){return x.id===el.dataset.c})[0];var it=c.items[+el.dataset.i];el.querySelector('.hb').classList.toggle('on',!!picks[it.n])});
  if(cur){var d=$('#dHeart');d.classList.toggle('on',!!picks[cur.n]);d.querySelector('span').textContent=picks[cur.n]?'In my picks':'Add to my picks'}
}
function toggle(it){if(picks[it.n])delete picks[it.n];else picks[it.n]={q:1,p:it.p};paint()}
list.addEventListener('click',function(e){var f=find(e);if(!f)return;if(e.target.closest('.hb')){toggle(f.it);return}openDish(f.c,f.it)});
function openDish(c,it){cur=it;$('#dImg').innerHTML=it.img?'<img src="'+it.img+'?v=14" alt="">':'';$('#dCat').textContent=c.title;var dn=$('#dName');dn.innerHTML=vmark(it);dn.appendChild(document.createTextNode(it.n));$('#dDesc').textContent=it.d||c.blurb;$('#dPrice').textContent=fx(num(it.p));$('#dish').hidden=false;$('#bg').hidden=false;paint()}
$('#dHeart').addEventListener('click',function(){toggle(cur)});
function closeAll(){$('#dish').hidden=true;$('#drawer').hidden=true;$('#bg').hidden=true;cur=null}
document.addEventListener('click',function(e){var w=e.target.closest('#waSend');if(w){e.preventDefault();var u=w.getAttribute('href');if(u&&u!=='#'){var a=window.open(u,'_blank');if(!a)location.href=u}return}if(e.target.closest('[data-close]')||e.target.id==='bg')closeAll()});
addEventListener('keydown',function(e){if(e.key==='Escape')closeAll()});
function findIt(k){for(var ci=0;ci<MENU.length;ci++){var f=MENU[ci].items.find(function(x){return x.n===k});if(f)return f}return null}
function drawer(){var ul=$('#pl');ul.innerHTML='';var t=0;Object.keys(picks).forEach(function(k){var p=picks[k];t+=p.q*num(p.p);var li=document.createElement('li');var _it=findIt(k),_th=_it&&_it.img?'<span class="th"><img src="'+_it.img+'?v=14" alt="" loading="eager">'+vmark(_it)+'</span>':'';li.innerHTML=_th+'<span class="n">'+k+'</span><span class="q"><button data-k="'+k+'" data-d="-1" aria-label="Less">&minus;</button><b>'+p.q+'</b><button data-k="'+k+'" data-d="1" aria-label="More">+</button></span><em>'+fx(p.q*num(p.p))+'</em>';ul.appendChild(li)});$('#tot').textContent=dual(t);
  var lines=['Hi Ramyun! My picks:'];Object.keys(picks).forEach(function(k){var p=picks[k];lines.push('- '+p.q+' x '+k+' ('+money(p.q*num(p.p))+')')});
  lines.push('Total: '+money(t));lines.push('(sent from the Ramyun QR menu demo)');
  $('#waSend').href='https://wa.me/919876543210?text='+encodeURIComponent(lines.join('\n'));paint()}

$('#bar').addEventListener('click',function(){drawer();$('#drawer').hidden=false;$('#bg').hidden=false});
$('#pl').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var p=picks[b.dataset.k];p.q+=+b.dataset.d;if(p.q<1)delete picks[b.dataset.k];if(!Object.keys(picks).length)closeAll();drawer()});
$('#clr').addEventListener('click',function(){picks={};closeAll();paint()});

/* grid / list view toggle */
var vt=$('#viewTgl');
function setView(g){document.body.classList.toggle('g',g);vt.innerHTML=g?'<svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="4.5" cy="18" r="1.2" fill="currentColor" stroke="none"/></svg>':'<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>';vt.setAttribute('aria-label',g?'List view':'Grid view');try{localStorage.setItem('rview',g?'g':'l')}catch(e){}}
vt.addEventListener('click',function(){setView(!document.body.classList.contains('g'))});
try{setView(true);if(0)vt.innerHTML='<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>'}catch(e){vt.innerHTML='<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>'}
/* veg filter */
$('#vfbar').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;vf=b.dataset.vf;
  [].forEach.call($('#vfbar').querySelectorAll('button'),function(x){x.classList.toggle('on',x===b)});
  filt($('#q').value)});
/* tabs + header hide */
function centerTab(b){var tr=tabs.getBoundingClientRect(),br=b.getBoundingClientRect();tabs.scrollTo({left:Math.max(0,tabs.scrollLeft+(br.left-tr.left)-(tr.width-br.width)/2),behavior:'smooth'})}
var lock=0;tabs.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var t=document.getElementById(b.dataset.id);if(!t||t.style.display==='none')return;lock=Infinity;[].forEach.call(tabs.children,function(x){x.classList.toggle('on',x===b)});centerTab(b);t.scrollIntoView({behavior:'smooth'});});['wheel','touchstart','keydown','mousedown'].forEach(function(ev){addEventListener(ev,function(e){if(lock&&!(e.target.closest&&e.target.closest('#tabs')))lock=0},{passive:true})});
var secs=[].slice.call(document.querySelectorAll('.sec')),top=$('#top'),last=0;
function onS(){if(lock)return;var y=scrollY;top.classList.toggle('hide',y>last&&y>140);last=y;var vs=secs.filter(function(s){return s.style.display!=='none'});if(!vs.length)return;var cur=vs[0];vs.forEach(function(s){if(s.getBoundingClientRect().top<=170)cur=s});if(innerHeight+scrollY>=document.documentElement.scrollHeight-6)cur=vs[vs.length-1];[].forEach.call(tabs.children,function(b){var on=b.dataset.id===cur.id;if(on&&!b.classList.contains('on'))centerTab(b);b.classList.toggle('on',on)})}
addEventListener('scroll',function(){requestAnimationFrame(onS)},{passive:true});onS();
/* search */
$('#srchBtn').addEventListener('click',function(){var s=$('#search');s.hidden=!s.hidden;if(!s.hidden)$('#q').focus();else{$('#q').value='';filt('')}});
$('#qx').addEventListener('click',function(){$('#q').value='';$('#search').hidden=true;filt('')});
var nores=null,lastQ='';
function filt(v){v=(v||'').trim().toLowerCase();var shown=0;
  document.querySelectorAll('.it').forEach(function(el){var c=M.filter(function(x){return x.id===el.dataset.c})[0];var it=c.items[+el.dataset.i];var n=it.n.toLowerCase();
    var ok=(!v||n.indexOf(v)>-1)&&(vf==='all'||(vf==='veg'?it.v>0:it.v!==1));
    el.style.display=ok?'':'none';if(ok)shown++});
  secs.forEach(function(s){var vis=[].some.call(s.querySelectorAll('.it'),function(e){return e.style.display!=='none'});s.style.display=vis?'':'none';var tb=[].filter.call(tabs.children,function(b){return b.dataset.id===s.id})[0];if(tb)tb.style.display=vis?'':'none'});onS();
  if(!nores){nores=document.createElement('p');nores.className='nores';nores.hidden=true;list.appendChild(nores)}
  nores.hidden=shown>0;nores.textContent=shown?'':'No dishes match. Try another name, or the other veg filter.';
  var sn=$('#srchN'),act=v||vf!=='all';sn.hidden=!act;
  if(act)sn.textContent=shown+'/98';
  if(v&&!lastQ&&shown){var f=document.querySelector('.it:not([style*="none"])');if(f)f.scrollIntoView({block:'start'})}
  lastQ=v}
$('#q').addEventListener('input',function(){filt(this.value)});
/* music: in-house ramen lofi loop (no attribution required). Previously "Senbazuru" Kevin MacLeod (CC BY 4.0, incompetech.com). On by default: tries audible autoplay, falls back to muted autoplay, unmutes on first touch/scroll/click/keypress anywhere. Shared sessionStorage key keeps the choice across site and menu. */
var a=document.createElement('audio');a.innerHTML='<source src="assets/audio/ramen-lofi-loop.m4a?v=5" type="audio/mp4"><source src="assets/audio/ramen-lofi-loop.mp3?v=5" type="audio/mpeg">';window.__bgm=a;a.loop=true;a.volume=.5;a.preload='auto';
var want=sessionStorage.getItem('ramyun-sound')!=='off',sb=$('#snd');
function pt(on){sb.classList.toggle('on',on)}
a.addEventListener('play',function(){pt(!a.muted)});
a.addEventListener('playing',function(){pt(!a.muted)});
a.addEventListener('pause',function(){pt(false)});
a.addEventListener('error',function(){pt(false)});
function tp(){var r=a.play();return (r&&r.catch)?r:Promise.resolve()}
pt(false);
if(want){a.muted=false;tp().catch(function(){a.muted=true;tp().catch(function(){});pt(false)})}
var ev=['pointerdown','touchstart','keydown','wheel','scroll','click'];
function un(e){if(e&&e.target&&e.target.closest&&e.target.closest('#snd'))return;if(!want)return;if(!a.muted&&!a.paused)return;a.muted=false;if(a.paused)tp().catch(function(){});else pt(true)}
ev.forEach(function(x){addEventListener(x,un,{capture:true,passive:true})});
sb.addEventListener('click',function(e){e.stopPropagation();if(want){want=false;sessionStorage.setItem('ramyun-sound','off');a.pause();pt(false)}else{want=true;sessionStorage.setItem('ramyun-sound','on');a.muted=false;tp().catch(function(){pt(false)})}});
document.addEventListener('visibilitychange',function(){if(document.hidden)a.pause();else if(want)tp().catch(function(){})});
})();/* wishlist fly animation */
(function(){var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function fly(src,rect){var bar=document.querySelector('.picks-bar');if(!bar||!rect)return;
 setTimeout(function(){var br=bar.getBoundingClientRect();if(!br.width)return;
  var s=Math.min(70,Math.max(44,rect.width*.6));var el=document.createElement('div');el.className='flyc';
  el.style.cssText='left:'+(rect.left+rect.width/2-s/2)+'px;top:'+(rect.top+rect.height/2-s/2)+'px;width:'+s+'px;height:'+s+'px;'+(src?'background-image:url("'+src+'")':'');
  document.body.appendChild(el);var tx=br.left+Math.min(60,br.width/2)-(rect.left+rect.width/2),ty=br.top+br.height/2-(rect.top+rect.height/2);
  var a=el.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+tx*.5+'px,'+(ty*.5-60)+'px) scale(.8)',opacity:1,offset:.45},{transform:'translate('+tx+'px,'+ty+'px) scale(.2)',opacity:.4}],{duration:700,easing:'cubic-bezier(.5,0,.3,1)'});
  a.onfinish=function(){el.remove();bar.classList.remove('bump');void bar.offsetWidth;bar.classList.add('bump');setTimeout(function(){bar.classList.remove('bump')},500)};
 },60)}
document.addEventListener('click',function(e){var h=e.target.closest('.hb,#dHeart');if(!h)return;
 var was=h.classList.contains('on');
 setTimeout(function(){if(!h.classList.contains('on')||was)return;
  h.classList.remove('pop');void h.offsetWidth;h.classList.add('pop');
  if(rm)return;var card=h.closest('.it'),img=card?card.querySelector('.im img'):document.querySelector('.dimg img');
  var r=img?img.getBoundingClientRect():h.getBoundingClientRect();
  if(h.id==='dHeart'){r=h.getBoundingClientRect()}
  fly(img&&(img.currentSrc||img.src),r)},0)},true)})();

/* language selector (free Google Website Translator behind our own UI) */
(function(){
var L=[['te','Telugu','తెలుగు'],['hi','Hindi','हिन्दी'],['ta','Tamil','தமிழ்'],['kn','Kannada','ಕನ್ನಡ'],['ml','Malayalam','മലയാളം'],['mr','Marathi','मराठी'],['bn','Bengali','বাংলা'],['gu','Gujarati','ગુજરાતી'],['pa','Punjabi','ਪੰਜਾਬੀ'],['ur','Urdu','اردو'],['or','Odia','ଓଡ଼ିଆ'],['ne','Nepali','नेपाली'],['si','Sinhala','සිංහල'],['sd','Sindhi','سنڌي'],
['en','English','English'],['af','Afrikaans','Afrikaans'],['sq','Albanian','Shqip'],['am','Amharic','አማርኛ'],['ar','Arabic','العربية'],['hy','Armenian','Հայերեն'],['az','Azerbaijani','Azərbaycan'],['eu','Basque','Euskara'],['be','Belarusian','Беларуская'],['bs','Bosnian','Bosanski'],['bg','Bulgarian','Български'],['my','Burmese','မြန်မာ'],['ca','Catalan','Català'],['ceb','Cebuano','Cebuano'],['zh-CN','Chinese (Simplified)','简体中文'],['zh-TW','Chinese (Traditional)','繁體中文'],['co','Corsican','Corsu'],['hr','Croatian','Hrvatski'],['cs','Czech','Čeština'],['da','Danish','Dansk'],['nl','Dutch','Nederlands'],['eo','Esperanto','Esperanto'],['et','Estonian','Eesti'],['fi','Finnish','Suomi'],['fr','French','Français'],['fy','Frisian','Frysk'],['gl','Galician','Galego'],['ka','Georgian','ქართული'],['de','German','Deutsch'],['el','Greek','Ελληνικά'],['ht','Haitian Creole','Kreyòl'],['ha','Hausa','Hausa'],['haw','Hawaiian','ʻŌlelo Hawaiʻi'],['iw','Hebrew','עברית'],['hmn','Hmong','Hmoob'],['hu','Hungarian','Magyar'],['is','Icelandic','Íslenska'],['ig','Igbo','Igbo'],['id','Indonesian','Bahasa Indonesia'],['ga','Irish','Gaeilge'],['it','Italian','Italiano'],['ja','Japanese','日本語'],['jw','Javanese','Basa Jawa'],['kk','Kazakh','Қазақша'],['km','Khmer','ខ្មែរ'],['rw','Kinyarwanda','Kinyarwanda'],['ko','Korean','한국어'],['ku','Kurdish','Kurdî'],['ky','Kyrgyz','Кыргызча'],['lo','Lao','ລາວ'],['la','Latin','Latina'],['lv','Latvian','Latviešu'],['lt','Lithuanian','Lietuvių'],['lb','Luxembourgish','Lëtzebuergesch'],['mk','Macedonian','Македонски'],['mg','Malagasy','Malagasy'],['ms','Malay','Bahasa Melayu'],['mt','Maltese','Malti'],['mi','Maori','Māori'],['mn','Mongolian','Монгол'],['no','Norwegian','Norsk'],['ny','Nyanja','Chichewa'],['ps','Pashto','پښتو'],['fa','Persian','فارسی'],['pl','Polish','Polski'],['pt','Portuguese','Português'],['ro','Romanian','Română'],['ru','Russian','Русский'],['sm','Samoan','Gagana Samoa'],['gd','Scots Gaelic','Gàidhlig'],['sr','Serbian','Српски'],['st','Sesotho','Sesotho'],['sn','Shona','Shona'],['sk','Slovak','Slovenčina'],['sl','Slovenian','Slovenščina'],['so','Somali','Soomaali'],['es','Spanish','Español'],['su','Sundanese','Basa Sunda'],['sw','Swahili','Kiswahili'],['sv','Swedish','Svenska'],['tl','Filipino','Filipino'],['tg','Tajik','Тоҷикӣ'],['tt','Tatar','Татарча'],['th','Thai','ไทย'],['tr','Turkish','Türkçe'],['tk','Turkmen','Türkmen'],['uk','Ukrainian','Українська'],['ug','Uyghur','ئۇيغۇرچە'],['uz','Uzbek','Oʻzbek'],['vi','Vietnamese','Tiếng Việt'],['cy','Welsh','Cymraeg'],['xh','Xhosa','isiXhosa'],['yi','Yiddish','ייִדיש'],['yo','Yoruba','Yorùbá'],['zu','Zulu','isiZulu']];
var top=document.getElementById('top');if(!top)return;
var code=function(c){return c.toUpperCase()};
if(localStorage.getItem('langV')!=='3'){localStorage.removeItem('lang');localStorage.setItem('langV','3');document.cookie='googtrans=;path=/;expires=Thu, 01 Jan 1970 00:00:00 GMT';document.cookie='googtrans=;path=/;domain='+location.hostname+';expires=Thu, 01 Jan 1970 00:00:00 GMT'}
var cur='en';
var bl=(navigator.language||'en').split('-')[0].toLowerCase();var AUTO=['te','hi','ta','kn','ml','mr','bn','gu','pa','ur','or'];if(AUTO.indexOf(bl)>=0){cur=bl}
var btn=document.createElement('button');btn.className='ib lgBtn';btn.id='langBtn';btn.setAttribute('aria-label','Language');btn.setAttribute('aria-haspopup','listbox');btn.setAttribute('aria-expanded','false');
btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/></svg><span class="lgc"></span>';
var anchor=top.querySelector('.ig-d')||top.querySelector('.snd');top.insertBefore(btn,anchor||top.firstChild.nextSibling);
var pn=document.createElement('div');pn.id='langPanel';pn.className='notranslate';pn.setAttribute('translate','no');pn.hidden=true;
pn.innerHTML='<div class="lgs"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg><input id="langQ" type="search" placeholder="Search language" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Search language"></div><ul id="langList" role="listbox"></ul><div class="lgn" id="langNote"></div>';
document.body.appendChild(pn);
var ul=pn.querySelector('#langList'),q=pn.querySelector('#langQ'),note=pn.querySelector('#langNote');
function setLabel(){btn.querySelector('.lgc').textContent=code(cur)}
function render(f){f=(f||'').trim().toLowerCase();ul.innerHTML='';var n=0;var arr=L.filter(function(l){return !f||(l[1]+' '+l[2]+' '+l[0]).toLowerCase().indexOf(f)>=0});if(f)arr.sort(function(x,y){var sx=(x[1].toLowerCase().indexOf(f)===0||x[0].toLowerCase().indexOf(f)===0||x[2].toLowerCase().indexOf(f)===0)?0:1,sy=(y[1].toLowerCase().indexOf(f)===0||y[0].toLowerCase().indexOf(f)===0||y[2].toLowerCase().indexOf(f)===0)?0:1;return sx-sy});arr.forEach(function(l){n++;var li=document.createElement('li');li.setAttribute('role','option');li.dataset.c=l[0];if(l[0]===cur)li.className='on',li.setAttribute('aria-selected','true');li.innerHTML='<b>'+code(l[0])+'</b><span>'+l[2]+'</span><em>'+l[1]+'</em>';ul.appendChild(li)});if(!n){ul.innerHTML='<li class="none">No language found</li>'}}
function open(o){pn.hidden=!o;btn.setAttribute('aria-expanded',o);btn.classList.toggle('on',o);if(o){q.value='';render('');note.textContent='Auto-translated. Dish names may vary.';setTimeout(function(){try{q.focus({preventScroll:true})}catch(_){}},50);var on=ul.querySelector('.on');if(on)ul.scrollTop=Math.max(0,on.offsetTop-80)}}
btn.addEventListener('click',function(e){e.stopPropagation();open(pn.hidden)});
q.addEventListener('input',function(){render(q.value)});
pn.addEventListener('click',function(e){e.stopPropagation();var li=e.target.closest('li[data-c]');if(li)pick(li.dataset.c)});
document.addEventListener('click',function(e){if(!pn.hidden&&!pn.contains(e.target))open(false)});
addEventListener('keydown',function(e){if(e.key==='Escape'&&!pn.hidden)open(false)});
// translation engine: Google Website Translator, hidden; we drive it from our own UI
var ready=false,pending=null;
function setCookie(v){var d=location.hostname;document.cookie='googtrans='+v+';path=/';document.cookie='googtrans='+v+';path=/;domain='+d}
function clearCookie(){document.cookie='googtrans=;path=/;expires=Thu, 01 Jan 1970 00:00:00 GMT';document.cookie='googtrans=;path=/;domain='+location.hostname+';expires=Thu, 01 Jan 1970 00:00:00 GMT'}
function loadEngine(cb){if(window.google&&google.translate&&ready)return cb();pending=cb;if(document.getElementById('gtEl'))return;var h=document.createElement('div');h.id='gtEl';h.className='notranslate';document.body.appendChild(h);
 window.gtInit=function(){new google.translate.TranslateElement({pageLanguage:'en',autoDisplay:false,layout:0},'gtEl');var t=0,iv=setInterval(function(){var s=document.querySelector('select.goog-te-combo');if(s||++t>60){clearInterval(iv);ready=!!s;if(pending)pending()}},100)};
 var s=document.createElement('script');s.src='https://translate.google.com/translate_a/element.js?cb=gtInit';s.async=true;s.onerror=function(){note.textContent='Translation is unavailable right now.'};document.head.appendChild(s)}
function apply(c){var s=document.querySelector('select.goog-te-combo');if(!s){note.textContent='Translation is unavailable right now.';return}s.value=c;s.dispatchEvent(new Event('change'))}
function pick(c){window.__curSet&&window.__curSet(c);cur=c;setLabel();render(q.value);open(false);
 if(c==='en'){clearCookie();document.documentElement.classList.remove('translated');if(ready){location.reload()}else location.reload();return}
 setCookie('/en/'+c);document.documentElement.setAttribute('lang',c);loadEngine(function(){apply(c)})}
setLabel();
if(cur!=='en'){setCookie('/en/'+cur);window.__curSet&&window.__curSet(cur);loadEngine(function(){apply(cur)})}
})();

/* sticky stack: measured offsets, forced header hide on nav, image retry */
(function(){var r=document.documentElement,H=document.getElementById('top'),F=document.getElementById('vfbar'),T=document.getElementById('tabs');
function vars(){if(!H||!F||!T)return;r.style.setProperty('--hh',H.offsetHeight+'px');r.style.setProperty('--vh',F.offsetHeight+'px');r.style.setProperty('--th',T.offsetHeight+'px')}
vars();addEventListener('resize',vars);addEventListener('load',vars);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(vars);setTimeout(vars,600);
if(T)T.addEventListener('click',function(e){if(e.target.closest('button')&&H)H.classList.add('hide')},true);
document.addEventListener('error',function(e){var i=e.target;if(!i||i.tagName!=='IMG'||!i.closest('.it .im'))return;
 if(!i.dataset.retry){i.dataset.retry='1';var s=i.getAttribute('src').replace(/[?&]r=\d+/,'');i.src=s+(s.indexOf('?')>0?'&':'?')+'r='+Date.now();return}
 var im=i.closest('.im'),nm=i.closest('.it').querySelector('.nm');im.classList.add('ph');i.remove();if(nm&&!im.querySelector('.phn')){var d=document.createElement('div');d.className='phn';d.textContent=nm.textContent.replace('\u2605','').trim();im.appendChild(d)}},true);
})();

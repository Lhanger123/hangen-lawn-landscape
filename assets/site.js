
(function(){
 var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 var bar=document.getElementById('progress'),header=document.querySelector('header.site'),ticking=false;
 function onScroll(){var m=document.documentElement.scrollHeight-innerHeight;if(bar)bar.style.width=(m>0?scrollY/m*100:0)+'%';if(header)header.classList.toggle('scrolled',scrollY>8);var sc=document.querySelector('.hero-scene');if(sc&&!reduce&&scrollY<innerHeight*1.2)sc.style.translate='0 '+(scrollY*0.10)+'px';ticking=false}
 addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();
 var mb=document.getElementById('menuBtn'),nl=document.getElementById('navLinks');
 if(mb){mb.addEventListener('click',function(){var o=nl.classList.toggle('open');mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Close menu':'Open menu')});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nl.classList.contains('open')){nl.classList.remove('open');mb.setAttribute('aria-expanded','false');mb.setAttribute('aria-label','Open menu');mb.focus()}});}
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
 document.querySelectorAll('.reveal').forEach(function(el,i){el.style.transitionDelay=Math.min((i%3)*90,270)+'ms';io.observe(el)});
 document.querySelectorAll('.faq-q').forEach(function(b){b.addEventListener('click',function(){var it=b.parentElement,o=it.classList.toggle('open');b.setAttribute('aria-expanded',o)})});
 /* seasons hero */
 var hero=document.getElementById('heroSec');
 if(hero){
   var seasons=['spring','summer','fall','winter'],cur='fall',timer=null;
   function set(s,user){cur=s;hero.setAttribute('data-season',s);document.querySelectorAll('[data-season-btn]').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-season-btn')===s)});spawn()}
   function spawn(){if(reduce)return;var host=hero.querySelector('.hero-scene');if(!host)return;host.querySelectorAll('.particle').forEach(function(p){p.remove()});var colors={spring:'#BFE3A8',summer:'#A8D97C',fall:'#E8A34D',winter:'#FFFFFF'};for(var i=0;i<14;i++){var p=document.createElement('span');p.className='particle';var sz=4+Math.random()*6;p.style.cssText='left:'+(Math.random()*98)+'%;top:'+(48+Math.random()*34)+'%;width:'+sz+'px;height:'+sz+'px;background:'+colors[cur]+';animation-duration:'+(6+Math.random()*7)+'s;animation-delay:'+(-Math.random()*8)+'s';host.appendChild(p)}}
   document.querySelectorAll('[data-season-btn]').forEach(function(b){b.addEventListener('click',function(){set(b.getAttribute('data-season-btn'),true);restart()})});
   function restart(){if(timer)clearInterval(timer);if(!reduce)timer=setInterval(function(){set(seasons[(seasons.indexOf(cur)+1)%4],false)},7000)}
   set('fall',false);restart();
   hero.addEventListener('mouseenter',function(){if(timer)clearInterval(timer)});hero.addEventListener('mouseleave',restart);
 }
 /* article TOC */
 var toc=document.getElementById('toc');
 if(toc){var hs=document.querySelectorAll('article.post h2');var ol=document.createElement('ol');hs.forEach(function(h,i){if(!h.id)h.id='sec-'+i;var li=document.createElement('li');var a=document.createElement('a');a.href='#'+h.id;a.textContent=h.textContent;li.appendChild(a);ol.appendChild(li)});if(hs.length)toc.appendChild(ol);else toc.style.display='none'}
 /* gallery filter */
 document.querySelectorAll('[data-filter]').forEach(function(b){b.addEventListener('click',function(){
   document.querySelectorAll('[data-filter]').forEach(function(x){x.setAttribute('aria-pressed','false')});b.setAttribute('aria-pressed','true');
   var f=b.getAttribute('data-filter');
   document.querySelectorAll('[data-tile-cat]').forEach(function(tile){tile.style.display=(f==='all'||tile.getAttribute('data-tile-cat')===f)?'':'none'});
 })});
 /* lightbox */
 var lb=document.getElementById('lb');
 if(lb){var lbImg=document.getElementById('lbImg'),lbCap=document.getElementById('lbCap'),items=[],cur=0,opener=null;
  function visibleItems(){return items.filter(function(it){return it.tile.style.display!=='none'})}
  function show(it){cur=items.indexOf(it);lbImg.src=it.full;lbImg.alt=it.alt;lbCap.textContent=it.cap;var c=document.getElementById('lbCount');if(c)c.textContent=(cur+1)+' of '+items.length}
  function step(d){var v=visibleItems();if(!v.length)return;var i=v.indexOf(items[cur]);show(v[(i+d+v.length)%v.length])}
  document.querySelectorAll('.tile>button').forEach(function(btn){var tile=btn.closest('.tile');var it={tile:tile,full:btn.getAttribute('data-full'),alt:btn.getAttribute('data-alt'),cap:btn.getAttribute('data-cap')};items.push(it);btn.addEventListener('click',function(){opener=btn;show(it);lb.hidden=false;document.getElementById('lbClose').focus()})});
  function closeLb(){lb.hidden=true;if(opener)opener.focus()}
  document.getElementById('lbClose').addEventListener('click',closeLb);
  document.getElementById('lbPrev').addEventListener('click',function(){step(-1)});
  document.getElementById('lbNext').addEventListener('click',function(){step(1)});
  lb.addEventListener('click',function(e){if(e.target===lb)closeLb()});
  document.addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key==='Escape')closeLb();if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)});}
 var lv=document.querySelector('video[data-loop]');
 if(lv&&reduce){lv.removeAttribute('autoplay');lv.pause();lv.setAttribute('controls','')}
 /* quote wizard */
 var wiz=document.getElementById('quoteWizard');
 if(wiz){
   var step=1,picked={services:[],ptype:''};
   function show(n){step=n;wiz.querySelectorAll('.wiz-panel').forEach(function(p){p.classList.toggle('on',+p.dataset.panel===n)});wiz.querySelectorAll('.stepdot').forEach(function(d,i){d.classList.toggle('on',i<n)});updateSummary();window.scrollTo({top:wiz.offsetTop-110,behavior:reduce?'auto':'smooth'})}
   wiz.querySelectorAll('[data-pick]').forEach(function(b){b.addEventListener('click',function(){var v=b.getAttribute('data-pick'),on=b.getAttribute('aria-pressed')==='true';b.setAttribute('aria-pressed',!on);if(b.dataset.group==='ptype'){wiz.querySelectorAll('[data-group="ptype"]').forEach(function(x){if(x!==b)x.setAttribute('aria-pressed','false')});picked.ptype=!on?v:''}else{if(!on)picked.services.push(v);else picked.services=picked.services.filter(function(x){return x!==v})} if(typeof saveDraft==='function')saveDraft(); })});
   function val(id){var e=document.getElementById(id);return e?e.value.trim():''}
   function summary(){return 'Quote request — Hangen Lawn & Landscape\n\nServices: '+(picked.services.join(', ')||'(none picked yet)')+'\nProperty type: '+(picked.ptype||'—')+'\nName: '+val('qName')+'\nNeighborhood: '+val('qArea')+'\nPreferred contact: '+val('qContact')+'\nNotes: '+val('qNotes')}
   function updateSummary(){var s=document.getElementById('qSummary');if(s)s.textContent=summary();var m=document.getElementById('qMailto');if(m)m.href='mailto:hangenlandscape@gmail.com?subject='+encodeURIComponent('Quote request — '+ (val('qArea')||'Columbus property'))+'&body='+encodeURIComponent(summary())}
   wiz.addEventListener('input',function(){updateSummary();saveDraft()});
   var DKEY='hangenQuoteDraft';
   function saveDraft(){try{localStorage.setItem(DKEY,JSON.stringify({services:picked.services,ptype:picked.ptype,name:val('qName'),area:val('qArea'),contact:val('qContact'),notes:val('qNotes')}))}catch(e){}}
   function loadDraft(){try{var d=JSON.parse(localStorage.getItem(DKEY)||'null');if(!d)return;d.services=d.services||[];d.services.forEach(function(v){var b=wiz.querySelector('[data-pick="'+v+'"]');if(b){b.setAttribute('aria-pressed','true');if(!picked.services.includes(v))picked.services.push(v)}});if(d.ptype){var pb=wiz.querySelector('[data-group="ptype"][data-pick="'+d.ptype+'"]');if(pb){pb.setAttribute('aria-pressed','true');picked.ptype=d.ptype}}[['qName',d.name],['qArea',d.area],['qContact',d.contact],['qNotes',d.notes]].forEach(function(pair){var e=document.getElementById(pair[0]);if(e&&pair[1])e.value=pair[1]});updateSummary()}catch(e){}}
   loadDraft();
   var mailBtn=document.getElementById('qMailto');
   if(mailBtn)mailBtn.addEventListener('click',function(e){var warn=document.getElementById('qWarn');if(!val('qName')||!val('qContact')){e.preventDefault();if(warn){warn.classList.add('show');warn.textContent='Add your name and the best way to reach you, so we can reply to the request.'}var f=!val('qName')?document.getElementById('qName'):document.getElementById('qContact');if(f)f.focus();}});
   wiz.querySelectorAll('[data-next]').forEach(function(b){b.addEventListener('click',function(){show(Math.min(3,step+1))})});
   wiz.querySelectorAll('[data-back]').forEach(function(b){b.addEventListener('click',function(){show(Math.max(1,step-1))})});
   var cp=document.getElementById('qCopy');if(cp)cp.addEventListener('click',function(){navigator.clipboard&&navigator.clipboard.writeText(summary());cp.textContent='Copied';setTimeout(function(){cp.textContent='Copy this summary'},1600)});
   show(1);
 }
})();

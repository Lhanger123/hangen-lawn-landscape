(function(){
var d=document,root=d.documentElement,$=function(s){return d.querySelector(s)},$$=function(s){return [].slice.call(d.querySelectorAll(s))};
var head=$('header'),menu=$('.menu'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function toggle(o){head.classList.toggle('open',o);menu.setAttribute('aria-expanded',o);menu.textContent=o?'Close':'Menu';d.body.style.overflow=o?'hidden':''}
menu.addEventListener('click',function(){toggle(!head.classList.contains('open'))});
$$('header nav a').forEach(function(a){a.addEventListener('click',function(){toggle(false)})});
d.addEventListener('keydown',function(e){if(e.key==='Escape')toggle(false)});

// service list: photo follows the pointer
var fl=$('.float'),imgs=fl?[].slice.call(fl.children):[];
$$('.svc a[data-pic]').forEach(function(a){var i=+a.dataset.pic;
  a.addEventListener('pointerenter',function(){var m=imgs[i];if(m.dataset.src){m.src=m.dataset.src;delete m.dataset.src}imgs.forEach(function(x,j){x.classList.toggle('on',j===i)});fl.classList.add('on')});
  a.addEventListener('pointerleave',function(){fl.classList.remove('on')});
  a.addEventListener('pointermove',function(e){fl.style.transform='translate('+Math.min(e.clientX+28,innerWidth-320)+'px,'+Math.min(Math.max(e.clientY-112,80),innerHeight-240)+'px)'});
});

var hero=$('.hero'),year=$('.year'),beats=$$('.beat'),tabs=$$('.scrub button'),vid=$('.rail video');
function onHead(){head.classList.toggle('on',scrollY>innerHeight*.75&&!inYear())}
function inYear(){if(still)return false;var r=year.getBoundingClientRect();return r.top<=0&&r.bottom>innerHeight*.9}
if(vid&&!still)new IntersectionObserver(function(n){n.forEach(function(x){if(x.isIntersecting){if(!vid.src)vid.src=vid.dataset.src;vid.play().catch(function(){})}else vid.pause()})},{threshold:.2}).observe(vid);
var lawn=null;if(!still)try{lawn=window.Lawn&&Lawn($('.stage canvas'),innerWidth<900)}catch(x){console.warn(x)}
if(still||!lawn){if(vid){vid.src=vid.dataset.src;vid.controls=true}addEventListener('scroll',onHead,{passive:true});onHead();return}
root.classList.remove('flat');

// Summer gets the biggest share of the scroll.
var W=[1,1.7,1.1,1.1],S=[0,1,2,3],tot=W.reduce(function(a,b){return a+b}),at=[],k=0;
W.forEach(function(w){at.push(k/tot);k+=w});at.push(1);
tabs.forEach(function(b,s){var a=S.indexOf(s),z=S.lastIndexOf(s)+1;b.a=at[a];b.z=at[z];b.style.setProperty('--w',(b.z-b.a)*100);
  b.addEventListener('click',function(){scrollTo({top:year.offsetTop+(year.offsetHeight-innerHeight)*(b.a+(b.z-b.a)*(a?.3:0)),behavior:'smooth'})})});
var words=$$('.say p').map(function(p){p.innerHTML=p.textContent.trim().split(/\s+/).map(function(w){return '<span class="w">'+w+'</span>'}).join(' ');return {p:p,w:[].slice.call(p.children)}});
function c(x){return x<0?0:x>1?1:x}function e(x){return 1-Math.pow(1-x,3)}
var cur=-1,want=-1,pos=0,vel=0,then=0;
function draw(p){
  var on=0;for(var i=0;i<W.length;i++){
    var t=(p-at[i])/(at[i+1]-at[i]),B=beats[i],a=i?c((t+.02)/.16):1,z=i===3?0:c((t-.84)/.14),o=a*(1-z);
    B.style.visibility=o>0?'visible':'hidden';B.style.opacity=o;B.style.transform='translate3d(0,'+((1-e(a))*56-z*40).toFixed(1)+'px,0)';
    if(t>=0){on=i;pos=i+Math.min(t,1)}
  }
  tabs.forEach(function(b,s){b.style.setProperty('--p',c((p-b.a)/(b.z-b.a)).toFixed(4));b.classList.toggle('on',s===on);b.setAttribute('aria-current',s===on)});
}
var seen=false;function paint(now){if(!seen)return;lawn.draw(pos,now);requestAnimationFrame(paint)}
new IntersectionObserver(function(n){var v=n[n.length-1].isIntersecting;if(v&&!seen){seen=true;requestAnimationFrame(paint)}else seen=v}).observe(year);
function target(){return c((scrollY-year.offsetTop)/(year.offsetHeight-innerHeight))}
var run=false;
// Eases the seasons toward the scroll position: same feel at any refresh rate, and never faster than a season in about a second.
function ease(dt){
  var T=.22,top=.27,o=2/T,x=o*dt,e=1/(1+x+.48*x*x+.235*x*x*x),d=Math.max(-top*T,Math.min(top*T,cur-want)),m=(vel+o*d)*dt,n=cur-d+(d+m)*e;
  vel=(vel-o*m)*e;if((want>cur)===(n>want)){n=want;vel=0}cur=n}
function tick(now){
  var y=scrollY-year.offsetTop,dt=then?Math.min((now-then)/1000,.05):.016;then=now;want=target();
  if(cur<0||y<-innerHeight||y>year.offsetHeight){cur=want;vel=0}else ease(dt);if(Math.abs(want-cur)<.0002){cur=want;vel=0}
  draw(cur);if(scrollY<innerHeight)hero.style.setProperty('--h',scrollY/innerHeight);
  words.forEach(function(g){var r=g.p.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;var q=(innerHeight*.86-r.top)/(r.height+innerHeight*.3),n=g.w.length;g.w.forEach(function(w,i){w.style.setProperty('--o',(.16+.84*c(q*n*1.1-i)).toFixed(2))})});
  onHead();run=cur!==want;if(run)requestAnimationFrame(tick);else then=0}
function go(){if(!run){run=true;requestAnimationFrame(tick)}}
addEventListener('scroll',go,{passive:true});addEventListener('resize',go);go();
})();

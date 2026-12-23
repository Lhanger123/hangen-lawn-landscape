(function(){
var d=document,head=d.querySelector('header'),menu=d.querySelector('.menu'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function toggle(o){head.classList.toggle('open',o);menu.setAttribute('aria-expanded',o);menu.textContent=o?'Close':'Menu';d.body.style.overflow=o?'hidden':''}
menu.addEventListener('click',function(){toggle(!head.classList.contains('open'))});
d.querySelectorAll('header nav a').forEach(function(a){a.addEventListener('click',function(){toggle(false)})});
d.addEventListener('keydown',function(e){if(e.key==='Escape')toggle(false)});
var v=d.querySelector('video[data-src]');if(!v)return;
if(still){v.src=v.dataset.src;v.controls=true;return}
new IntersectionObserver(function(n){n.forEach(function(x){if(x.isIntersecting){if(!v.src)v.src=v.dataset.src;v.play().catch(function(){})}else v.pause()})},{threshold:.2}).observe(v);
})();

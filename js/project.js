(function(){
var ph=document.querySelector('.ph');requestAnimationFrame(function(){setTimeout(function(){ph.classList.add('in');},150);});
var pl=document.querySelector('.player');if(!pl||!pl.hasAttribute('data-src'))return;
var cur=null;
function setAR(f){pl.style.setProperty('--ar',f.w+'/'+f.h);pl.style.setProperty('--arn',(f.w/f.h).toFixed(4));}
function play(slug,t,scroll){var f=FILMS[slug];if(!f)return;
  var v=pl.querySelector('video');
  if(!v||cur!==slug){pl.innerHTML='';v=document.createElement('video');v.src=f.src;v.poster=f.poster;v.controls=true;v.playsInline=true;v.preload='auto';
    v.setAttribute('aria-label',f.title);pl.appendChild(v);var n=document.createElement('p');n.className='now caps';n.textContent=f.title;pl.appendChild(n);
    v.addEventListener('play',function(){pl.classList.add('playing');});v.addEventListener('pause',function(){pl.classList.remove('playing');});
    setAR(f);cur=slug;}
  var go=function(){try{if(t)v.currentTime=t;}catch(e){}var p=v.play();if(p&&p.catch)p.catch(function(){});};
  if(v.readyState>=1)go();else v.addEventListener('loadedmetadata',go,{once:true});
  document.querySelectorAll('.tile').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-film')===slug);});
  if(scroll){var r=pl.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)scrollTo({top:scrollY+r.top-90,behavior:'smooth'});}}
var first=Object.keys(FILMS)[0];
pl.querySelector('.play').addEventListener('click',function(){play(first,0,false);});
document.querySelectorAll('[data-film]').forEach(function(b){b.addEventListener('click',function(){play(b.getAttribute('data-film'),parseFloat(b.getAttribute('data-t')||'0'),true);});});
// hover preview on tiles: muted, from the middle of the film
document.querySelectorAll('.tile').forEach(function(b){var f=FILMS[b.getAttribute('data-film')],pv=null;
  b.addEventListener('pointerenter',function(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    pv=document.createElement('video');pv.src=f.src;pv.muted=true;pv.loop=true;pv.playsInline=true;
    pv.addEventListener('loadedmetadata',function(){try{pv.currentTime=pv.duration*.3;}catch(e){}var p=pv.play();if(p&&p.catch)p.catch(function(){});});
    b.querySelector('.tv').appendChild(pv);});
  b.addEventListener('pointerleave',function(){if(pv){pv.pause();pv.remove();pv=null;}});});
// frames grid reveal
var fr=document.querySelector('.frames');if(fr)new IntersectionObserver(function(es,o){if(es[0].isIntersecting){fr.classList.add('in');o.disconnect();}},{threshold:.15}).observe(fr);
})();

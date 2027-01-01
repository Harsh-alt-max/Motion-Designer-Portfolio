/* Home reel: a loop opens into the full film, with sound, from where it sits */
(function(){
var lb=document.getElementById('lb');if(!lb)return;
var box=lb.querySelector('.lbbox'),tt=lb.querySelector('b'),ln=lb.querySelector('a'),x=lb.querySelector('.lbx'),nb=lb.querySelector('.lbn'),all=[].slice.call(document.querySelectorAll('.rt button')),from=null,busy=false;
function b0(a){return a.style.display==='none'?null:a;}
function put(r){box.style.left=r.left+'px';box.style.top=r.top+'px';box.style.width=r.width+'px';box.style.height=r.height+'px';}
function fit(b){var ar=b.dataset.w/b.dataset.h,m=innerWidth<761?0:40,W=innerWidth-m*2,H=innerHeight-150,w=Math.min(W,H*ar),h=w/ar;return {left:(innerWidth-w)/2,top:(innerHeight-h)/2,width:w,height:h};}
function load(b){tt.textContent=b.dataset.title;ln.style.display=b.dataset.page?'':'none';if(b.dataset.page)ln.href=b.dataset.page;
  var old=box.querySelector('video');if(old){old.pause();old.removeAttribute('src');old.load();}
  if(/\.webp$/.test(b.dataset.full)){var g=new Image();g.src=b.dataset.full;g.alt=b.dataset.title;box.innerHTML='';box.appendChild(g);return;}
  var v=document.createElement('video');v.src=b.dataset.full;v.poster=b.querySelector('video').poster;v.controls=true;v.playsInline=true;v.setAttribute('aria-label',b.dataset.title);
  box.innerHTML='';box.appendChild(v);var p=v.play();if(p&&p.catch)p.catch(function(){});}
function step(d){if(!from||busy)return;from=all[(all.indexOf(from)+d+all.length)%all.length];load(from);put(fit(from));}
function open(b){if(from||busy)return;from=b;
  load(b);lb.hidden=false;box.style.transition='none';put(b.querySelector('.rv').getBoundingClientRect());box.offsetWidth;box.style.transition='';
  document.body.classList.add('lock');lb.classList.add('on');put(fit(b));
  x.focus({preventScroll:true});}
function close(){if(!from)return;var b=from;from=null;busy=true;var v=box.querySelector('video');if(v){v.pause();v.controls=false;}lb.classList.remove('on');
  var r=b.getBoundingClientRect();if(r.bottom<80||r.top>innerHeight-80||r.right<40||r.left>innerWidth-40)b.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
  put(b.querySelector('.rv').getBoundingClientRect());
  setTimeout(function(){if(v){v.removeAttribute('src');v.load();}box.innerHTML='';lb.hidden=true;document.body.classList.remove('lock');busy=false;b.focus({preventScroll:true});},480);}
document.querySelectorAll('.rt button').forEach(function(b){b.addEventListener('click',function(){open(b);});});
x.addEventListener('click',close);nb.addEventListener('click',function(){step(1);});
lb.addEventListener('click',function(e){if(e.target===lb)close();});
addEventListener('keydown',function(e){if(!from)return;if(e.key==='Escape')close();
  if(document.activeElement.tagName!=='VIDEO'){if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1);}
  if(e.key==='Tab'){var f=[box.querySelector('video'),b0(ln),nb,x].filter(Boolean),i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus();}});
addEventListener('resize',function(){if(from)put(fit(from));});
})();

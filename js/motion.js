/* Motion layer: inertia scroll, depth, spring physics, cursor, grain, page entry */
(function(){
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var FINE=matchMedia('(pointer: fine)').matches;
var root=document.documentElement,body=document.body;
var lerp=function(a,b,t){return a+(b-a)*t;};
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v));};

/* ---------- grain (always, very light) ---------- */
var g=document.createElement('div');g.id='grain';g.setAttribute('aria-hidden','true');body.appendChild(g);

/* ---------- page entry: the paper burns away ---------- */
var BS=4,bc=document.createElement('canvas');bc.id='burn';bc.setAttribute('aria-hidden','true');body.appendChild(bc);
var bx=bc.getContext('2d'),bw,bh,bn,bimg,paper=[236,235,232];
(function(){var c=getComputedStyle(root).getPropertyValue('--paper').trim();var m=c.match(/^#([0-9a-f]{6})$/i);if(m){var v=parseInt(m[1],16);paper=[v>>16&255,v>>8&255,v&255];}})();
function hash(x,y){var h=Math.sin(x*127.1+y*311.7)*43758.5453;return h-Math.floor(h);}
function vnoise(x,y){var xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  var a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
function prep(ox,oy){bw=Math.ceil(innerWidth/BS);bh=Math.ceil(innerHeight/BS);bc.width=bw;bc.height=bh;bimg=bx.createImageData(bw,bh);bn=new Float32Array(bw*bh);
  var sx=ox/BS,sy=oy/BS,md=Math.hypot(Math.max(sx,bw-sx),Math.max(sy,bh-sy)),seed=Math.random()*100;
  for(var y=0;y<bh;y++)for(var x=0;x<bw;x++){var n=vnoise(x/14+seed,y/14)*.6+vnoise(x/5+seed,y/5)*.3+vnoise(x/2,y/2+seed)*.1;
    bn[y*bw+x]=Math.hypot(x-sx,y-sy)/md*.62+n*.38;}}
function paint(p){var d=bimg.data,i,k,v;for(k=0;k<bn.length;k++){v=bn[k]-p;i=k*4;
  if(v<0){d[i+3]=0;}else if(v<.025){d[i]=255;d[i+1]=196;d[i+2]=92;d[i+3]=255;}else if(v<.05){d[i]=232;d[i+1]=120;d[i+2]=40;d[i+3]=255;}
  else if(v<.085){d[i]=34;d[i+1]=28;d[i+2]=22;d[i+3]=255;}else{d[i]=paper[0];d[i+1]=paper[1];d[i+2]=paper[2];d[i+3]=255;}}
  bx.putImageData(bimg,0,0);}
function run(from,to,ms,done){var t0=performance.now();(function f(now){var t=Math.min(1,(now-t0)/ms),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
  paint(from+(to-from)*e);if(t<1)requestAnimationFrame(f);else done&&done();})(t0);}
var pt=null;try{pt=JSON.parse(sessionStorage.getItem('burnpt'));sessionStorage.removeItem('burnpt');}catch(e){}
if(RM){bc.remove();body.classList.add('entered','burn-on');}
else{prep(pt?pt[0]*innerWidth:innerWidth/2,pt?pt[1]*innerHeight:innerHeight);paint(-.01);body.classList.add('burn-on');
  requestAnimationFrame(function(){body.classList.add('entered');run(-.01,1.12,950,function(){bc.style.display='none';});});}
addEventListener('pageshow',function(e){if(e.persisted){bc.style.display='none';body.classList.add('entered');}});
document.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;try{sessionStorage.setItem('burnpt',JSON.stringify([e.clientX/innerWidth,e.clientY/innerHeight]));}catch(_){}} ,true);
function burnOut(x,y,go){if(RM){go();return;}prep(x,y);bc.style.display='block';run(1.12,-.01,520,go);}

if(RM)return;

/* ---------- inertia scroll ---------- */
var lenis=null;
if(window.Lenis&&FINE){
  lenis=new Lenis({duration:.9,easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t));},wheelMultiplier:.9,smoothWheel:true});
  document.querySelectorAll('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){
    var id=a.getAttribute('href');if(id.length<2&&id!=='#')return;var t=id==='#'||id==='#top'?0:document.querySelector(id);
    if(t===null)return;e.preventDefault();lenis.scrollTo(t,{offset:0,duration:1.6});});});
}

/* ---------- state ---------- */
var sy=scrollY,vel=0,svel=0,mx=innerWidth/2,my=innerHeight/2,pmx=mx,pvx=0,nx=0,ny=0;
addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY;},{passive:true});

/* ---------- depth (scroll parallax) ---------- */
var DEPTH=[['#hero .wires',-.05],['.trunk',.10],['.twig',-.10],['.brush',.05],['.closing .night img',.12],['.pix',-.12],['.whead h2',.04],['[data-depth]',null]];
var layers=[];
DEPTH.forEach(function(d){document.querySelectorAll(d[0]).forEach(function(el){
  var k=d[1]===null?parseFloat(el.getAttribute('data-depth')):d[1];if(!layers.some(function(l){return l.el===el;}))layers.push({el:el,k:k,y:0,box:el.parentElement});});});

/* ---------- pointer drift (hero + first screen) ---------- */
var DRIFT=[['#hero .roofs',6],['#hero .tags',-14],['#hero .wires',-9],['#first .word',18],['#first h1',-5],['#first #dots',8]];
var drift=[];
DRIFT.forEach(function(d){document.querySelectorAll(d[0]).forEach(function(el,i){drift.push({el:el,k:d[1]*(1+i*.15),x:0,y:0});});});

/* ---------- spring physics on hanging tags ---------- */
var tags=[].map.call(document.querySelectorAll('#hero .tag'),function(el){return {el:el,a:0,v:0};});
tags.forEach(function(t){t.el.addEventListener('pointerenter',function(){t.v+=clamp(pvx*.9,-9,9)||(Math.random()<.5?-4:4);});});

/* ---------- magnetic buttons ---------- */
var mags=[].map.call(document.querySelectorAll('.btn,.nav .contact,.story,.mailbig,.soc a'),function(el){
  var m={el:el,x:0,y:0,tx:0,ty:0,s:el.classList.contains('btn')?.28:.18};
  el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();m.tx=(e.clientX-r.left-r.width/2)*m.s;m.ty=(e.clientY-r.top-r.height/2)*m.s;
    el.style.setProperty('--ix',(e.clientX-r.left)+'px');el.style.setProperty('--iy',(e.clientY-r.top)+'px');});
  el.addEventListener('pointerleave',function(){m.tx=0;m.ty=0;});return m;});

/* ---------- cursor ---------- */
var cur=null,ring=null,cx=mx,cy=my,rx=mx,ry=my,rs=1,rts=1,lbl='';
if(FINE){
  cur=document.createElement('div');cur.id='cur';ring=document.createElement('div');ring.id='ring';ring.innerHTML='<span></span>';
  cur.setAttribute('aria-hidden','true');ring.setAttribute('aria-hidden','true');body.appendChild(ring);body.appendChild(cur);root.classList.add('has-cur');
  document.addEventListener('pointerover',function(e){var t=e.target.closest('a,button,video,.thumb,[data-cur]');
    if(t&&t.matches('video[controls]')){rts=.6;ring.classList.remove('lab');return;}
    if(!t){rts=1;ring.classList.remove('lab');return;}
    var l=t.getAttribute('data-cur')||(t.matches('.thumb,.tile,video')||t.closest('.thumb,.tile')?'Play':(t.closest('.card')?'Open':''));
    rts=l?2.6:1.9;ring.firstChild.textContent=l;ring.classList.toggle('lab',!!l);});
  document.addEventListener('pointerdown',function(){rts*=.8;});document.addEventListener('pointerup',function(){rts/=.8;});
  document.addEventListener('pointerleave',function(){cur.style.opacity=ring.style.opacity=0;});
  document.addEventListener('pointerenter',function(){cur.style.opacity=ring.style.opacity='';});
}

/* ---------- loop ---------- */
var last=performance.now();
function frame(now){
  var dt=Math.min(.05,(now-last)/1000)||.016;last=now;
  if(lenis){if(body.classList.contains('lock'))lenis.stop();else lenis.start();lenis.raf(now);}
  var y=scrollY;vel=(y-sy)/dt;sy=y;svel=lerp(svel,clamp(vel/2500,-1,1),.12);
  root.style.setProperty('--vel',svel.toFixed(4));
  pvx=lerp(pvx,(mx-pmx)/dt/120,.3);pmx=mx;
  nx=lerp(nx,mx/innerWidth-.5,.06);ny=lerp(ny,my/innerHeight-.5,.06);
  var vh=innerHeight;
  layers.forEach(function(l){var r=l.box.getBoundingClientRect();if(r.bottom<-200||r.top>vh+200)return;
    var c=(r.top+r.height/2-vh/2);l.y=lerp(l.y,-c*l.k,.14);l.el.style.translate='0 '+l.y.toFixed(2)+'px';});
  drift.forEach(function(d){d.x=lerp(d.x,nx*d.k,.08);d.y=lerp(d.y,ny*d.k*.6,.08);
    if(!layers.some(function(l){return l.el===d.el;}))d.el.style.translate=d.x.toFixed(2)+'px '+d.y.toFixed(2)+'px';});
  tags.forEach(function(t,i){var f=-svel*12*(1+i*.25);t.v+=(-60*t.a-2.2*t.v+f*60)*dt;t.a+=t.v*dt*6;t.a=clamp(t.a,-9,9);t.el.style.rotate=t.a.toFixed(3)+'deg';});
  mags.forEach(function(m){m.x=lerp(m.x,m.tx,.16);m.y=lerp(m.y,m.ty,.16);if(Math.abs(m.x)>.05||Math.abs(m.y)>.05||m.tx)m.el.style.translate=m.x.toFixed(2)+'px '+m.y.toFixed(2)+'px';else m.el.style.translate='';});
  if(cur){cx=lerp(cx,mx,.5);cy=lerp(cy,my,.5);rx=lerp(rx,mx,.14);ry=lerp(ry,my,.14);rs=lerp(rs,rts,.15);
    var sk=clamp(Math.hypot(mx-rx,my-ry)/300,0,.35),ang=Math.atan2(my-ry,mx-rx);
    cur.style.transform='translate3d('+cx+'px,'+cy+'px,0)';
    ring.style.transform='translate3d('+rx+'px,'+ry+'px,0) rotate('+ang+'rad) scale('+(rs*(1+sk))+','+(rs*(1-sk*.6))+')';
    ring.firstChild.style.transform='rotate('+(-ang)+'rad) scale('+(1/rs)+')';}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ---------- exit for plain internal links (CRT handles cards) ---------- */
document.querySelectorAll('a[href$=".html"]:not([data-go]),a[href^="index.html"]:not([data-go])').forEach(function(a){a.addEventListener('click',function(e){
  if(e.metaKey||e.ctrlKey||e.shiftKey||a.target==='_blank')return;var u=new URL(a.href);if(u.pathname===location.pathname&&u.hash)return;
  e.preventDefault();burnOut(e.clientX,e.clientY,function(){location.href=a.href;});});});
})();

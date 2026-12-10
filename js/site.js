(function(){
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
// roll labels
document.querySelectorAll('[data-roll]').forEach(function(el){
  var t=el.textContent.trim();el.innerHTML='<span class="roll"><span data-t="'+t.replace(/"/g,'&quot;')+'">'+t+'</span></span>';
});
// split headings into lines
// D.A.D.-style letter reveal: each letter fades in amber, then settles to ink
function splitChars(h,lines){var i=0;var parts=lines?h.innerHTML.split(/<br\s*\/?>/i):[h.innerHTML];
  h.innerHTML=parts.map(function(p){var t=document.createElement('div');t.innerHTML=p;var txt=t.textContent;
    var w=txt.split(/(\s+)/).map(function(word){if(/^\s+$/.test(word))return ' ';return '<span class="wd">'+word.split('').map(function(c){return '<span class="ch" style="--i:'+(i++)+'">'+c.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</span>';}).join('')+'</span>';}).join('');
    return lines?'<span class="ln">'+w+'</span>':w;}).join('');
  h.setAttribute('aria-label',h.textContent);}
document.querySelectorAll('.lines').forEach(function(h){if(!h.querySelector('.ch'))splitChars(h,true);});
document.querySelectorAll('.eyebrow,.lettered').forEach(function(h){if(!h.querySelector('.ch')){splitChars(h,false);io&&0;h.classList.add('chars');}});
// reveal
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{threshold:.18,rootMargin:'0px 0px -6% 0px'});
document.querySelectorAll('[data-r],.lines,.chars,.card,.pix').forEach(function(el){io.observe(el);});
// clipped art: watch a stand-in box at the same place (a fully clipped element never counts as visible)
var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target._w.classList.add('in');io2.unobserve(e.target);e.target.remove();}})},{threshold:.15});
function probe(el){var r=el.getBoundingClientRect(),pr=el.offsetParent||document.body,pb=pr.getBoundingClientRect();
  var d=document.createElement('i');d.setAttribute('aria-hidden','true');d.style.cssText='position:absolute;pointer-events:none;visibility:hidden;left:'+(r.left-pb.left)+'px;top:'+(r.top-pb.top)+'px;width:'+r.width+'px;height:'+r.height+'px';
  d._w=el;pr.appendChild(d);io2.observe(d);}
function probes(){document.querySelectorAll('[data-wipe]:not(.in)').forEach(function(el){if(el.complete===false){el.addEventListener('load',function(){probe(el);},{once:true});}else probe(el);});}
if(document.readyState==='complete')probes();else addEventListener('load',probes);
// copy email
document.querySelectorAll('[data-copy]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();
  var v=b.getAttribute('data-copy');try{navigator.clipboard.writeText(v);}catch(_){}
  var o=b.textContent;b.textContent='Copied';setTimeout(function(){b.textContent=o;},1600);});});
// sparks (D.A.D. petals, as amber sparks)
var c=document.getElementById('sparks');
if(c&&!RM){var x=c.getContext('2d'),W,H,dpr=Math.min(2,devicePixelRatio||1),S=[];
  function rs(){W=innerWidth;H=innerHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);}rs();addEventListener('resize',rs);
  for(var i=0;i<16;i++)S.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,v:.25+Math.random()*.5,a:Math.random()*6,r:.8+Math.random()*1.6,s:.5+Math.random()});
  (function f(){x.clearRect(0,0,W,H);var dark=document.body.classList.contains('is-dark');
    S.forEach(function(p){p.y+=p.v;p.a+=.012*p.s;p.x+=Math.sin(p.a)*.35;if(p.y>H+10){p.y=-10;p.x=Math.random()*W;}
      var tw=.55+.45*Math.sin(p.a*3);x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fillStyle='rgba(232,161,58,'+(dark?.9:.75)*tw+')';x.shadowColor='rgba(232,161,58,.9)';x.shadowBlur=8;x.fill();});
    requestAnimationFrame(f);})();}
// searchlight in closing
var cl=document.querySelector('.closing');
if(cl){cl.addEventListener('pointermove',function(e){var r=cl.getBoundingClientRect();cl.style.setProperty('--bx',(e.clientX-r.left)+'px');cl.style.setProperty('--by',(e.clientY-r.top)+'px');});
  new IntersectionObserver(function(es){document.body.classList.toggle('is-dark',es[0].isIntersecting);},{threshold:.35}).observe(cl);}
// CRT switch-off page transition
var tv=document.getElementById('tv'),line=document.getElementById('tvline');
document.querySelectorAll('a[data-go]').forEach(function(a){a.addEventListener('click',function(e){
  if(RM||e.metaKey||e.ctrlKey)return;e.preventDefault();var href=a.getAttribute('href');
  var src=document.querySelector(a.getAttribute('data-go'));var r=src?src.getBoundingClientRect():{left:innerWidth/2-100,top:innerHeight/2-70,width:200,height:140};
  tv.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;opacity:1;border-radius:12px';
  tv.animate([{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',borderRadius:'12px'},{left:'0px',top:'0px',width:innerWidth+'px',height:innerHeight+'px',borderRadius:'0px'}],{duration:620,easing:'cubic-bezier(.7,0,.2,1)',fill:'forwards'}).onfinish=function(){
    tv.animate([{transform:'scaleY(1)',filter:'brightness(1)'},{transform:'scaleY(.004)',filter:'brightness(3)'}],{duration:260,easing:'cubic-bezier(.7,0,.84,0)',fill:'forwards'});
    line.animate([{opacity:0,transform:'scaleX(1)'},{opacity:1,transform:'scaleX(1)',offset:.5},{opacity:1,transform:'scaleX(0)'}],{duration:520,delay:200,easing:'cubic-bezier(.7,0,.2,1)',fill:'forwards'}).onfinish=function(){location.href=href;};
  };
});});
// page entry: line opens (when we arrived through the TV)
if(line&&document.body.hasAttribute('data-enter')&&!RM){line.animate([{opacity:1,transform:'scaleX(0)'},{opacity:1,transform:'scaleX(1)',offset:.55},{opacity:0,transform:'scaleX(1) scaleY(20)'}],{duration:900,easing:'cubic-bezier(.16,1,.3,1)'});}
// hide sparks before load done
addEventListener('pageshow',function(){if(tv){tv.style.opacity=0;tv.getAnimations().forEach(function(a){a.cancel();});}if(line)line.getAnimations().forEach(function(a){a.cancel();});});

// pixel reveal for the small kanji under the brush (D.A.D. does this with its 作品 mark)
document.querySelectorAll('canvas[data-pix]').forEach(function(cv){
  var txt=cv.getAttribute('data-pix'),w=cv.clientWidth||200,h=cv.clientHeight||46,dpr=Math.min(2,devicePixelRatio||1);
  cv.width=w*dpr;cv.height=h*dpr;var x=cv.getContext('2d');var off=document.createElement('canvas');off.width=cv.width;off.height=cv.height;var o=off.getContext('2d');
  o.fillStyle='#8E8C86';o.font='600 '+(30*dpr)+'px "Noto Serif JP",serif';o.textBaseline='middle';o.fillText(txt,0,h*dpr/2);
  function draw(b){x.clearRect(0,0,cv.width,cv.height);x.imageSmoothingEnabled=false;if(b<=1){x.drawImage(off,0,0);return;}
    var sw=Math.max(1,Math.round(cv.width/b)),sh=Math.max(1,Math.round(cv.height/b));var t=document.createElement('canvas');t.width=sw;t.height=sh;var tx=t.getContext('2d');tx.drawImage(off,0,0,sw,sh);x.drawImage(t,0,0,cv.width,cv.height);}
  var done=false;function run(){if(done)return;done=true;var steps=[22,16,11,7,4,2,1],k=0;(function n(){draw(steps[k]*dpr);k++;if(k<steps.length)setTimeout(n,RM?0:110);})();}
  (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){
    off.getContext('2d').clearRect(0,0,off.width,off.height);o.fillText(txt,0,h*dpr/2);
    new IntersectionObserver(function(es,ob){if(es[0].isIntersecting){run();ob.disconnect();}},{threshold:.5}).observe(cv);});
});
// CRT loops play only while on screen
var vio=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){var p=v.play();if(p&&p.catch)p.catch(function(){});}else v.pause();});},{threshold:.25});
document.querySelectorAll('video[data-inview]').forEach(function(v){if(!RM)vio.observe(v);});
})();

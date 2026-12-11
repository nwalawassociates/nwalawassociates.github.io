/* N-WA effects layer. Adapted from React Bits (ShinyText, BlurText, Aurora, TiltedCard) into plain JS. No libraries. */
(function(){
'use strict';
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,
fine=matchMedia('(hover: hover) and (pointer: fine)').matches,
small=matchMedia('(max-width: 700px)').matches,
hasIO='IntersectionObserver' in window,
$=function(s,c){return (c||document).querySelector(s)},
$$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};

/* 1. ShinyText: after the intro word reveal, swap to one shiny text block */
var h=$('#headline'),h1=h&&h.closest('h1');
if(h&&h1&&!reduce){
  var txt=h.textContent.replace(/\s+/g,' ').trim();
  setTimeout(function(){h.textContent=txt;h.classList.remove('shine');h.classList.add('rb-shiny');h1.classList.add('rb-on')},3700);
}

/* 2. BlurText: words blur in, one after another */
var bt=$$('.sec-head h2,h3.sub,.trust h2,.trust .sub2').filter(function(el){return !el.children.length&&el.textContent.trim()});
if(!reduce){
  bt.forEach(function(el){
    var t=el.textContent.trim(),words=t.split(/\s+/);
    el.setAttribute('aria-label',t);el.classList.add('rb-bt');el.textContent='';
    words.forEach(function(w,i){
      var s=document.createElement('span');s.className='w';s.setAttribute('aria-hidden','true');s.style.setProperty('--i',i);s.textContent=w;
      el.appendChild(s);if(i<words.length-1)el.appendChild(document.createTextNode(' '));
    });
  });
  var goBlur=function(el){el.classList.add('go');setTimeout(function(){el.classList.add('done')},el.children.length*90+1000)};
  if(hasIO){var io1=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){goBlur(e.target);io1.unobserve(e.target)}})},{threshold:.3});bt.forEach(function(el){io1.observe(el)})}
  else bt.forEach(goBlur);
}

/* 3. Aurora: soft moving light, paused when off-screen */
['.hero','.stats-band','.para'].forEach(function(sel){
  var s=$(sel);if(!s)return;
  var a=document.createElement('div');a.className='rb-aurora';a.setAttribute('aria-hidden','true');a.innerHTML='<i></i><i></i><i></i>';
  s.insertBefore(a,s.firstChild);
  if(hasIO)new IntersectionObserver(function(es){a.classList.toggle('off',!es[0].isIntersecting)}).observe(s);
});

/* 4. Cursor glow (mouse only) */
if(fine&&!reduce){
  var g=document.createElement('div');g.className='rb-cursor';g.setAttribute('aria-hidden','true');document.body.appendChild(g);
  var tx=0,ty=0,cx=0,cy=0,raf=0,seen=false;
  var loop=function(){raf=0;cx+=(tx-cx)*.14;cy+=(ty-cy)*.14;g.style.transform='translate3d('+cx.toFixed(1)+'px,'+cy.toFixed(1)+'px,0)';if(Math.abs(tx-cx)+Math.abs(ty-cy)>.5)raf=requestAnimationFrame(loop)};
  addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;tx=e.clientX;ty=e.clientY;if(!seen){seen=true;cx=tx;cy=ty;g.classList.add('on')}if(!raf)raf=requestAnimationFrame(loop)},{passive:true});
  document.documentElement.addEventListener('pointerleave',function(){seen=false;g.classList.remove('on')});
}

/* 6. Images fade/slide in on scroll */
var ph=$$('.f-photo');
ph.forEach(function(el,i){el.style.setProperty('--rbx',(i%2?'40px':'-40px'))});
function reveal(list,cls){
  if(!hasIO||reduce)return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('rb-in');io.unobserve(e.target)}})},{threshold:.15});
  list.forEach(function(el){el.classList.add(cls);io.observe(el)});
}
reveal(ph,'rb-img');

/* 8. 3D tilt with glare (TiltedCard idea), event delegation */
function tilt(root,sel,max){
  if(!root||!fine||reduce)return;
  var cur=null;
  function reset(c){c.style.transform=''}
  root.addEventListener('pointermove',function(e){
    if(e.pointerType!=='mouse')return;
    var c=e.target.closest&&e.target.closest(sel);
    if(cur&&cur!==c)reset(cur);
    cur=c||null;if(!c)return;
    var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    c.classList.add('tilt');
    c.style.transform='perspective(900px) rotateX('+((.5-y)*max).toFixed(2)+'deg) rotateY('+((x-.5)*max).toFixed(2)+'deg) translateY(-6px) scale(1.02)';
    var gr=(c.querySelector('.f-photo')||c).getBoundingClientRect();
    c.style.setProperty('--gx',((e.clientX-gr.left)/gr.width*100).toFixed(1)+'%');
    c.style.setProperty('--gy',((e.clientY-gr.top)/gr.height*100).toFixed(1)+'%');
  });
  root.addEventListener('pointerleave',function(){if(cur){reset(cur);cur=null}});
}
tilt($('.founders'),'.card',10);
tilt($('.why'),'.why-item',6);tilt($('.stats'),'.stat',8);tilt($('.process'),'div',7);tilt($('.core'),'div',7);

/* 7. Gallery slider: built from the existing office photos, loops slowly */
var tries=0;
function buildSlider(){
  var gw=$('#gallery'),gal=gw&&$('.gallery',gw);
  if(!gal||$('.gslider',gw))return true;
  var figs=$$('figure',gal).filter(function(f){var i=$('img',f);return !f.hidden&&i&&i.naturalWidth});
  if(!figs.length)return false;
  var per=Math.max(2,Math.ceil(8/figs.length)),track=document.createElement('div'),count=0;
  track.className='gtrack';
  function slide(f,hide){
    var im=$('img',f),cap=$('figcaption',f),s=document.createElement('figure'),i2=new Image();
    s.className='gslide';s.tabIndex=hide?-1:0;if(hide)s.setAttribute('aria-hidden','true');
    i2.src=im.currentSrc||im.src;i2.alt=hide?'':im.alt;i2.draggable=false;i2.decoding='async';
    if(im.style.objectPosition)i2.style.objectPosition=im.style.objectPosition;
    s.appendChild(i2);
    if(cap){var c=document.createElement('figcaption');c.textContent=cap.textContent;s.appendChild(c)}
    s.addEventListener('click',function(){f.click()});
    s.addEventListener('keydown',function(e){if(e.key==='Enter')f.click()});
    return s;
  }
  for(var half=0;half<2;half++)for(var r=0;r<per;r++)figs.forEach(function(f){track.appendChild(slide(f,count>=figs.length));count++});
  var box=document.createElement('div');box.className='gslider';box.appendChild(track);
  track.style.setProperty('--dur',(per*figs.length*((small?290:356))/38).toFixed(0)+'s');
  gal.classList.add('rb-off');gal.parentNode.insertBefore(box,gal.nextSibling);
  if(hasIO)new IntersectionObserver(function(es){box.classList.toggle('off',!es[0].isIntersecting)}).observe(box);
  if(!reduce&&hasIO){box.classList.add('rb-fade');var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){box.classList.add('rb-in');io.disconnect()}},{threshold:.15});io.observe(box)}
  tilt(box,'.gslide',9);
  return true;
}
function tryBuild(){if(!buildSlider()&&tries++<4)setTimeout(tryBuild,tries*600)}
if(document.readyState==='complete')tryBuild();else addEventListener('load',function(){setTimeout(tryBuild,60)});

/* Open / closed status in hero. Mon-Fri 10 AM to 12 midnight, Karachi time */
(function(){
  var eb=$('.hero .eyebrow');if(!eb)return;
  var b=document.createElement('span');b.className='rb-status';b.setAttribute('role','status');
  b.innerHTML='<i></i><span></span>';eb.parentNode.insertBefore(b,eb.nextSibling);
  var label=b.lastChild;
  function up(){
    try{
      var d=new Date(),f=function(o){return new Intl.DateTimeFormat('en-US',o).format(d)},
      h=+f({hour:'numeric',hour12:false,timeZone:'Asia/Karachi'})%24,
      w=f({weekday:'short',timeZone:'Asia/Karachi'}),wk=w!=='Sat'&&w!=='Sun',open=wk&&h>=10;
      b.classList.toggle('open',open);b.classList.toggle('closed',!open);
      label.textContent=open?'Open now · until 12 AM':(wk?'Closed now · opens today 10 AM':'Closed now · opens Monday 10 AM');
    }catch(e){b.hidden=true}
  }
  up();setInterval(up,60000);
})();
})();

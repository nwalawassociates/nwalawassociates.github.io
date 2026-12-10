/* Premium layer. Every part checks that its library loaded, so the site still works if a CDN is blocked. */
(function(){
'use strict';
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,
fine=matchMedia('(hover: hover) and (pointer: fine)').matches,
desktop=innerWidth>900,
hasIO='IntersectionObserver' in window,
$=function(s,c){return (c||document).querySelector(s)},
$$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
if(reduce)return;

/* Loader: big centred logo, then it flies into the hero logo spot */
var intro=$('#intro'),logoT=$('.hero-logo .tile'),itile=intro&&$('.tile',intro),landed=false;
function land(){
  if(landed)return;landed=true;
  logoT.style.animation='balance 2.6s cubic-bezier(.3,.6,.3,1) both';
  logoT.classList.remove('rb-wait');intro.classList.add('rb-done');
}
if(intro&&logoT&&itile){
  logoT.classList.add('rb-wait');
  var pc=document.createElement('em');pc.textContent='0%';intro.querySelector('.in').appendChild(pc);
  var t0=performance.now();
  (function tick(t){var p=Math.min((t-t0)/1300,1);pc.textContent=Math.round(p*100)+'%';if(p<1)requestAnimationFrame(tick)})(t0);
  setTimeout(function(){
    var a=itile.getBoundingClientRect(),b=logoT.getBoundingClientRect();
    if(!a.width||!b.width||!itile.animate){land();return}
    var s=b.width/a.width,dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);
    $$('.in>*',intro).forEach(function(el){if(el!==itile)el.animate([{opacity:+getComputedStyle(el).opacity},{opacity:0}],{duration:300,fill:'forwards'})});
    intro.style.pointerEvents='none';
    intro.animate({backgroundColor:['#122340','rgba(18,35,64,0)']},{duration:950,easing:'ease',fill:'forwards'});
    var fl=itile.animate([{transform:'translate(0,0) scale(1)'},{transform:'translate('+dx+'px,'+dy+'px) scale('+s+')'}],{duration:1000,easing:'cubic-bezier(.65,0,.2,1)',fill:'forwards'});
    fl.onfinish=land;
    setTimeout(land,1500);
  },1350);
}

/* Lenis smooth scroll + GSAP ScrollTrigger */
var lenis=null,G=window.gsap&&window.ScrollTrigger;
$$('.chat-b,.dlg-b,.table-box,.lightbox,dialog,textarea').forEach(function(el){el.setAttribute('data-lenis-prevent','')});
if(window.Lenis){
  try{
    lenis=new Lenis({duration:1.15,easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t))}});
    if(G){gsap.registerPlugin(ScrollTrigger);lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(function(t){lenis.raf(t*1000)});gsap.ticker.lagSmoothing(0)}
    else{(function raf(t){lenis.raf(t);requestAnimationFrame(raf)})(0)}
    document.addEventListener('click',function(e){
      if(e.target.closest('#toTop')){e.stopPropagation();lenis.scrollTo(0);return}
      var a=e.target.closest('a[href^="#"]');if(!a)return;
      var id=a.getAttribute('href');if(id==='#'||id==='#privacy'||id==='#terms')return;
      var t=$(id);if(!t)return;e.preventDefault();lenis.scrollTo(t,{offset:-64});
    },true);
  }catch(e){lenis=null}
}else if(G)gsap.registerPlugin(ScrollTrigger);

if(G){
  /* fade / slide / scale reveal for every .rv element, batched for speed */
  var rv=$$('.rv');
  rv.forEach(function(el){el.classList.add('gs')});
  gsap.set(rv,{
    opacity:0,
    x:function(i,t){return t.classList.contains('l')?-60:t.classList.contains('r')?60:0},
    y:function(i,t){return (t.classList.contains('l')||t.classList.contains('r'))?0:44},
    scale:function(i,t){return t.classList.contains('z')?.9:1}
  });
  ScrollTrigger.batch(rv,{start:'top 90%',once:true,onEnter:function(b){
    gsap.to(b,{opacity:1,x:0,y:0,scale:1,duration:.9,ease:'power3.out',stagger:.09,overwrite:true,clearProps:'transform,opacity'});
  }});
  /* parallax */
  gsap.to('.hero-grid>div:first-child',{yPercent:-10,opacity:.35,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:.6}});
  if($('.about-visual .wm2'))gsap.fromTo('.about-visual .wm2',{y:-30},{y:50,ease:'none',scrollTrigger:{trigger:'.about-visual',scrub:true}});
  addEventListener('load',function(){ScrollTrigger.refresh()});
}

/* Particles: light 2D canvas, paused off-screen */
function particles(sec,n){
  if(!sec||!n)return;
  var cv=document.createElement('canvas'),c=cv.getContext('2d'),W=0,H=0,P=[],run=true,raf=0,a=$('.rb-aurora',sec);
  cv.className='rb-pt';cv.setAttribute('aria-hidden','true');sec.insertBefore(cv,a?a.nextSibling:sec.firstChild);
  function size(){W=cv.width=sec.clientWidth;H=cv.height=sec.clientHeight}
  size();
  for(var i=0;i<n;i++)P.push({x:Math.random()*W,y:Math.random()*H,r:.6+Math.random()*1.5,vy:-(.08+Math.random()*.22),vx:(Math.random()-.5)*.12,a:Math.random()*6.28});
  function draw(t){
    raf=0;if(!run)return;c.clearRect(0,0,W,H);
    P.forEach(function(p){
      p.x+=p.vx;p.y+=p.vy;if(p.y<-4){p.y=H+4;p.x=Math.random()*W}if(p.x<-4)p.x=W+4;if(p.x>W+4)p.x=-4;
      c.fillStyle='rgba(201,216,238,'+(.15+.35*(.5+.5*Math.sin(t*.001+p.a))).toFixed(2)+')';
      c.beginPath();c.arc(p.x,p.y,p.r,0,6.283);c.fill();
    });
    raf=requestAnimationFrame(draw);
  }
  if(hasIO)new IntersectionObserver(function(es){run=es[0].isIntersecting;if(run&&!raf)raf=requestAnimationFrame(draw)}).observe(sec);
  else raf=requestAnimationFrame(draw);
  addEventListener('resize',size);
}
particles($('.hero'),desktop?46:14);
if(desktop){particles($('.para'),26);particles($('.stats-band'),20)}

/* Three.js hero: floating wireframe shapes that follow the mouse (desktop only, loaded on demand) */
function loadScript(src,ok){var s=document.createElement('script');s.src=src;s.async=true;s.onload=ok;document.head.appendChild(s)}
function hero3d(){
  var hero=$('.hero'),T=window.THREE;if(!hero||!T)return;
  var cv=document.createElement('canvas'),r;
  try{r=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'low-power'})}catch(e){return}
  cv.className='rb-3d';cv.setAttribute('aria-hidden','true');
  var a=$('.rb-aurora',hero);hero.insertBefore(cv,a?a.nextSibling:hero.firstChild);
  r.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
  var sc=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.1,100),grp=new T.Group();cam.position.z=9;sc.add(grp);
  function shape(geo,x,y,z,col,op){
    var m=new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color:col,transparent:true,opacity:op}));
    m.add(new T.Mesh(geo,new T.MeshBasicMaterial({color:col,transparent:true,opacity:op*.12,depthWrite:false})));
    m.position.set(x,y,z);m.userData={y:y,s:.2+Math.random()*.3,p:Math.random()*6};grp.add(m);return m;
  }
  var all=[shape(new T.IcosahedronGeometry(2.1,1),3.4,.3,-1,0x9fc0f0,.55),
    shape(new T.OctahedronGeometry(.8),-4.6,2.1,-2,0x7fa3d1,.5),
    shape(new T.TorusGeometry(.9,.22,12,40),-3.4,-2.4,0,0xc9d8ee,.45),
    shape(new T.OctahedronGeometry(.5),1.2,-3,1,0xffffff,.4),
    shape(new T.TetrahedronGeometry(.6),5.6,-2.6,0,0x9fc0f0,.4)];
  function size(){var w=hero.clientWidth,h=hero.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  size();addEventListener('resize',size);
  var mx=0,my=0,vis=true,raf=0,first=true;
  hero.addEventListener('pointermove',function(e){var b=hero.getBoundingClientRect();mx=(e.clientX-b.left)/b.width-.5;my=(e.clientY-b.top)/b.height-.5},{passive:true});
  function frame(t){
    raf=0;if(!vis)return;t*=.001;
    all.forEach(function(m,i){m.rotation.x=t*m.userData.s;m.rotation.y=t*m.userData.s*1.3;m.position.y=m.userData.y+Math.sin(t*.6+m.userData.p)*.25});
    grp.rotation.y+=(mx*.45-grp.rotation.y)*.05;grp.rotation.x+=(my*.3-grp.rotation.x)*.05;
    r.render(sc,cam);if(first){first=false;cv.classList.add('on')}
    raf=requestAnimationFrame(frame);
  }
  if(hasIO)new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis&&!raf)raf=requestAnimationFrame(frame)}).observe(hero);
  else raf=requestAnimationFrame(frame);
}
var saver=navigator.connection&&navigator.connection.saveData;
if(fine&&desktop&&!saver){
  var go=function(){loadScript('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',hero3d)};
  if('requestIdleCallback' in window)requestIdleCallback(go,{timeout:2500});else setTimeout(go,1200);
}

/* Magnetic + ripple buttons */
var btns=$$('.btn,.mini,.quick a');
btns.forEach(function(b){
  b.addEventListener('pointerdown',function(e){
    var r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,s=document.createElement('span');
    s.className='rb-rip';s.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(e.clientX-r.left-d/2)+'px;top:'+(e.clientY-r.top-d/2)+'px';
    b.appendChild(s);setTimeout(function(){s.remove()},700);
  });
  if(!fine)return;
  b.addEventListener('pointermove',function(e){
    if(e.pointerType!=='mouse')return;
    var r=b.getBoundingClientRect();
    b.style.translate=((e.clientX-r.left-r.width/2)*.22).toFixed(1)+'px '+((e.clientY-r.top-r.height/2)*.3).toFixed(1)+'px';
  });
  b.addEventListener('pointerleave',function(){b.style.translate='0 0'});
});
})();

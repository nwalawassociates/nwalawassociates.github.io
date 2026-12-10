/* UI motion: jelly buttons, drawer helpers, read-more accordion. Plain JS, no libraries. */
(function(){
'use strict';
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,
$=function(s,c){return (c||document).querySelector(s)},
$$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))},
root=document.documentElement;

/* 1. Jelly bounce / wobble on buttons */
var SEL='.btn,.mini,.quick a,nav.main a,.menu-btn,.theme-btn,.social a,.fab-wa,.fab-call,.chat-btn,#toTop,button[type=submit]';
var JELLY=function(from){return [{transform:from||'scale(1,1) rotate(0deg)'},
  {transform:'scale(1.2,.8) rotate(-2deg)',offset:.18},{transform:'scale(.86,1.14) rotate(1.6deg)',offset:.36},
  {transform:'scale(1.1,.92) rotate(-1deg)',offset:.54},{transform:'scale(.96,1.04) rotate(.6deg)',offset:.72},
  {transform:'scale(1.02,.99) rotate(0deg)',offset:.88},{transform:'scale(1,1) rotate(0deg)'}]};
function jelly(el,from){
  if(el.__j){el.__j.cancel();el.__j=null}
  var a=el.animate(JELLY(from),{duration:720,easing:'ease-out'});
  el.__j=a;a.onfinish=a.oncancel=function(){if(el.__j===a)el.__j=null};
}
if(!reduce&&Element.prototype.animate){
  document.addEventListener('pointerenter',function(e){
    if(e.pointerType!=='mouse')return;var b=e.target.closest&&e.target.closest(SEL);
    if(b&&b===e.target)jelly(b);
  },true);
  document.addEventListener('pointerdown',function(e){
    var b=e.target.closest&&e.target.closest(SEL);if(!b)return;
    if(b.__j){b.__j.cancel();b.__j=null}
    var a=b.animate([{transform:'scale(1,1)'},{transform:'scale(1.1,.84)'}],{duration:120,easing:'ease-out',fill:'forwards'});
    b.__j=a;
    var rel=function(){document.removeEventListener('pointerup',rel,true);document.removeEventListener('pointercancel',rel,true);
      if(b.__j===a){a.cancel();b.__j=null;jelly(b,'scale(1.1,.84)')}};
    document.addEventListener('pointerup',rel,true);document.addEventListener('pointercancel',rel,true);
  },true);
}

/* 2. Side drawer: backdrop, close label, Esc, scroll lock */
var nav=$('nav.main'),mb=$('.menu-btn'),hdr=$('header.site');
if(nav&&mb&&hdr){
  var bd=document.createElement('div');bd.className='nav-backdrop';bd.setAttribute('aria-hidden','true');hdr.insertBefore(bd,hdr.firstChild);
  var label=mb.textContent,closeTxt='Close';
  var close=function(){if(nav.classList.contains('open'))mb.click()};
  bd.addEventListener('click',close);
  nav.addEventListener('click',function(e){if(e.target.closest('a'))setTimeout(close,0)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
  addEventListener('resize',function(){if(innerWidth>980)close()});
  var lock=function(e){if(root.classList.contains('nav-open')&&!e.target.closest('nav.main')){e.preventDefault();e.stopPropagation()}};
  document.addEventListener('wheel',lock,{passive:false,capture:true});
  document.addEventListener('touchmove',lock,{passive:false,capture:true});
  new MutationObserver(function(){
    var o=nav.classList.contains('open');root.classList.toggle('nav-open',o);
    if(o){label=mb.textContent.trim()===closeTxt?label:mb.textContent;mb.textContent=closeTxt}else{mb.textContent=label}
  }).observe(nav,{attributes:true,attributeFilter:['class']});
}

/* 3. Accordion with smooth height + "Read more" labels */
var refreshT;function refreshST(){clearTimeout(refreshT);refreshT=setTimeout(function(){if(window.ScrollTrigger)ScrollTrigger.refresh()},60)}
function setLabel(d){var m=$('.more',d);if(m)m.textContent=d.open?'Show less':'Read more'}
function openAcc(d,c){
  d.open=true;setLabel(d);if(reduce||!c.animate)return;
  var cs=getComputedStyle(c),h=c.offsetHeight,pt=cs.paddingTop,pb=cs.paddingBottom;
  c.style.overflow='hidden';
  var a=c.animate([{height:'0px',paddingTop:'0px',paddingBottom:'0px',opacity:0},{height:h+'px',paddingTop:pt,paddingBottom:pb,opacity:1}],{duration:420,easing:'cubic-bezier(.22,1,.36,1)'});
  d.__a=a;a.onfinish=a.oncancel=function(){c.style.overflow='';if(d.__a===a)d.__a=null;refreshST()};
}
function closeAcc(d,c){
  if(reduce||!c.animate){d.open=false;setLabel(d);return}
  var cs=getComputedStyle(c),h=c.offsetHeight,pt=cs.paddingTop,pb=cs.paddingBottom;
  c.style.overflow='hidden';
  var a=c.animate([{height:h+'px',paddingTop:pt,paddingBottom:pb,opacity:1},{height:'0px',paddingTop:'0px',paddingBottom:'0px',opacity:0}],{duration:320,easing:'cubic-bezier(.4,0,.2,1)'});
  d.__a=a;var m=$('.more',d);if(m)m.textContent='Read more';
  a.onfinish=function(){d.open=false;c.style.overflow='';d.__a=null;setLabel(d);refreshST()};
  a.oncancel=function(){c.style.overflow=''};
}
$$('.svc-grid details,.faq details').forEach(function(d){
  var s=$('summary',d),c=$('.body,.a',d),exclusive=!!d.closest('.faq');
  setLabel(d);
  d.addEventListener('toggle',function(){if(!d.__a)setLabel(d)});
  if(!s||!c)return;
  s.addEventListener('click',function(e){
    e.preventDefault();
    if(d.__a){d.__a.cancel();d.__a=null}
    if(d.open){closeAcc(d,c)}
    else{
      if(exclusive)$$('details[open]',d.parentNode).forEach(function(o){if(o!==d){var oc=$('.body,.a',o);if(oc)closeAcc(o,oc)}});
      openAcc(d,c);
    }
  });
});
})();

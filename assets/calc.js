/* Property tax and quotation calculator. Logic ported from the supplied sample calculator. */
(function(){
'use strict';
var sec=document.getElementById('calculator');if(!sec)return;
/* ===== EDIT HERE: tax percentages and standard fees ===== */
var RATES={stamp:.02,town:.01,atFiler:.015,atNon:.03,gtFiler:.045,gtNon:.075};
var FEES={office:25000,registrar:70000,lawyer:30000}; /* from the sample quotation; adjust to your standard fees */
var FIRM={name:'N-WA Law Associates & Corporate Consultants',addr:'Office No. 18, Grey Noor Tower & Shopping Mall, Near Chappal Courtyard, Scheme No. 33, Karachi',phone:'+92 340 4749503',wa:'923404749503',email:'nwalawassociates@gmail.com'};
var TYPES={res_open:'Residential Open Plot',res_built:'Residential Built-up',comm_open:'Commercial Open Plot',comm_built:'Commercial Built-up',flat:'Flat / Apartment',ind_open:'Industrial Open Plot',ind_built:'Industrial Built-up'};
var DNAME={central:'Central',east:'East',west:'West',south:'South',malir:'Malir',korangi:'Korangi'};
var $=function(i){return document.getElementById(i)},esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var money=function(n){return 'Rs. '+Math.round(n).toLocaleString('en-PK')};
var st={d:'',area:'',cat:'',fbr:null,last:null,ref:'',ready:false};
function newRef(){st.ref='NWA-'+new Date().getFullYear()+'-'+(Math.floor(Math.random()*9000)+1000);$('cRef').textContent=st.ref}
function load(src,cb){var s=document.createElement('script');s.src=src;s.async=true;s.onload=cb;s.onerror=function(){cb&&cb(new Error(src))};document.head.appendChild(s)}
var started=false;
function start(){
  if(started)return;started=true;$('cArea').placeholder='Loading rates...';
  load('assets/rates.js',function(){st.ready=!!window.NWA_DC;$('cArea').placeholder=st.ready?'Type area / society name':'Rates could not load'});
  load('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
  load('assets/pdf-logo.js');
}
if('IntersectionObserver' in window)new IntersectionObserver(function(e,o){if(e[0].isIntersecting){start();o.disconnect()}},{rootMargin:'900px'}).observe(sec);else start();
['cDistrict','cArea'].forEach(function(i){$(i).addEventListener('focus',start)});

function areaSearch(){
  var q=$('cArea').value.trim().toLowerCase(),dr=$('cDrop');
  if(!q||!st.d||!st.ready){dr.classList.remove('show');return}
  var list=Object.keys(NWA_DC[st.d].areas).filter(function(n){return n.toLowerCase().indexOf(q)>-1}).slice(0,12);
  dr.innerHTML=list.length?list.map(function(n){return '<button type="button" data-n="'+esc(n)+'">'+esc(n)+'<small>Category '+esc(NWA_DC[st.d].areas[n])+'</small></button>'}).join(''):'<button type="button" disabled>No area found in this district</button>';
  dr.classList.add('show');
}
function findFbr(name){
  var words=name.toLowerCase().split(' ').filter(function(w){return w.length>1}),best=null,bs=0,low=name.toLowerCase();
  NWA_FBR.forEach(function(f){
    var fl=f.area.toLowerCase(),sc=0;
    words.forEach(function(w){if(fl.indexOf(w)>-1)sc+=2;else if(w.length>3&&fl.indexOf(w.slice(0,-1))>-1)sc+=1});
    fl.split(' ').forEach(function(w){if(w.length>2&&low.indexOf(w)>-1)sc+=1});
    if(sc>bs){bs=sc;best=f}
  });
  return bs>=1?best:null;
}
function pick(n){
  st.area=n;st.cat=NWA_DC[st.d].areas[n];st.fbr=findFbr(n);$('cArea').value=n;$('cDrop').classList.remove('show');
  $('cInfo').textContent='DC Category '+st.cat+(st.fbr?' · FBR area matched: '+st.fbr.area:' · No FBR match, enter FBR rate below');
  calc();
}
function compute(){
  var area=+$('cSize').value||0,floors=+$('cFloors').value||1,pt=$('cType').value,filer=$('cFiler').checked;
  if(!st.d||!st.cat||!area)return null;
  var r=NWA_DC[st.d].rates[st.cat],rate=r[pt]||0;
  if(pt==='res_built'&&floors>1)rate=r.res_built*(1+.25*(floors-1));
  var sqftUnit=(pt==='flat'||pt==='ind_built'),dc=rate*area,
  man=+$('cFbr').value||0,fr=man>0?man:(st.fbr?st.fbr[pt]||0:0),fbrVal=fr*(sqftUnit?area:area*9),
  stamp=dc*RATES.stamp,at=dc*(filer?RATES.atFiler:RATES.atNon),town=$('cTown').checked?dc*RATES.town:0,
  gt=fbrVal*(filer?RATES.gtFiler:RATES.gtNon),fees=$('cFees').checked?FEES.office+FEES.registrar+FEES.lawyer:0;
  return{area:area,pt:pt,filer:filer,rate:rate,unit:sqftUnit?'sq.ft':'sq.yd',dc:dc,fbrVal:fbrVal,fbrRate:fr,stamp:stamp,at:at,town:town,gt:gt,fees:fees,
    buyer:stamp+at+fees,seller:gt+town,townOn:$('cTown').checked,feesOn:$('cFees').checked};
}
function calc(){
  var s=compute(),out=$('cOut'),act=$('cAct');st.last=s;
  if(!s){out.innerHTML='<div class="cempty">Select district, area, property type and size to see the estimate.</div>';act.hidden=true;return}
  var f=s.filer?'Filer':'Non-Filer',h='';
  if(!s.rate)h+='<p class="cwarn">No DC rate is listed for this property type in this category. Please choose another type or contact us.</p>';
  h+='<div class="cmetrics"><div><b>'+money(s.dc)+'</b><span>DC VALUE</span></div><div><b>'+(s.fbrVal?money(s.fbrVal):'N/A')+'</b><span>FBR VALUE</span></div></div>';
  h+='<table class="ctab"><thead><tr><th colspan="2">'+f+' rate · paid by purchaser</th></tr></thead><tr><td>Stamp Duty<small>'+(RATES.stamp*100)+'% of DC value</small></td><td>'+money(s.stamp)+'</td></tr>'+
  '<tr><td>Advance Tax<small>'+((s.filer?RATES.atFiler:RATES.atNon)*100)+'% ('+f+') of DC value</small></td><td>'+money(s.at)+'</td></tr>'+
  (s.feesOn?'<tr><td>Biometric &amp; inspection (office expenses)</td><td>'+money(FEES.office)+'</td></tr><tr><td>Sub-Registrar fees</td><td>'+money(FEES.registrar)+'</td></tr><tr><td>Lawyer fees</td><td>'+money(FEES.lawyer)+'</td></tr>':'')+
  '<tr class="tot"><td>Total</td><td>'+money(s.buyer)+'</td></tr></table>';
  h+='<table class="ctab"><thead><tr><th colspan="2">'+f+' rate · paid by seller</th></tr></thead><tr><td>Gain Tax<small>'+((s.filer?RATES.gtFiler:RATES.gtNon)*100)+'% ('+f+') of FBR value</small></td><td>'+(s.fbrVal?money(s.gt):'N/A')+'</td></tr>'+
  (s.townOn?'<tr><td>Town Tax<small>'+(RATES.town*100)+'% of DC value</small></td><td>'+money(s.town)+'</td></tr>':'')+
  '<tr class="tot"><td>Total</td><td>'+money(s.seller)+'</td></tr></table>';
  out.innerHTML=h;act.hidden=false;
}
function addr(){
  var s=st.last,u=$('cAddr').value.trim();
  return (u?u+'. ':'')+TYPES[s.pt]+', '+s.area.toLocaleString()+' '+s.unit+', '+st.area+', '+DNAME[st.d]+' District, Karachi.';
}
function summary(){
  var s=st.last;
  return 'Quotation '+st.ref+' - '+FIRM.name+'\nClient: '+($('cName').value.trim()||'-')+'\nProperty: '+addr()+'\nDC value: '+money(s.dc)+(s.fbrVal?' | FBR value: '+money(s.fbrVal):'')+
  '\nPaid by purchaser: '+money(s.buyer)+'\nPaid by seller: '+money(s.seller)+'\n(Estimate. Final amounts are confirmed at registration.)';
}
/* ===== PDF (jsPDF) ===== */
function buildPdf(){
  if(!window.jspdf)return null;
  var s=st.last,f=s.filer?'FILER RATE':'NON-FILER RATE',d=new window.jspdf.jsPDF({unit:'pt',format:'a4'}),W=595,M=40,y=40,NAVY=[36,64,101];
  function T(t,x,yy,o){d.text(String(t),x,yy,o)}
  function font(b,sz,c){d.setFont('helvetica',b?'bold':'normal');d.setFontSize(sz);d.setTextColor.apply(d,c||[30,30,30])}
  if(window.NWA_LOGO)try{d.addImage(window.NWA_LOGO,'PNG',M,y,46,46*(window.NWA_LOGO_AR||1.38))}catch(e){}
  font(1,15,NAVY);T('N-WA Law Associates',M+60,y+18);font(1,9,NAVY);T('& CORPORATE CONSULTANTS',M+60,y+32);
  font(0,8.5,[80,80,80]);
  d.splitTextToSize(FIRM.addr,230).forEach(function(l,i){T(l,W-M,y+8+i*11,{align:'right'})});
  T(FIRM.phone+'  |  '+FIRM.email,W-M,y+40,{align:'right'});
  y+=72;d.setDrawColor.apply(d,NAVY);d.setLineWidth(1.2);d.line(M,y,W-M,y);y+=22;
  d.setFillColor.apply(d,NAVY);d.roundedRect(W/2-120,y,240,32,5,5,'F');font(1,17,[255,255,255]);T('QUOTATION SHEET',W/2,y+22,{align:'center'});y+=48;
  font(0,9,[90,90,90]);T('Ref: '+st.ref,M,y);T('Date: '+new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'long',year:'numeric'}),W-M,y,{align:'right'});y+=10;
  d.setDrawColor(40);d.setLineWidth(.7);
  function row(h,cells,widths,o){ /* draws one table row, returns new y */
    o=o||{};var x=M+(o.ind||0),lines=cells.map(function(c,i){return d.splitTextToSize(String(c),widths[i]-14)}),
    hh=Math.max(h,Math.max.apply(null,lines.map(function(l){return l.length}))*12+10);
    if(o.fill){d.setFillColor.apply(d,o.fill);d.rect(x,y,widths.reduce(function(a,b){return a+b},0),hh,'F')}
    cells.forEach(function(c,i){d.rect(x,y,widths[i],hh,'S');font(o.bold||(i===1&&o.num),o.sz||10,o.color);
      var ty=y+hh/2-(lines[i].length-1)*6+3.5;lines[i].forEach(function(l,k){T(l,(o.right&&i===1)?x+widths[i]-7:x+7,ty+k*12,(o.right&&i===1)?{align:'right'}:undefined)});x+=widths[i]});
    y+=hh;
  }
  row(24,['Client Name',$('cName').value.trim()||'-'],[130,385],{bold:1,fill:[238,243,250],color:NAVY});
  d.setFillColor(238,243,250);
  row(24,['Property Address',addr()],[130,385],{bold:1,color:NAVY,fill:[238,243,250]});
  function block(title,sub,rows,tot){
    y+=22;var w=[200,110,205],ind=0;
    d.rect(M,y,515,40,'S');font(1,14);T(title,W/2,y+17,{align:'center'});font(0,9.5);T(sub,W/2,y+31,{align:'center'});y+=40;
    row(22,['Govt. Taxes','Values','Tax Detail'],w,{bold:1,color:NAVY,sz:9.5});
    rows.forEach(function(r){row(22,[r[0],r[1],r[2]||''],w,{num:1,sz:9.5,right:0})});
    row(24,['Total',tot,''],[200,110,205],{bold:1,fill:[225,225,225],sz:11,num:1});
  }
  var rb=[['Stamp Duty',money(s.stamp),(RATES.stamp*100)+'% of DC value'],['Advance Tax',money(s.at),(s.filer?'Filer '+RATES.atFiler*100:'Non-Filer '+RATES.atNon*100)+'% of DC value']];
  if(s.feesOn)rb.push(['Biometric & Inspection Print (Office Expenses)',money(FEES.office),''],['Sub-Registrar Fees',money(FEES.registrar),''],['Lawyer Fees',money(FEES.lawyer),'']);
  block(f,'Paid by Purchaser',rb,money(s.buyer));
  var rs=[['Gain Tax',s.fbrVal?money(s.gt):'N/A',(s.filer?'Filer '+RATES.gtFiler*100:'Non-Filer '+RATES.gtNon*100)+'% of FBR value']];
  if(s.townOn)rs.push(['Town Tax',money(s.town),(RATES.town*100)+'% of DC value']);
  block(f,'Paid by Seller',rs,money(s.seller));
  y+=26;d.setFillColor(192,0,0);d.rect(M,y,515,32,'F');font(1,10,[255,255,255]);
  T('Note: DC Value: '+money(s.dc)+(s.fbrVal?'  and  FBR Value: '+money(s.fbrVal):''),W/2,y+20,{align:'center'});y+=48;
  font(0,8.5,[110,110,110]);d.splitTextToSize('This is a computer-generated estimate based on the DC and FBR rate tables. Final amounts are confirmed by the concerned department at the time of registration. Valid for guidance only.',515).forEach(function(l,i){T(l,M,y+i*11)});
  d.setDrawColor(0);d.setLineWidth(1.2);d.line(0,790,W,790);font(1,9,[20,20,20]);
  T(FIRM.addr,W/2,806,{align:'center'});font(0,8.5,[60,60,60]);T(FIRM.phone+'  |  '+FIRM.email,W/2,819,{align:'center'});
  return d.output('blob');
}
function toast(t){var e=document.createElement('div');e.className='ctoast';e.textContent=t;document.body.appendChild(e);setTimeout(function(){e.remove()},4200)}
function getPdf(){
  if(!st.last){toast('Please complete the calculation first.');return null}
  var b=buildPdf();if(!b)toast('PDF tool is still loading or blocked. Please check your internet and try again.');return b;
}
function download(b){var a=document.createElement('a'),n=st.ref+'-Quotation.pdf';a.href=URL.createObjectURL(b);a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},4000)}
function fileOf(b){try{return new File([b],st.ref+'-Quotation.pdf',{type:'application/pdf'})}catch(e){return null}}
$('cDl').onclick=function(){var b=getPdf();if(b)download(b)};
$('cShare').onclick=function(){var b=getPdf();if(!b)return;var f=fileOf(b);if(f&&navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],title:'Quotation '+st.ref,text:summary()}).catch(function(){});else{download(b);toast('PDF downloaded.')}};
function viaApp(kind){
  var b=getPdf();if(!b)return;var f=fileOf(b),txt=summary();
  if(kind==='wa'&&f&&navigator.canShare&&navigator.canShare({files:[f]})&&/Android|iPhone|iPad/i.test(navigator.userAgent)){navigator.share({files:[f],text:txt}).catch(function(){});return}
  download(b);toast('PDF downloaded. Please attach it in '+(kind==='wa'?'WhatsApp':'your email')+'.');
  var url=kind==='wa'?'https://wa.me/'+FIRM.wa+'?text='+encodeURIComponent(txt):'mailto:'+FIRM.email+'?subject='+encodeURIComponent('Quotation '+st.ref)+'&body='+encodeURIComponent(txt);
  setTimeout(function(){kind==='wa'?window.open(url,'_blank','noopener'):(location.href=url)},700);
}
$('cWa').onclick=function(){viaApp('wa')};$('cMail').onclick=function(){viaApp('mail')};
$('cReset').onclick=function(){
  ['cSize','cFbr','cName','cAddr','cArea'].forEach(function(i){$(i).value=''});$('cFloors').value=1;$('cDistrict').selectedIndex=0;$('cType').selectedIndex=0;
  $('cFiler').checked=false;$('cTown').checked=true;$('cFees').checked=true;st.d=st.area=st.cat='';st.fbr=null;$('cInfo').textContent='';newRef();calc();
};
$('cDistrict').onchange=function(){st.d=this.value;st.area=st.cat='';st.fbr=null;$('cArea').value='';$('cInfo').textContent='';$('cDrop').classList.remove('show');calc()};
$('cArea').oninput=areaSearch;
$('cDrop').addEventListener('click',function(e){var b=e.target.closest('button[data-n]');if(b)pick(b.getAttribute('data-n'))});
document.addEventListener('click',function(e){if(!e.target.closest('.cf'))$('cDrop').classList.remove('show')});
['cType','cSize','cFloors','cFbr','cFiler','cTown','cFees'].forEach(function(i){$(i).addEventListener('input',calc);$(i).addEventListener('change',calc)});
if(!(navigator.canShare&&navigator.share))$('cShare').hidden=true;
newRef();calc();
})();

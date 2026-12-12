/* Dashboard: SVG charts + calculators. Every number traces to Tables 4-6 or Equations (1)-(3). */
(function(){
  var D={ // Table 5 / 4 / 6 values, verbatim from the paper
    t5:[{k:'dash.cNormal',inn:12.4,out:1.8,E:85.48},{k:'dash.cRain',inn:148.5,out:4.2,E:97.17},{k:'dash.cNoC',inn:148.5,out:8.6,E:94.21}],
    t4:[{k:'dash.c4.a',v:3.42,n:30,r:'0–200 NTU'},{k:'dash.c4.b',v:2.85,n:30,r:'0–50 NTU'},{k:'dash.c4.c',v:4.10,n:25,r:'0–500 mg/L'}],
    tds:{min:108.0,max:115.0,avg:112.5,lim:300},
    lora:{sent:1500,recv:1480,pdr:98.67,rssi:-98,snr:6.5,dist:450}
  };
  var st={scale:'log',built:false};
  var $=function(id){return document.getElementById(id);};
  var f=function(s,o){return String(s).replace(/\{(\w+)\}/g,function(_,k){return o[k];});};
  var Ecalc=function(a,b){return (a-b)/a*100;};
  var ntu=function(v){return L.n(v,1);};

  function shell(){
    var h=document.getElementById('v-dashboard');
    h.innerHTML=
    '<div class="wrap sec dash">'+
    '<span class="eyebrow" data-i18n="dash.eyebrow"></span><h1 class="h-sec" data-i18n="dash.title"></h1><p class="lead" data-i18n="dash.lead"></p>'+
    '<div class="dgrid">'+
      '<article class="card d-wide rv"><header class="dh"><div><h2 class="h3" data-i18n="dash.c1.t"></h2><p class="sub" data-i18n="dash.c1.s"></p></div>'+
        '<div class="tog" role="group"><span class="tog-l" data-i18n="dash.scale"></span><button type="button" data-sc="lin" data-i18n="dash.lin"></button><button type="button" data-sc="log" data-i18n="dash.log"></button></div></header>'+
        '<div class="legend"><span class="lg s0" data-i18n="dash.in"></span><span class="lg s1" data-i18n="dash.out"></span><span class="lg lim" data-i18n="dash.limit"></span></div>'+
        '<div class="cbox" id="c1"></div></article>'+

      '<article class="card rv" style="--d:.06s"><h2 class="h3" data-i18n="dash.calc1.t"></h2><p class="sub ltr-s" id="eq1txt"></p>'+
        '<div class="presets"><button type="button" class="chip" data-p="0" data-i18n="dash.p1"></button><button type="button" class="chip" data-p="1" data-i18n="dash.p2"></button><button type="button" class="chip" data-p="2" data-i18n="dash.p3"></button></div>'+
        '<label class="fld"><span data-i18n="dash.calc1.in"></span><input type="number" id="inIn" min="0.1" step="0.1" value="12.4" inputmode="decimal"></label>'+
        '<label class="fld"><span data-i18n="dash.calc1.out"></span><input type="number" id="inOut" min="0" step="0.1" value="1.8" inputmode="decimal"></label>'+
        '<div class="res"><span class="res-l" data-i18n="dash.calc1.res"></span><output class="res-v ltr" id="resE" aria-live="polite"></output></div>'+
        '<div class="meter"><i id="resBar"></i></div><p class="chipst" id="resSt"></p></article>'+

      '<article class="card rv"><header class="dh"><div><h2 class="h3" data-i18n="dash.c2.t"></h2><p class="sub" data-i18n="dash.c2.s"></p></div></header><div class="cbox" id="c2"></div></article>'+
      '<article class="card rv" style="--d:.06s"><header class="dh"><div><h2 class="h3" data-i18n="dash.c3.t"></h2><p class="sub" data-i18n="dash.c3.s"></p></div></header><div class="cbox" id="c3"></div><p class="note" data-i18n="dash.c3.n"></p></article>'+

      '<article class="card rv"><header class="dh"><div><h2 class="h3" data-i18n="dash.c4.t"></h2><p class="sub" data-i18n="dash.c4.s"></p></div></header><div class="cbox" id="c4"></div></article>'+
      '<article class="card rv" style="--d:.06s"><header class="dh"><div><h2 class="h3" data-i18n="dash.c5.t"></h2><p class="sub" data-i18n="dash.c5.s"></p></div></header><div class="cbox" id="c5"></div><p class="note" data-i18n="dash.c5.n"></p></article>'+

      '<article class="card rv"><header class="dh"><div><h2 class="h3" data-i18n="dash.c6.t"></h2><p class="sub" data-i18n="dash.c6.s"></p></div></header>'+
        '<div class="lora"><div class="cbox donutbox" id="c6"></div><dl class="stats" id="c6s"></dl></div>'+
        '<h3 class="h4" data-i18n="dash.calc3.t"></h3>'+
        '<div class="two"><label class="fld"><span data-i18n="dash.calc3.s"></span><input type="number" id="pSent" min="1" step="1" value="1500" inputmode="numeric"></label>'+
        '<label class="fld"><span data-i18n="dash.calc3.r"></span><input type="number" id="pRecv" min="0" step="1" value="1480" inputmode="numeric"></label></div>'+
        '<div class="res"><span class="res-l" data-i18n="dash.calc3.res"></span><output class="res-v ltr" id="resP" aria-live="polite"></output></div></article>'+

      '<article class="card rv" style="--d:.06s"><h2 class="h3" data-i18n="dash.calc2.t"></h2><p class="sub" id="calc2n"></p>'+
        '<label class="fld rng"><span><span data-i18n="dash.calc2.q"></span> <b class="ltr" id="qVal"></b></span><input type="range" id="inQ" min="1" max="40" step="0.5" value="15"></label>'+
        '<label class="fld rng"><span><span data-i18n="dash.calc2.d"></span> <b class="ltr" id="dVal"></b></span><input type="range" id="inD" min="20" max="80" step="1" value="40"></label>'+
        '<dl class="stats"><div><dt data-i18n="dash.calc2.a"></dt><dd class="ltr" id="aOut"></dd></div><div><dt data-i18n="dash.calc2.r"></dt><dd class="ltr big" id="rOut"></dd></div></dl>'+
        '<div class="ratebar" id="rateBar" aria-hidden="true"><i class="band"></i><i class="mark" id="rateMark"></i></div>'+
        '<p class="note" id="rateX"></p><p class="note" data-i18n="dash.calc2.ref"></p></article>'+
    '</div>'+
    '<div id="ujiHost"></div>'+
    '<p class="note src-n"><strong data-i18n="dash.src"></strong>: Tables 4, 5, 6 · Eq. (1)–(3) · <span data-i18n="dash.trace"></span></p>'+
    '</div>';
    st.built=true;
    h.querySelector('.tog').onclick=function(e){var b=e.target.closest('[data-sc]');if(!b)return;st.scale=b.dataset.sc;render();};
    h.querySelector('.presets').onclick=function(e){var b=e.target.closest('[data-p]');if(!b)return;var r=D.t5[+b.dataset.p];$('inIn').value=r.inn;$('inOut').value=r.out;calc1();};
    ['inIn','inOut'].forEach(function(i){$(i).oninput=calc1;});
    ['pSent','pRecv'].forEach(function(i){$(i).oninput=calcP;});
    ['inQ','inD'].forEach(function(i){$(i).oninput=calc2;});
  }

  function render(){
    var rtl=L.isRtl();
    /* togglers */
    document.querySelectorAll('#v-dashboard .tog button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.sc===st.scale);});
    /* C1 */
    var cats=D.t5.map(function(r){var c=L.t(r.k);return {label:c,vals:[r.inn,r.out],tips:[c+' · '+L.t('dash.tip.in')+': '+ntu(r.inn)+' NTU',c+' · '+L.t('dash.tip.out')+': '+ntu(r.out)+' NTU']};});
    var lg=st.scale==='log';
    $('c1').innerHTML=CH.bars({w:680,h:350,cats:cats,scale:st.scale,min:lg?1:0,max:lg?300:160,ticks:lg?[1,3,10,30,100,300]:[0,40,80,120,160],tickFmt:function(t){return L.n(t);},fmt:ntu,limit:{v:3,label:L.t('dash.limit'),noLabel:true},barW:52,ariaLabel:L.t('dash.c1.t'),wrapN:18});
    CH.mount($('c1'));
    /* C2 */
    var c2=D.t5.map(function(r,i){var e=Ecalc(r.inn,r.out);var c=L.t(r.k);return {label:c,vals:[e],fill:['s'+i],tips:[c+': E = (NTU in − NTU out) / NTU in × 100 = ('+ntu(r.inn)+' − '+ntu(r.out)+') / '+ntu(r.inn)+' × 100 = '+L.n(e,2)+'%']};});
    $('c2').innerHTML=CH.bars({w:520,h:330,cats:c2,min:0,max:100,ticks:[0,25,50,75,100],tickFmt:function(t){return t+'%';},fmt:function(v){return L.n(v,2)+'%';},barW:64,ariaLabel:L.t('dash.c2.t'),wrapN:14});
    CH.mount($('c2'));
    /* C3 */
    var r3=D.t5[1],r3b=D.t5[2];
    var c3=[{k:'dash.c3.a',v:r3.inn},{k:'dash.c3.b',v:r3b.out},{k:'dash.c3.c',v:r3.out}].map(function(x,i){return {label:L.t(x.k),vals:[x.v],fill:['s'+i],tips:[L.t(x.k)+': '+ntu(x.v)+' NTU']};});
    $('c3').innerHTML=CH.bars({w:520,h:330,cats:c3,scale:'log',min:1,max:300,ticks:[1,3,10,30,100,300],tickFmt:function(t){return L.n(t);},fmt:ntu,limit:{v:3,label:L.t('dash.limit')},barW:64,ariaLabel:L.t('dash.c3.t'),wrapN:14});
    CH.mount($('c3'));
    /* C4 */
    var c4=D.t4.map(function(r,i){return {label:L.t(r.k),vals:[r.v],fill:['s'+i],tips:[L.t(r.k)+': MAPE '+L.n(r.v,2)+'% · n = '+r.n+' · '+r.r]};});
    $('c4').innerHTML=CH.bars({w:520,h:330,cats:c4,min:0,max:5,ticks:[0,1,2,3,4,5],tickFmt:function(t){return t+'%';},fmt:function(v){return L.n(v,2);},limit:{v:4.5,label:L.t('dash.c4.lim')},barW:64,ariaLabel:L.t('dash.c4.t'),wrapN:14});
    CH.mount($('c4'));
    /* C5 bullet */
    $('c5').innerHTML=tds();CH.mount($('c5'));
    /* C6 donut + stats */
    $('c6').innerHTML=CH.donut(D.lora.pdr,L.t('dash.c6.t'),160);CH.animDonut($('c6'));
    var s6=[[L.n(D.lora.recv)+' / '+L.n(D.lora.sent),L.t('dash.c6.pkt')],[L.n(D.lora.rssi)+' dBm',L.t('dash.c6.rssi')],['+'+L.n(D.lora.snr,1)+' dB',L.t('dash.c6.snr')]];
    $('c6s').innerHTML=s6.map(function(x){return '<div><dd class="ltr big">'+L.esc(x[0])+'</dd><dt>'+L.bidi(x[1])+'</dt></div>';}).join('');
    calc1();calcP();calc2();
  }

  function tds(){
    var W=560,H=170,rtl=L.isRtl(),m=22,iw=W-2*m,y=70,bh=30;
    var X=function(v){var p=v/D.tds.lim*iw;return rtl?W-m-p:m+p;};
    var xa=X(0),xb=X(D.tds.avg),xl=X(D.tds.lim);
    var x0=Math.min(xa,xb),w=Math.abs(xb-xa);
    var s='<svg viewBox="0 0 '+W+' '+H+'" class="chart" role="img" aria-label="'+L.esc(L.t('dash.c5.t'))+'">';
    s+='<rect class="trk" x="'+m+'" y="'+y+'" width="'+iw+'" height="'+bh+'" rx="8"/>';
    s+='<rect class="bar s0" data-tip="'+L.esc(L.t('dash.c5.avg')+' ('+L.n(D.tds.min,1)+'–'+L.n(D.tds.max,1)+' mg/L)')+'" x="'+x0+'" y="'+y+'" width="'+w+'" height="'+bh+'" rx="8" style="transform-origin:'+xa+'px '+y+'px;transform-box:view-box" tabindex="0"/>';
    s+='<rect class="rng" x="'+Math.min(X(D.tds.min),X(D.tds.max))+'" y="'+(y-6)+'" width="'+Math.max(Math.abs(X(D.tds.max)-X(D.tds.min)),3)+'" height="'+(bh+12)+'" rx="2"/>';
    s+='<line class="limit" x1="'+xl+'" x2="'+xl+'" y1="'+(y-16)+'" y2="'+(y+bh+16)+'"/>';
    s+=CH.text(xb,y-18,[L.t('dash.c5.avg')],'val','middle');
    s+=CH.text(xl,y+bh+34,[L.t('dash.c5.lim')],'limit-t',rtl?'start':'end');
    [0,100,200,300].forEach(function(t){s+='<text class="tick" x="'+X(t)+'" y="'+(y+bh+34)+'" text-anchor="middle" style="'+(t===300?'display:none':'')+'">'+L.n(t)+'</text>';});
    return s+'</svg>';
  }

  function calc1(){
    var a=parseFloat($('inIn').value),b=parseFloat($('inOut').value);
    var ok=a>0&&b>=0&&b<=a;
    $('eq1txt').innerHTML='<span class="ltr">E (%) = (NTU<sub>in</sub> − NTU<sub>out</sub>) / NTU<sub>in</sub> × 100</span>';
    if(!ok){$('resE').textContent='–';$('resBar').style.width='0';$('resSt').textContent='';$('resSt').className='chipst';return;}
    var e=Ecalc(a,b);$('resE').textContent=L.n(e,2)+'%';$('resBar').style.width=Math.max(0,Math.min(e,100))+'%';
    var good=b<3;
    $('resSt').textContent=(good?'✓ ':'✗ ')+L.t(good?'dash.calc1.ok':'dash.calc1.bad');$('resSt').className='chipst '+(good?'good':'bad');
  }
  function calcP(){
    var s=parseFloat($('pSent').value),r=parseFloat($('pRecv').value);
    if(!(s>0&&r>=0&&r<=s)){$('resP').textContent='–';return;}
    $('resP').textContent=L.n(r/s*100,2)+'%';
  }
  function calc2(){
    var q=parseFloat($('inQ').value),d=parseFloat($('inD').value);
    var A=Math.PI*Math.pow(d/200,2),rate=q*60/1000/A;
    $('qVal').textContent=L.n(q,1)+' L/min';$('dVal').textContent=L.n(d)+' cm';
    $('aOut').textContent=L.n(A,3)+' m²';$('rOut').textContent=L.n(rate,2)+' m/h';
    $('rateX').textContent=f(L.t('dash.calc2.x'),{x:L.n(rate/0.3,1)});
    $('calc2n').textContent=L.t('dash.calc2.n');
    /* log scale 0.05 .. 20 m/h */
    var pos=function(v){return (Math.log10(v)-Math.log10(0.05))/(Math.log10(20)-Math.log10(0.05))*100;};
    var bar=$('rateBar'),rtl=L.isRtl();
    bar.querySelector('.band').style.cssText='inset-inline-start:'+pos(0.1)+'%;width:'+(pos(0.3)-pos(0.1))+'%';
    $('rateMark').style.insetInlineStart=Math.min(Math.max(pos(rate),0),100)+'%';
  }

  function fill(){
    if(!st.built)shell();
    var h=document.getElementById('v-dashboard');
    L.apply(h);render();L.reveal(h);
    if(window.Uji&&st.ujiLang!==L.cur){st.ujiLang=L.cur;Uji.mount($('ujiHost'),
      function(){return {inn:parseFloat($('inIn').value),out:parseFloat($('inOut').value)};},
      function(a,b){$('inIn').value=a;$('inOut').value=b;calc1();$('inIn').closest('.card').scrollIntoView({behavior:'smooth',block:'center'});});}
  }
  window.Dash={fill:fill,rerender:function(){if(st.built){render();}}};
})();

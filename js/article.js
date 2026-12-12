/* Article view: tabs, TOC with scroll-spy, tables/figures/equations, references, PDF page viewer */
(function(){
  var st={tab:0,page:1,zoom:100,built:false,spy:null};
  var PAGES=12,FILE='Eco-Friendly-Water-Purification-System-Tazakka-2026.pdf';
  var host=function(){return document.getElementById('v-artikel');};
  var A=function(){return L.art[L.cur];};

  function num(prefix,n){return '<span class="cap-n">'+L.esc(prefix)+' <span class="ltr">'+n+'</span>.</span> ';}

  function block(b,tabId,ctx){
    var h='';
    switch(b.t){
      case 'p':h='<p>'+L.rich(b.x)+'</p>';break;
      case 'kw':h='<p class="kw"><strong>'+L.bidi(b.l)+':</strong> '+L.bidi(b.x)+'</p>';break;
      case 'tbl':{
        var id='tbl-'+b.n;ctx.items.push({id:id,lvl:2,txt:L.t('art.tbl')+' '+b.n});
        h='<figure class="tbl" id="'+id+'"><figcaption>'+num(L.t('art.tbl'),b.n)+L.bidi(b.cap)+'</figcaption><div class="tbl-wrap"><table><thead><tr>';
        b.head.forEach(function(c){h+='<th>'+L.bidi(c)+'</th>';});h+='</tr></thead><tbody>';
        b.rows.forEach(function(r){h+='<tr>';r.forEach(function(c,ci){
          var o=typeof c==='string'?{x:c}:c;
          var cell=ci===0&&b.head.length>3&&b.n===2?'th':'td';
          h+='<'+cell+(o.rs?' rowspan="'+o.rs+'"':'')+(cell==='th'?' scope="row"':'')+'>'+L.bidi(o.x)+'</'+cell+'>';});h+='</tr>';});
        h+='</tbody></table></div></figure>';break;}
      case 'fig':{
        var fid='fig-'+b.n;ctx.items.push({id:fid,lvl:2,txt:L.t('art.fig')+' '+b.n});
        h='<figure class="fig" id="'+fid+'"><button type="button" class="fig-btn" data-lb="'+(b.n-1)+'" aria-label="'+L.esc(L.t('gal.open'))+'"><img src="'+b.src+'" alt="'+L.esc(b.alt)+'" loading="lazy"></button><figcaption>'+num(L.t('art.fig'),b.n)+L.bidi(b.cap)+'</figcaption></figure>';break;}
      case 'eq':{
        var eid='eq-'+b.n;ctx.items.push({id:eid,lvl:2,txt:L.t('art.eq')+' ('+b.n+')'});
        h='<div class="eq" id="'+eid+'"><div class="eq-f" dir="ltr">'+L.art.eq[b.n]+'</div><div class="eq-n" dir="ltr">('+b.n+')</div></div>';break;}
    }
    return h;
  }

  function content(){
    var a=A(),tab=a.tabs[st.tab],ctx={items:[]},h='';
    var tid='t'+st.tab;
    if(tab.refs){
      h+='<h2 class="ch" id="'+tid+'-h">'+L.bidi(tab.title)+'</h2><ol class="refs">';
      L.art.refs.forEach(function(r,i){h+='<li id="ref-'+(i+1)+'" value="'+(i+1)+'"><span class="rn" dir="ltr">['+(i+1)+']</span> <span class="rt" '+(L.isRtl()?'dir="ltr" style="text-align:start"':'')+'>'+r+'</span></li>';});
      h+='</ol>';ctx.items.push({id:tid+'-h',lvl:1,txt:tab.title});
    }else{
      tab.secs.forEach(function(sec,si){
        var sid=tid+'-s'+si;
        if(si===0&&sec.n&&/^(Chapter|Bab|الفصل)/.test(sec.n)){
          h+='<h2 class="ch" id="'+sid+'"><span class="chn">'+L.bidi(sec.n)+'</span>'+L.bidi(sec.h)+'</h2>';
          ctx.items.push({id:sid,lvl:1,txt:sec.n+' · '+sec.h});
        }else if(sec.n){
          h+='<h3 class="sh" id="'+sid+'"><span class="rn" dir="ltr">'+L.esc(sec.n)+'</span> '+L.bidi(sec.h)+'</h3>';
          ctx.items.push({id:sid,lvl:1,txt:sec.n+' '+sec.h});
        }else{
          h+='<h2 class="ch" id="'+sid+'">'+L.bidi(sec.h)+'</h2>';ctx.items.push({id:sid,lvl:1,txt:sec.h});
        }
        sec.blocks.forEach(function(b){h+=block(b,tid,ctx);});
      });
    }
    return {html:h,toc:ctx.items};
  }

  function build(){
    var a=A();
    host().innerHTML=
    '<div class="wrap sec art">'+
      '<span class="eyebrow" data-i18n="art.eyebrow"></span>'+
      '<h1 class="h-sec art-t" lang="en" dir="ltr" data-i18n-plain="home.title"></h1>'+
      '<p class="authors"><span data-i18n="art.compiled"></span>: <span id="artAuth"></span></p>'+
      '<div class="tabs" role="tablist" id="artTabs" aria-label=""></div>'+
      '<div class="art-grid"><aside class="toc" id="artToc"><div class="toc-h" data-i18n="art.toc"></div><ul id="tocList"></ul></aside><article class="doc card" id="artDoc" tabindex="-1"></article></div>'+
      '<section class="pdf" id="pdfSec">'+
        '<h2 class="h-sec" data-i18n="art.pdfTitle"></h2><p class="lead" data-i18n="art.pdfLead"></p>'+
        '<div class="pdf-bar">'+
          '<div class="pgrp"><button type="button" class="ico" id="pPrev" data-i18n-aria="art.prev">‹</button>'+
          '<label class="plab"><span data-i18n="art.page"></span> <select id="pSel"></select> <span><span data-i18n="art.of"></span> <span class="ltr">'+PAGES+'</span></span></label>'+
          '<button type="button" class="ico" id="pNext" data-i18n-aria="art.next">›</button></div>'+
          '<div class="zgrp"><button type="button" class="ico" id="zOut" data-i18n-aria="art.zout">−</button>'+
          '<input type="range" id="zRange" min="50" max="300" step="10" value="100" aria-label="Zoom"><button type="button" class="ico" id="zIn" data-i18n-aria="art.zin">+</button>'+
          '<output id="zVal" class="ltr">100%</output></div>'+
          '<div class="dgrp"><button type="button" class="btn sm" id="dlBtn"></button><a class="btn sm ghost" id="dlTab" href="assets/paper.pdf" target="_blank" rel="noopener"></a></div>'+
        '</div>'+
        '<p class="note" id="dlMsg" role="status" hidden></p>'+
        '<div class="pdf-view" id="pdfView"><img id="pdfImg" alt="" decoding="async"></div>'+
      '</section>'+
    '</div>';
    var tabs=document.getElementById('artTabs');
    document.getElementById('dlBtn').onclick=download;
    document.getElementById('pPrev').onclick=function(){goPage(st.page-1);};
    document.getElementById('pNext').onclick=function(){goPage(st.page+1);};
    document.getElementById('pSel').onchange=function(){goPage(+this.value);};
    document.getElementById('zRange').oninput=function(){setZoom(+this.value);};
    document.getElementById('zIn').onclick=function(){setZoom(Math.min(300,st.zoom+25));};
    document.getElementById('zOut').onclick=function(){setZoom(Math.max(50,st.zoom-25));};
    host().addEventListener('click',function(e){
      var c=e.target.closest('.cite');
      if(c){e.preventDefault();gotoRef(+c.dataset.ref);return;}
      var tb=e.target.closest('[data-tab]');
      if(tb){setTab(+tb.dataset.tab,true);return;}
      var tc=e.target.closest('[data-toc]');
      if(tc){e.preventDefault();var el=document.getElementById(tc.dataset.toc);if(el)el.scrollIntoView({behavior:L.reduced()?'auto':'smooth',block:'start'});}
    });
    tabs.addEventListener('keydown',function(e){
      var n=A().tabs.length,k=e.key,d=k==='ArrowRight'?1:k==='ArrowLeft'?-1:0;
      if(L.isRtl())d=-d;if(!d)return;e.preventDefault();setTab((st.tab+d+n)%n,true,true);
    });
    st.built=true;
    window.addEventListener('scroll',spy,{passive:true});
  }

  function fill(){
    if(!st.built)build();
    var h=host();L.apply(h);
    h.querySelectorAll('[data-i18n-plain]').forEach(function(e){e.textContent=L.t(e.getAttribute('data-i18n-plain'));});
    document.getElementById('artAuth').innerHTML=L.art.authors.map(function(n){return L.bidi(n);}).join(L.isRtl()?'، ':', ');
    var tabs=document.getElementById('artTabs');tabs.setAttribute('aria-label',L.t('art.tabsAria'));
    tabs.innerHTML=A().tabs.map(function(t,i){return '<button type="button" role="tab" id="tab'+i+'" data-tab="'+i+'" aria-selected="'+(i===st.tab)+'" tabindex="'+(i===st.tab?0:-1)+'">'+L.bidi(t.title)+'</button>';}).join('');
    renderDoc();
    var sel=document.getElementById('pSel');sel.innerHTML='';for(var i=1;i<=PAGES;i++){var o=document.createElement('option');o.value=i;o.textContent=i;sel.appendChild(o);}
    sel.value=st.page;
    document.getElementById('dlBtn').textContent=L.t('art.dl');document.getElementById('dlTab').textContent=L.t('art.dlTab');
    goPage(st.page,true);setZoom(st.zoom,true);
  }

  function renderDoc(){
    var c=content(),doc=document.getElementById('artDoc');
    doc.setAttribute('role','tabpanel');doc.setAttribute('aria-labelledby','tab'+st.tab);
    doc.innerHTML=c.html;
    var ul=document.getElementById('tocList');
    ul.innerHTML=c.toc.map(function(i){return '<li class="l'+i.lvl+'"><a href="#" data-toc="'+i.id+'">'+L.bidi(i.txt)+'</a></li>';}).join('');
    st.spyItems=c.toc.map(function(i){return i.id;});
    spy();
  }

  function setTab(i,focus,scroll){
    st.tab=i;renderDoc();
    document.querySelectorAll('#artTabs [role=tab]').forEach(function(b,k){b.setAttribute('aria-selected',k===i);b.tabIndex=k===i?0:-1;});
    if(focus){var b=document.getElementById('tab'+i);if(b&&scroll)b.focus();}
    var top=document.getElementById('artTabs');if(top&&top.getBoundingClientRect().top<0)window.scrollTo({top:top.offsetTop+host().offsetTop-80,behavior:'auto'});
  }

  function gotoRef(n){
    var refsIdx=A().tabs.length-1;
    setTab(refsIdx,false);
    var el=document.getElementById('ref-'+n);
    if(el){el.scrollIntoView({block:'center',behavior:L.reduced()?'auto':'smooth'});el.classList.add('hl');setTimeout(function(){el.classList.remove('hl');},2200);}
  }

  function spy(){
    var toc=document.getElementById('tocList');if(!toc||!st.spyItems)return;
    var cur=null,y=window.innerHeight*0.28;
    st.spyItems.forEach(function(id){var el=document.getElementById(id);if(el&&el.getBoundingClientRect().top<=y)cur=id;});
    toc.querySelectorAll('a').forEach(function(a){var on=a.dataset.toc===cur;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
  }

  /* ---- PDF viewer ---- */
  function goPage(p,quiet){
    p=Math.max(1,Math.min(PAGES,p));st.page=p;
    var img=document.getElementById('pdfImg');
    img.src='assets/pages/p-'+(p<10?'0':'')+p+'.jpg';img.alt=L.t('art.pdfAlt')+' '+p;
    document.getElementById('pSel').value=p;
    document.getElementById('pPrev').disabled=p<=1;document.getElementById('pNext').disabled=p>=PAGES;
    if(!quiet)document.getElementById('pdfView').scrollTo(0,0);
  }
  function setZoom(z,quiet){
    st.zoom=z;var v=document.getElementById('pdfView'),img=document.getElementById('pdfImg');
    var base=Math.min(v.clientWidth-24,860)||600;
    img.style.width=Math.round(base*z/100)+'px';
    document.getElementById('zRange').value=z;document.getElementById('zVal').textContent=z+'%';
  }
  function download(){
    var msg=document.getElementById('dlMsg');if(msg)msg.hidden=true;
    var a=document.createElement('a');a.href='assets/paper.pdf';a.download=FILE;a.rel='noopener';
    document.body.appendChild(a);a.click();a.remove();
  }

  window.Art={fill:fill,build:build,openRef:gotoRef,resize:function(){if(st.built)setZoom(st.zoom,true);}};
})();

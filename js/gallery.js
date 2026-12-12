/* Gallery view + shared lightbox */
(function(){
  var ITEMS=[
    {src:'assets/fig1.png',cat:'filter',cap:'gal.c1',alt:'gal.alt1'},
    {src:'assets/fig2.png',cat:'iot',cap:'gal.c2',alt:'gal.alt2'},
    {src:'assets/logo.webp',cat:'id',cap:'gal.c3',alt:'gal.alt3'}
  ];
  var st={f:'all',list:ITEMS,i:0,open:false,from:null};
  var $=function(id){return document.getElementById(id);};

  function visible(){return st.f==='all'?ITEMS:ITEMS.filter(function(x){return x.cat===st.f;});}
  function fill(){
    var h=document.getElementById('v-galeri');
    var chips=['all','filter','iot','id'].map(function(k){return '<button type="button" class="chip" data-f="'+k+'" aria-pressed="'+(k===st.f)+'" data-i18n="gal.'+k+'"></button>';}).join('');
    h.innerHTML='<div class="wrap sec"><span class="eyebrow" data-i18n="gal.eyebrow"></span><h1 class="h-sec" data-i18n="gal.title"></h1><p class="lead" data-i18n="gal.lead"></p>'+
      '<div class="chips" role="group">'+chips+'</div><div class="gal" id="galGrid"></div></div>';
    h.querySelector('.chips').onclick=function(e){var b=e.target.closest('.chip');if(!b)return;st.f=b.dataset.f;
      h.querySelectorAll('.chip').forEach(function(c){c.setAttribute('aria-pressed',c.dataset.f===st.f);});grid();};
    grid();L.apply(h);
  }
  function grid(){
    var g=$('galGrid'),vis=visible();
    g.innerHTML=vis.map(function(x,i){
      var cls=x.cat==='id'?' sq':'';
      return '<button type="button" class="gi'+cls+' rv" style="--d:'+(i*.06)+'s" data-i="'+i+'" aria-label="'+L.esc(L.t('gal.open')+': '+L.t(x.alt))+'"><span class="gi-img"><img src="'+x.src+'" alt="'+L.esc(L.t(x.alt))+'" loading="lazy"></span><span class="gi-cap">'+L.bidi(L.t(x.cap))+'</span></button>';
    }).join('');
    g.onclick=function(e){var b=e.target.closest('.gi');if(b)open(+b.dataset.i,vis,b);};
    L.reveal(g);
  }
  function show(){
    var x=st.list[st.i];
    $('lbImg').src=x.src;$('lbImg').alt=L.t(x.alt);$('lbCap').innerHTML=L.bidi(L.t(x.cap))+' <span class="ltr" style="opacity:.6">('+(st.i+1)+'/'+st.list.length+')</span>';
    $('lbPrev').hidden=$('lbNext').hidden=st.list.length<2;
    $('lbPrev').setAttribute('aria-label',L.t('gal.prev'));$('lbNext').setAttribute('aria-label',L.t('gal.next'));$('lbX').setAttribute('aria-label',L.t('gal.close'));
  }
  function open(i,list,from){
    st.list=list||ITEMS;st.i=i;st.open=true;st.from=from||document.activeElement;
    $('lb').hidden=false;show();document.body.style.overflow='hidden';$('lbX').focus();
  }
  function close(){
    st.open=false;$('lb').hidden=true;document.body.style.overflow='';
    if(st.from&&st.from.focus)try{st.from.focus();}catch(e){}
  }
  function step(d){var n=st.list.length;st.i=(st.i+d+n)%n;show();}
  function init(){
    $('lbX').onclick=close;$('lbPrev').onclick=function(){step(-1);};$('lbNext').onclick=function(){step(1);};
    $('lb').addEventListener('click',function(e){if(e.target===this)close();});
    document.addEventListener('keydown',function(e){
      if(!st.open)return;
      var rtl=L.isRtl();
      if(e.key==='Escape')close();
      else if(e.key==='ArrowRight'){e.preventDefault();step(rtl?-1:1);}
      else if(e.key==='ArrowLeft'){e.preventDefault();step(rtl?1:-1);}
      else if(e.key==='Tab'){var f=[$('lbX'),$('lbPrev'),$('lbNext')].filter(function(b){return !b.hidden;});var k=f.indexOf(document.activeElement);e.preventDefault();f[(k+(e.shiftKey?-1:1)+f.length)%f.length].focus();}
    });
  }
  window.Gal={fill:fill,init:init,open:function(i,from){open(i,ITEMS,from);},relabel:function(){if(st.open)show();}};
})();

/* i18n core: language state, escaping, bidi helper, number formatting */
(function(){
  var L=window.L={cur:'id',dict:{},art:{}};
  L.locales={id:'id-ID',en:'en-US',ar:'en-US'};
  L.t=function(k){var d=L.dict[L.cur]||{};if(d[k]!=null)return d[k];var e=L.dict.en||{};return e[k]!=null?e[k]:k;};
  L.esc=function(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');};
  /* In Arabic, wrap runs of Latin letters/digits/symbols so they keep their own order */
  var LAT=/\(?[A-Za-z0-9µμ][A-Za-z0-9µμ²³·.,%\-–\/()+×=<>:;'’ ]*[A-Za-z0-9µμ%)²³]|\(?[A-Za-z0-9µμ]/g;
  L.bidi=function(s){
    if(L.cur!=='ar')return L.esc(s);
    var out='',last=0,m;LAT.lastIndex=0;
    while((m=LAT.exec(s))){out+=L.esc(s.slice(last,m.index))+'<bdi dir="ltr">'+L.esc(m[0])+'</bdi>';last=m.index+m[0].length;}
    return out+L.esc(s.slice(last));
  };
  /* rich text: escape + bidi + inline markup  **bold**, _it_ is not used; citations [n] -> links */
  L.rich=function(s){
    var parts=String(s).split(/(\[\d+(?:[,–]\d+)*\])/),h='';
    parts.forEach(function(p){
      if(/^\[\d/.test(p)){
        var ids=p.slice(1,-1).split(/[,–]/);
        var rng=p.indexOf('–')>-1;
        var first=ids[0];
        h+='<a class="cite" href="#artikel" data-ref="'+first+'" dir="ltr">'+L.esc(p)+'</a>';
      }else h+=L.bidi(p);
    });
    return h.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
  };
  L.n=function(x,d){return Number(x).toLocaleString(L.locales[L.cur],{minimumFractionDigits:d||0,maximumFractionDigits:d==null?0:d});};
  L.isRtl=function(){return L.cur==='ar';};
  L.apply=function(root){
    (root||document).querySelectorAll('[data-i18n]').forEach(function(el){el.innerHTML=L.bidiHtml(L.t(el.getAttribute('data-i18n')));});
    (root||document).querySelectorAll('[data-i18n-aria]').forEach(function(el){el.setAttribute('aria-label',L.t(el.getAttribute('data-i18n-aria')));});
  };
  L.bidiHtml=function(s){return L.cur==='ar'&&/[A-Za-z]/.test(s)?L.bidi(s):L.esc(s);};
  L.set=function(lang,silent){
    if(!L.dict[lang])lang='id';
    L.cur=lang;
    var h=document.documentElement;h.lang=lang;h.dir=lang==='ar'?'rtl':'ltr';
    try{localStorage.setItem('ef-lang',lang);}catch(e){}
    document.querySelectorAll('.seg button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.lang===lang?'true':'false');});
    document.title=L.t('title');
    L.apply();
    if(!silent)document.dispatchEvent(new CustomEvent('langchange',{detail:lang}));
  };
  /* scroll-reveal; content stays visible when JS or IntersectionObserver is missing */
  var io=null;
  L.reveal=function(root){
    var els=(root||document).querySelectorAll('.rv:not(.in)');
    if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in');});return;}
    if(!io)io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(e){io.observe(e);});
  };
  /* visible-once helper for animations */
  L.whenVisible=function(el,fn){
    if(!('IntersectionObserver' in window)){fn();return;}
    var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){o.disconnect();fn();}},{threshold:.25});o.observe(el);
  };
  L.reduced=function(){return window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;};
})();

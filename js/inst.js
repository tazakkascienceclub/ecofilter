/* Institution view */
(function(){
  function fill(){
    var h=document.getElementById('v-institusi');
    var facts='',objs='';
    for(var i=1;i<=6;i++)facts+='<div class="fact rv" style="--d:'+(i*.05)+'s"><dt data-i18n="inst.f'+i+'.l"></dt><dd data-i18n="inst.f'+i+'.v"></dd></div>';
    for(i=1;i<=10;i++)objs+='<li class="rv" style="--d:'+(i*.04)+'s" data-i18n="inst.o'+i+'"></li>';
    h.innerHTML=
    '<div class="wrap sec">'+
      '<span class="eyebrow" data-i18n="inst.eyebrow"></span>'+
      '<div class="inst-head rv"><img class="inst-logo" src="assets/logo.webp" alt="Logo Tazakka" width="120" height="120"><div><h1 class="h-sec" lang="en" dir="ltr" style="margin:0" data-i18n-plain="inst.title"></h1><p class="note" data-i18n="inst.logoNote"></p></div></div>'+
      '<div class="inst-grid">'+
        '<article class="card rv"><p class="lead" style="margin-top:0" data-i18n="inst.sum"></p>'+
          '<dl class="addr"><dt data-i18n="inst.addrL"></dt><dd data-i18n="inst.addr"></dd></dl>'+
          '<p class="src"><a href="https://tazakka.or.id/" target="_blank" rel="noopener" data-i18n="inst.src"></a> <span class="ltr">(https://tazakka.or.id/)</span></p>'+
          '<p class="note" data-i18n="inst.srcNote"></p></article>'+
        '<article class="card rv" style="--d:.08s"><h2 class="h3" data-i18n="inst.facts"></h2><p class="note" style="margin-top:-6px" data-i18n="inst.factsSrc"></p><dl class="facts">'+facts+'</dl></article>'+
      '</div>'+
      '<section class="objs"><h2 class="h3 rv" data-i18n="inst.objTitle"></h2><ul class="labels">'+objs+'</ul></section>'+
    '</div>';
    L.apply(h);
    h.querySelectorAll('[data-i18n-plain]').forEach(function(e){e.textContent=L.t(e.getAttribute('data-i18n-plain'));});
    L.reveal(h);
  }
  window.Inst={fill:fill};
})();

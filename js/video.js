/* Presentation video view */
(function(){
  var SRC='assets/video/presentasi.mp4',POSTER='assets/video/presentasi_poster.webp';
  function fill(){
    var h=document.getElementById('v-video');
    var v=h.querySelector('video');
    if(v){L.apply(h);return;}
    h.innerHTML=
    '<div class="wrap sec">'+
      '<span class="eyebrow" data-i18n="video.eyebrow"></span><h1 class="h-sec" data-i18n="video.title"></h1><p class="lead" data-i18n="video.lead"></p>'+
      '<figure class="vp rv">'+
        '<div class="vp-frame"><video id="vpVid" controls playsinline preload="metadata" poster="'+POSTER+'" data-i18n-aria="video.title"><source src="'+SRC+'" type="video/mp4"></video></div>'+
        '<figcaption class="vp-cap"><span data-i18n="video.cap"></span>'+
        '<a class="btn ghost vp-dl" href="'+SRC+'" download="EcoFilter-I2ASPO-Water-Research.mp4" data-i18n="video.dl"></a></figcaption>'+
      '</figure>'+
    '</div>';
    L.apply(h);
  }
  function stop(){var v=document.getElementById('vpVid');if(v)try{v.pause();}catch(e){}}
  window.Vid={fill:fill,stop:stop};
})();

/* App shell: routing (hash), theme, language, wiring */
(function(){
  var ROUTES=['beranda','artikel','video','tim','institusi','galeri','dashboard','testimoni'];
  var cur=null;
  var built={};
  var $=function(s){return document.querySelector(s);};

  function route(){
    var r=(location.hash||'#beranda').slice(1);
    if(ROUTES.indexOf(r)<0)r='beranda';
    show(r);
  }
  function show(r){
    if(cur==='tim'&&r!=='tim')Team.stop();
    if(cur==='beranda'&&r!=='beranda')Home.stop();
    if(cur==='video'&&r!=='video')Vid.stop();
    document.querySelectorAll('.view').forEach(function(v){v.hidden=v.dataset.view!==r;});
    document.querySelectorAll('.nav a').forEach(function(a){var on=a.dataset.route===r;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    $('#nav').classList.remove('open');$('#burger').setAttribute('aria-expanded','false');
    if(!built[r]){built[r]=1;({beranda:Home.build,artikel:Art.fill,video:Vid.fill,tim:Team.build,institusi:Inst.fill,galeri:Gal.fill,dashboard:Dash.fill,testimoni:Testi.fill})[r]();}
    if(r==='beranda'){Home.fill();Home.start();}
    if(r==='tim')Team.start();
    if(r==='dashboard')Dash.fill();
    if(cur!==r){window.scrollTo(0,0);}
    cur=r;
    var v=$('#v-'+r);if(v){L.apply(v);L.reveal(v);}
    document.title=L.t('title');
  }
  function refill(){
    if(!cur)return;
    ({beranda:function(){Home.fill();Home.reset();},artikel:Art.fill,video:Vid.fill,tim:Team.retext,institusi:Inst.fill,galeri:Gal.fill,dashboard:Dash.fill,testimoni:Testi.fill})[cur]();
    Gal.relabel();
    /* views not currently visible rebuild on next visit */
    Object.keys(built).forEach(function(k){if(k!==cur&&k!=='tim')built[k]=(k==='beranda'||k==='artikel'||k==='dashboard')?1:0;});
  }
  function theme(t){
    document.documentElement.dataset.theme=t;try{localStorage.setItem('ef-theme',t);}catch(e){}
  }

  document.addEventListener('DOMContentLoaded',function(){
    var lang='id',th='dark';
    try{lang=localStorage.getItem('ef-lang')||(navigator.language||'id').slice(0,2);th=localStorage.getItem('ef-theme')||'dark';}catch(e){}
    if(['id','en','ar'].indexOf(lang)<0)lang='id';
    theme(th);L.set(lang,true);
    Gal.init();
    document.querySelectorAll('.seg button').forEach(function(b){b.onclick=function(){L.set(b.dataset.lang);};});
    $('#themeBtn').onclick=function(){theme(document.documentElement.dataset.theme==='dark'?'light':'dark');Dash.rerender();};
    $('#burger').onclick=function(){var n=$('#nav'),o=n.classList.toggle('open');this.setAttribute('aria-expanded',o);};
    document.addEventListener('langchange',function(){
      /* lazy views: rebuild text on next visit; current view refills now */
      ['artikel','video','institusi','galeri','dashboard','testimoni'].forEach(function(k){if(k!==cur)built[k]=0;});
      refill();
    });
    document.addEventListener('click',function(e){
      var fb=e.target.closest('.fig-btn');if(fb){Gal.open(+fb.dataset.lb,fb);}
    });
    window.addEventListener('hashchange',route);
    window.addEventListener('resize',function(){Home.resize();Art.resize();});
    document.addEventListener('visibilitychange',function(){if(document.hidden){if(cur==='video')Vid.stop();if(cur==='tim')Team.stop();if(cur==='beranda')Home.stop();}else{if(cur==='tim')Team.start();if(cur==='beranda')Home.start();}});
    route();
  });
})();

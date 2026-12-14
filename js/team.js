/* Research team: "starting line-up" stage. Transparent video = colour (top half) + mask (bottom half) in one MP4, composited in WebGL. */
(function(){
  var DUR=6000;
  /* Short profiles from "Biodata tim 7" (asal, hobi, Instagram). */
  var M=[
    {k:'ladzuardi',ig:'rzyy_tsqf',f:'Ladzuardi Tsaqif El',l:'Shirazy',c:'#4fc3f7',a:'rise',
      from:{id:'Banjarnegara',en:'Banjarnegara',ar:'بانجارنيغارا'},hobby:{id:'Mendengarkan musik',en:'Listening to music',ar:'الاستماع إلى الموسيقى'}},
    {k:'ubaidillah',ig:'aaaapippppp',f:'Afif',l:'Ubaidillah',c:'#a5b4fc',a:'flip',
      from:{id:'Karawang',en:'Karawang',ar:'كاراوانغ'},hobby:{id:'Olahraga',en:'Sports',ar:'الرياضة'}},
    {k:'ayman',ig:'',f:'Ayman Damar',l:'Panuntun',c:'#5eead4',a:'slide',
      from:{id:'Pekalongan',en:'Pekalongan',ar:'بيكالونغان'},hobby:{id:'Jalan-jalan',en:'Travelling',ar:'التنزّه والرحلات'}},
    {k:'zikry',ig:'zishimur4',f:'Zikry Ahmad El',l:'Mujitaba',c:'#fcd34d',a:'reveal',
      from:{id:'Jakarta Pusat',en:'Central Jakarta',ar:'جاكرتا الوسطى'},hobby:{id:'Memasak',en:'Cooking',ar:'الطبخ'}},
    {k:'zhafran',ig:'zhafraaauf',f:'Zhafran Aufa',l:'Kenzie',c:'#f9a8d4',a:'flicker',
      from:{id:'Semarang',en:'Semarang',ar:'سمارانغ'},hobby:{id:'Menggambar',en:'Drawing',ar:'الرسم'}},
    {k:'nurkholis',ig:'nurkholis',f:'Nur',l:'Kholis',c:'#86efac',a:'drop',
      from:{id:'Gresik',en:'Gresik',ar:'غريسيك'},hobby:{id:'Jalan-jalan',en:'Travelling',ar:'التنزّه والرحلات'}}
  ];  var S={i:0,built:false,active:false,paused:false,elapsed:0,last:0,raf:0,gl:null,tex:null,ready:false,vfc:0,dust:[],dctx:null};
  var $=function(id){return document.getElementById(id);};

  function build(){
    var h=document.getElementById('v-tim');
    var th='';M.forEach(function(m,i){th+='<button type="button" class="th" data-i="'+i+'" style="--ac:'+m.c+'" aria-label="'+L.esc(m.f+' '+m.l)+'"><img src="assets/team/'+m.k+'_thumb.webp" alt="" width="54" height="54" loading="lazy"></button>';});
    h.innerHTML=
    '<div class="wrap sec">'+
      '<span class="eyebrow" data-i18n="team.eyebrow"></span><h1 class="h-sec" data-i18n="team.title"></h1><p class="lead" data-i18n="team.lead"></p>'+
      '<div class="stage" id="stage" role="region" aria-roledescription="carousel" tabindex="0">'+
        '<div class="sky"></div><div class="beam b1"></div><div class="beam b2"></div><div class="beam b3"></div><div class="glow"></div><div class="floor"></div>'+
        '<canvas class="dust" id="dust" aria-hidden="true"></canvas>'+
        '<div class="left">'+
          '<div class="lbl" data-i18n="team.label"></div>'+
          '<div class="nm"><span class="first" id="tFirst"></span><span class="last" id="tLast"></span></div>'+
          '<div class="profile">'+
            '<div class="pr-top"><span class="pr-role" data-i18n="team.role"></span><span class="pr-sep">·</span><span class="pr-inst" data-i18n="team.inst"></span></div>'+
            '<dl class="pr-bio"><div><dt data-i18n="team.from"></dt><dd id="tFrom"></dd></div><div><dt data-i18n="team.hobby"></dt><dd id="tHobby"></dd></div><div id="tIgRow"><dt data-i18n="team.ig"></dt><dd><a id="tIg" target="_blank" rel="noopener" dir="ltr"></a></dd></div></dl>'+
          '</div>'+
        '</div>'+
        '<div class="figwrap"><div class="figure" id="figure"><div class="fig-in" id="figIn">'+
          '<img class="poster" id="poster" alt="" width="720" height="1280"><canvas class="gl" id="gl" width="720" height="1280" aria-hidden="true"></canvas>'+
          '<video id="vid" muted playsinline loop preload="auto" disablepictureinpicture></video>'+
        '</div></div></div>'+
        '<div class="deck">'+
          '<div class="deck-r"><span class="count ltr" id="tCount"></span>'+
          '<div class="btns"><button type="button" class="ico" id="tPrev" data-i18n-aria="team.prev">‹</button><button type="button" class="ico" id="tPause" data-i18n-aria="team.pause"></button><button type="button" class="ico" id="tNext" data-i18n-aria="team.next">›</button></div>'+
          '<div class="thumbs" role="group" data-i18n-aria="team.pick">'+th+'</div></div>'+
          '<div class="prog" role="presentation"><i id="tProg"></i></div>'+
        '</div>'+
        '<p class="note fbnote" id="tFb" hidden data-i18n="team.fb"></p>'+
      '</div>'+
    '</div>';
    $('tPrev').onclick=function(){go(S.i-1,true);};
    $('tNext').onclick=function(){go(S.i+1,true);};
    $('tPause').onclick=togglePause;
    h.querySelector('.thumbs').onclick=function(e){var b=e.target.closest('.th');if(b)go(+b.dataset.i,true);};
    S.built=true;
    initGL();
    $('dust').getContext&&(S.dctx=$('dust').getContext('2d'));
    for(var i=0;i<46;i++)S.dust.push({x:Math.random(),y:Math.random(),r:.6+Math.random()*1.8,v:.02+Math.random()*.05,p:Math.random()*6});
    document.addEventListener('keydown',function(e){
      if(!S.active)return;
      var t=e.target&&e.target.tagName;if(t==='INPUT'||t==='SELECT'||t==='TEXTAREA')return;
      var rtl=L.isRtl();
      if(e.key==='ArrowRight'){e.preventDefault();go(S.i+(rtl?-1:1),true);}
      else if(e.key==='ArrowLeft'){e.preventDefault();go(S.i+(rtl?1:-1),true);}
      else if(e.key===' '&&e.target===$('stage')){e.preventDefault();togglePause();}
    });
    var vid=$('vid');
    vid.addEventListener('playing',function(){if(S.gl)loopVideo();});
  }

  /* ---------- WebGL compositing ---------- */
  function initGL(){
    var c=$('gl'),gl=null;
    try{gl=c.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false})||c.getContext('experimental-webgl',{premultipliedAlpha:true,alpha:true});}catch(e){}
    if(!gl){fallback();return;}
    var vs='attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
    var fs='precision mediump float;uniform sampler2D t;varying vec2 uv;void main(){'+
      'vec3 c=texture2D(t,vec2(uv.x,clamp(uv.y*.5,.002,.498))).rgb;'+
      'float a=texture2D(t,vec2(uv.x,.5+clamp(uv.y*.5,.002,.498))).r;'+
      'float f=smoothstep(1.,.9,uv.y);gl_FragColor=vec4(c*f,a*f);}';
    function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o;}
    try{
      var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);
      if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error('link');
      gl.useProgram(pr);
      var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      var loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
      var tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
      gl.viewport(0,0,c.width,c.height);gl.clearColor(0,0,0,0);
      S.gl=gl;S.tex=tex;
    }catch(e){S.gl=null;fallback();}
  }
  function fallback(){
    S.gl=null;$('figure').classList.add('fb');$('tFb').hidden=false;
  }
  function draw(){
    var gl=S.gl,v=$('vid');if(!gl||v.readyState<2||!v.videoWidth)return false;
    try{
      gl.bindTexture(gl.TEXTURE_2D,S.tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,v);
      gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      if(!S.ready){S.ready=true;$('gl').classList.add('ready');}
      return true;
    }catch(e){fallback();return false;}
  }
  function loopVideo(){
    var v=$('vid');
    cancelVfc();
    if('requestVideoFrameCallback' in v){
      var tick=function(){if(!S.active||!S.gl)return;draw();S.vfc=v.requestVideoFrameCallback(tick);};
      S.vfc=v.requestVideoFrameCallback(tick);
    }
  }
  function cancelVfc(){var v=$('vid');if(S.vfc&&v.cancelVideoFrameCallback)try{v.cancelVideoFrameCallback(S.vfc);}catch(e){}S.vfc=0;}

  /* ---------- sequencing ---------- */
  function go(i,user){
    var n=M.length;S.i=((i%n)+n)%n;S.elapsed=0;S.last=performance.now();
    var m=M[S.i],fig=$('figure'),inn=$('figIn'),v=$('vid');
    $('stage').style.setProperty('--ac',m.c);
    $('tFirst').textContent=m.f;$('tLast').textContent=m.l;
    prof();
    $('tCount').textContent=(S.i+1)+' / '+n;
    document.querySelectorAll('#v-tim .th').forEach(function(b,k){b.classList.toggle('on',k===S.i);b.setAttribute('aria-current',k===S.i?'true':'false');});
    /* replay entry animation */
    inn.className='fig-in';void inn.offsetWidth;inn.classList.add('a-'+m.a);
    var nm=document.querySelector('#v-tim .nm,#v-tim .lbl');
    var nmw=document.querySelector('#v-tim .left');nmw.classList.remove('swap');void nmw.offsetWidth;nmw.classList.add('swap');
    /* poster + video */
    S.ready=false;$('gl').classList.remove('ready');
    $('poster').src='assets/team/'+m.k+'_poster.webp';
    cancelVfc();
    v.src='assets/team/'+m.k+'.mp4';v.currentTime=0;
    var p=v.play&&v.play();if(p&&p.catch)p.catch(function(){});
    $('stage').setAttribute('aria-label',m.f+' '+m.l+' ('+(S.i+1)+'/'+n+')');
    if(S.paused){try{v.pause();}catch(e){}}
    /* preload next poster */
    var nx=M[(S.i+1)%n];(new Image()).src='assets/team/'+nx.k+'_poster.webp';
    $('tProg').style.width='0%';
  }
  function prof(){
    var m=M[S.i];$('tFrom').textContent=m.from[L.cur]||m.from.id;$('tHobby').textContent=m.hobby[L.cur]||m.hobby.id;
    $('tIgRow').hidden=!m.ig;if(m.ig){$('tIg').textContent='@'+m.ig;$('tIg').href='https://www.instagram.com/'+m.ig+'/';}
  }
  function togglePause(){
    S.paused=!S.paused;var v=$('vid');
    if(S.paused){try{v.pause();}catch(e){}}else{S.last=performance.now();var p=v.play();if(p&&p.catch)p.catch(function(){});}
    setPauseLabel();
  }
  function setPauseLabel(){
    var b=$('tPause');if(!b)return;
    b.innerHTML=S.paused?'<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M7 4.5v15l12-7.5z"/></svg>':'<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/></svg>';
    b.setAttribute('aria-label',L.t(S.paused?'team.play':'team.pause'));
  }
  function tick(now){
    if(!S.active)return;
    if(!S.paused){
      S.elapsed+=now-S.last;
      if(S.elapsed>=DUR){go(S.i+1);}
      $('tProg').style.width=Math.min(S.elapsed/DUR*100,100)+'%';
    }
    S.last=now;
    /* no requestVideoFrameCallback: draw every animation frame */
    if(S.gl&&!('requestVideoFrameCallback' in $('vid')))draw();
    dust(now);
    S.raf=requestAnimationFrame(tick);
  }
  function dust(now){
    var c=$('dust'),x=S.dctx;if(!x)return;
    var r=c.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2),w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);
    if(c.width!==w||c.height!==h){c.width=w;c.height=h;}
    x.clearRect(0,0,w,h);
    var col=M[S.i].c;
    S.dust.forEach(function(p){
      p.y-=p.v*.004;if(p.y<-.02){p.y=1.02;p.x=Math.random();}
      var px=(p.x+Math.sin(now/2400+p.p)*.012)*w,py=p.y*h;
      x.globalAlpha=.25+.35*Math.abs(Math.sin(now/1500+p.p));x.fillStyle=col;
      x.beginPath();x.arc(px,py,p.r*dpr,0,6.283);x.fill();
    });
    x.globalAlpha=1;
  }

  function start(){
    if(!S.built)build();
    L.apply(document.getElementById('v-tim'));setPauseLabel();
    if(S.active)return;
    S.active=true;S.last=performance.now();
    if(!$('poster').getAttribute('src'))go(S.i);else{var v=$('vid');if(!S.paused){var p=v.play();if(p&&p.catch)p.catch(function(){});}if(S.gl)loopVideo();}
    S.raf=requestAnimationFrame(tick);
  }
  function stop(){
    S.active=false;cancelAnimationFrame(S.raf);cancelVfc();
    if(S.built){try{$('vid').pause();}catch(e){}}
  }
  function retext(){
    if(!S.built)return;
    L.apply(document.getElementById('v-tim'));setPauseLabel();prof();
    $('stage').setAttribute('aria-label',M[S.i].f+' '+M[S.i].l);
  }
  window.Team={start:start,stop:stop,retext:retext,build:function(){if(!S.built)build();},members:M};
})();

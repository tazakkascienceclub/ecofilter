/* Home view: hero canvas (water through filter stages), KPI count-up, flow, cards */
(function(){
  var raf=0,canvas=null,ctx=null,parts=[],W=0,H=0,dpr=1,running=false;
  var STG=4;
  function build(){
    var host=document.getElementById('v-beranda');
    var kp=[[85.48,2,'%'],[97.17,2,'%'],[112.5,1,''],[98.67,2,'%']];
    var h='<section class="hero"><canvas id="heroCv" aria-hidden="true"></canvas><div class="hero-fade"></div>'+
      '<div class="wrap hero-in">'+
      '<span class="eyebrow rv" data-i18n="home.eyebrow"></span>'+
      '<h1 class="hero-h rv" style="--d:.05s"><bdi dir="ltr" class="ltr-title" lang="en" data-i18n-plain="home.title"></bdi></h1>'+
      '<p class="hero-tr rv" style="--d:.1s" data-i18n="home.titleTr"></p>'+
      '<p class="lead rv" style="--d:.15s" data-i18n="home.lead"></p>'+
      '<div class="hero-cta rv" style="--d:.2s"><a class="btn" href="#artikel" data-i18n="home.cta1"></a><a class="btn ghost" href="#tim" data-i18n="home.cta2"></a><a class="btn ghost" href="#dashboard" data-i18n="home.cta3"></a></div>'+
      '<ul class="tags rv" style="--d:.25s"><li data-i18n="home.tag1"></li><li data-i18n="home.tag2"></li><li data-i18n="home.tag3"></li></ul>'+
      '</div></section>'+
      '<section class="sec"><div class="wrap"><span class="eyebrow rv" data-i18n="home.kpiTitle"></span><div class="kpis">';
    for(var i=0;i<4;i++){
      h+='<article class="card kpi rv" style="--d:'+(i*.08)+'s"><div class="kpi-v"><span class="cnt" data-to="'+kp[i][0]+'" data-d="'+kp[i][1]+'">0</span><small>'+kp[i][2]+'</small></div><div class="kpi-l" data-i18n="kpi.'+(i+1)+'.l"></div><div class="kpi-s" data-i18n="kpi.'+(i+1)+'.s"></div></article>';
    }
    h+='</div></div></section>'+
      '<section class="sec flowsec"><div class="wrap"><h2 class="h-sec rv" data-i18n="home.flowTitle"></h2><p class="lead rv" data-i18n="home.flowLead"></p>'+
      '<ol class="flow">';
    for(i=0;i<4;i++)h+='<li class="card rv" style="--d:'+(i*.08)+'s"><span class="fn">'+i+'</span><strong data-i18n="st.'+i+'"></strong><span data-i18n="st.d'+i+'"></span></li>';
    h+='</ol><p class="note rv" data-i18n="home.flowNote"></p></div></section>'+
      '<section class="sec"><div class="wrap three">';
    for(i=1;i<=3;i++)h+='<article class="card rv" style="--d:'+(i*.08)+'s"><h3 data-i18n="home.p'+i+'.t"></h3><p data-i18n="home.p'+i+'.d"></p></article>';
    h+='</div></section>';
    host.innerHTML=h;
    canvas=document.getElementById('heroCv');ctx=canvas.getContext('2d');
    fill();
  }
  function fill(){
    var host=document.getElementById('v-beranda');
    L.apply(host);
    host.querySelectorAll('[data-i18n-plain]').forEach(function(e){e.textContent=L.t(e.getAttribute('data-i18n-plain'));});
    host.querySelectorAll('.cnt').forEach(function(c){c.textContent=L.n(c.getAttribute('data-to'),+c.getAttribute('data-d'));});
    L.reveal(host);
    counters(host);
  }
  function counters(host){
    host.querySelectorAll('.cnt').forEach(function(c){
      if(c.dataset.done)return;
      var to=+c.dataset.to,d=+c.dataset.d;
      if(L.reduced()){c.dataset.done=1;c.textContent=L.n(to,d);return;}
      L.whenVisible(c,function(){
        c.dataset.done=1;var t0=performance.now(),dur=1400;
        (function step(t){var p=Math.min((t-t0)/dur,1),e=1-Math.pow(1-p,3);c.textContent=L.n(to*e,d);if(p<1)requestAnimationFrame(step);})(t0);
      });
    });
  }
  /* ---- hero canvas ---- */
  function size(){
    if(!canvas)return;var r=canvas.getBoundingClientRect();
    dpr=Math.min(window.devicePixelRatio||1,2);W=r.width;H=r.height;
    canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  var mir=function(x){return L.isRtl()?W-x:x;};
  function lerp(a,b,t){return a+(b-a)*t;}
  function spawn(){
    var p={x:W*.04+Math.random()*W*.04,y:H*(.12+Math.random()*.2),vx:.5+Math.random()*.7,vy:(Math.random()-.5)*.3,r:1.2+Math.random()*3.2,a:.5+Math.random()*.4,s:Math.random(),gone:false};
    parts.push(p);
  }
  function frame(){
    if(!running)return;
    ctx.clearRect(0,0,W,H);
    var light=document.documentElement.dataset.theme==='light';
    var bx=W*.1,bw=W*.8,sw=bw/STG,top=H*.12,bh=H*.62;
    /* stage boxes */
    for(var i=0;i<STG;i++){
      var x=bx+i*sw+6,w=sw-12;
      ctx.save();ctx.fillStyle=light?'rgba(15,107,196,.06)':'rgba(79,195,247,.06)';ctx.strokeStyle=light?'rgba(15,107,196,.25)':'rgba(79,195,247,.28)';ctx.lineWidth=1;
      var rx=mir(x+w/2)-w/2;
      round(rx,top,w,bh,14);ctx.fill();ctx.stroke();
      /* media layers */
      var layers=[['#9a7b52','#7d6240'],['#8d99a6','#6f7c89'],['#d9c58b','#a99665'],['#3a4552','#232c37']][i];
      ctx.globalAlpha=light?.28:.22;ctx.fillStyle=layers[0];round(rx+4,top+bh*.55,w-8,bh*.42,10);ctx.fill();
      ctx.globalAlpha=1;ctx.restore();
    }
    /* spawn */
    if(parts.length<170&&Math.random()<.55)spawn();
    for(var k=parts.length-1;k>=0;k--){
      var p=parts[k];
      p.x+=p.vx*(1+Math.sin(p.s*6+performance.now()/900)*.1);p.y+=p.vy+Math.sin(p.x/40+p.s*9)*.25;
      var prog=(p.x-W*.1)/(W*.8);
      var stage=Math.min(Math.max(prog*STG,0),STG);
      /* thin out: each stage drops a share of particles and shrinks the rest */
      var surv=[1,.72,.45,.25,.12][Math.floor(stage)]||0;
      var u=p.s;
      if(u>surv&&Math.floor(stage)>=1){p.a-=.03;if(p.a<=0){parts.splice(k,1);continue;}}
      if(p.x>W*.95||p.y<0||p.y>H){parts.splice(k,1);continue;}
      var t=Math.min(stage/STG,1);
      var rr=p.r*lerp(1,.45,t);
      var c0=light?[140,104,56]:[196,150,92],c1=light?[15,107,196]:[79,195,247];
      var col='rgba('+Math.round(lerp(c0[0],c1[0],t))+','+Math.round(lerp(c0[1],c1[1],t))+','+Math.round(lerp(c0[2],c1[2],t))+','+Math.max(p.a,0)+')';
      ctx.beginPath();ctx.fillStyle=col;ctx.arc(mir(p.x),p.y,rr,0,6.283);ctx.fill();
    }
    /* LoRa waves at the end */
    var tt=performance.now()/1000,ex=mir(W*.93),ey=H*.84;
    ctx.strokeStyle=light?'rgba(15,107,196,.5)':'rgba(79,195,247,.55)';ctx.lineWidth=1.5;
    for(var q=0;q<3;q++){var ph=((tt*.7+q/3)%1);ctx.globalAlpha=1-ph;ctx.beginPath();
      var dir=L.isRtl()?1:-1;ctx.arc(ex,ey,6+ph*34,Math.PI*(L.isRtl()?-.35:.65),Math.PI*(L.isRtl()?.35:1.35));ctx.stroke();}
    ctx.globalAlpha=1;
    raf=requestAnimationFrame(frame);
  }
  function round(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
  function start(){
    if(!canvas||running)return;size();
    if(L.reduced()){/* static single frame */running=true;for(var i=0;i<120;i++){spawn();parts[parts.length-1].x=W*(.1+Math.random()*.8);}frame();running=false;cancelAnimationFrame(raf);return;}
    running=true;frame();
  }
  function stop(){running=false;cancelAnimationFrame(raf);}
  window.Home={build:build,fill:fill,start:start,stop:stop,resize:function(){if(canvas){size();}},reset:function(){parts=[];}};
})();

/* Small SVG chart toolkit (no libraries). RTL-aware: category order and y-axis side mirror. */
(function(){
  var CH=window.CH={};
  var esc=function(s){return L.esc(s);};
  CH.wrap=function(s,n){
    var w=String(s).split(' '),lines=[],cur='';
    w.forEach(function(x){if((cur+' '+x).trim().length>n&&cur){lines.push(cur);cur=x;}else cur=(cur+' '+x).trim();});
    if(cur)lines.push(cur);return lines;
  };
  CH.text=function(x,y,lines,cls,anchor){
    var t='<text class="'+(cls||'')+'" x="'+x+'" y="'+y+'" text-anchor="'+(anchor||'middle')+'">';
    lines.forEach(function(l,i){t+='<tspan x="'+x+'" dy="'+(i?'1.25em':'0')+'">'+L.bidi(l)+'</tspan>';});
    return t+'</text>';
  };
  /* cfg: {w,h,cats:[{label,vals:[..],tips:[..],fill:[..]}], scale:'lin'|'log', min,max, ticks:[], limit:{v,label}, fmt, barW, ariaLabel} */
  CH.bars=function(cfg){
    var W=cfg.w||640,H=cfg.h||340,rtl=L.isRtl();
    var m={l:rtl?14:52,r:rtl?52:14,t:22,b:cfg.bot||76};
    var iw=W-m.l-m.r,ih=H-m.t-m.b,log=cfg.scale==='log';
    var min=cfg.min!=null?cfg.min:0,max=cfg.max;
    var Y=function(v){
      if(log){var a=Math.log10(Math.max(v,min)),b=Math.log10(min),c=Math.log10(max);return m.t+ih-(a-b)/(c-b)*ih;}
      return m.t+ih-(v-min)/(max-min)*ih;};
    var cats=cfg.cats.slice();if(rtl)cats.reverse();
    var n=cats.length,sw=iw/n,ns=cats[0].vals.length;
    var bw=Math.min(cfg.barW||44,(sw*0.78)/ns);
    var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(cfg.ariaLabel||'')+'" class="chart">';
    /* grid + ticks */
    var tx=rtl?W-m.r+8:m.l-8,ta=rtl?'start':'end';
    (cfg.ticks||[]).forEach(function(t){
      var y=Y(t);
      s+='<line class="grid" x1="'+m.l+'" x2="'+(W-m.r)+'" y1="'+y+'" y2="'+y+'"/>';
      s+='<text class="tick" x="'+tx+'" y="'+(y+4)+'" text-anchor="'+ta+'">'+esc(cfg.tickFmt?cfg.tickFmt(t):t)+'</text>';
    });
    s+='<line class="axis" x1="'+m.l+'" x2="'+(W-m.r)+'" y1="'+(m.t+ih)+'" y2="'+(m.t+ih)+'"/>';
    /* bars */
    cats.forEach(function(c,i){
      var cx=m.l+sw*i+sw/2,x0=cx-(bw*ns+6*(ns-1))/2;
      var vals=c.vals.slice(),tips=(c.tips||[]).slice(),fills=(c.fill||[]).slice();
      if(rtl&&ns>1){vals.reverse();tips.reverse();fills.reverse();}
      vals.forEach(function(v,k){
        var y=Y(v),x=x0+k*(bw+6),h=Math.max(m.t+ih-y,1.5);
        var cls=fills[k]||('s'+(rtl&&ns>1?ns-1-k:k));
        s+='<rect class="bar '+cls+'" data-tip="'+esc(tips[k]||'')+'" x="'+x+'" y="'+y+'" width="'+bw+'" height="'+h+'" rx="4" style="transform-origin:'+(x+bw/2)+'px '+(m.t+ih)+'px;transition-delay:'+(i*90+k*60)+'ms" tabindex="0"/>';
        s+='<text class="val" x="'+(x+bw/2)+'" y="'+(y-6)+'" text-anchor="middle">'+esc(cfg.fmt?cfg.fmt(v):v)+'</text>';
      });
      s+=CH.text(cx,m.t+ih+20,CH.wrap(c.label,cfg.wrapN||16),'cat','middle');
    });
    if(cfg.limit){
      var ly=Y(cfg.limit.v);
      s+='<line class="limit" x1="'+m.l+'" x2="'+(W-m.r)+'" y1="'+ly+'" y2="'+ly+'"/>';
      if(!cfg.limit.noLabel)s+='<text class="limit-t" x="'+(rtl?m.l+4:W-m.r-4)+'" y="'+(ly-6)+'" text-anchor="'+(rtl?'start':'end')+'">'+L.bidi(cfg.limit.label)+'</text>';
    }
    return s+'</svg>';
  };
  /* tooltips + grow-on-visible */
  CH.mount=function(box){
    var tip=box.querySelector('.tip');
    if(!tip){tip=document.createElement('div');tip.className='tip';tip.hidden=true;box.appendChild(tip);}
    var show=function(e){
      var t=e.target.closest('[data-tip]');if(!t||!t.getAttribute('data-tip')){tip.hidden=true;return;}
      tip.innerHTML=L.bidi(t.getAttribute('data-tip'));tip.hidden=false;
      var b=box.getBoundingClientRect(),r=t.getBoundingClientRect();
      var x=r.left-b.left+r.width/2,y=r.top-b.top;
      tip.style.left=Math.min(Math.max(x,70),b.width-70)+'px';tip.style.top=y+'px';
    };
    box.onpointerover=show;box.onpointerdown=show;box.onfocusin=show;
    box.onpointerleave=function(){tip.hidden=true;};box.onfocusout=function(){tip.hidden=true;};
    L.whenVisible(box,function(){box.classList.add('in');});
    if(L.reduced())box.classList.add('in');
  };
  /* donut gauge: value 0..100 */
  CH.donut=function(v,label,size){
    var r=54,c=2*Math.PI*r,s=size||150;
    return '<svg viewBox="0 0 140 140" width="'+s+'" height="'+s+'" role="img" aria-label="'+esc(label)+'" class="donut">'+
      '<circle cx="70" cy="70" r="'+r+'" class="d-bg"/>'+
      '<circle cx="70" cy="70" r="'+r+'" class="d-fg" stroke-dasharray="'+c+'" stroke-dashoffset="'+c+'" data-to="'+(c*(1-v/100))+'" transform="rotate(-90 70 70)"/>'+
      '<text x="70" y="76" text-anchor="middle" class="d-t" direction="ltr">'+esc(L.n(v,2))+'%</text></svg>';
  };
  CH.animDonut=function(box){
    L.whenVisible(box,function(){box.querySelectorAll('.d-fg').forEach(function(c){c.style.strokeDashoffset=c.getAttribute('data-to');});});
    if(L.reduced())box.querySelectorAll('.d-fg').forEach(function(c){c.style.strokeDashoffset=c.getAttribute('data-to');});
  };
})();

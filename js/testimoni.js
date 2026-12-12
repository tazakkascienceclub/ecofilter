/* Halaman Testimoni: pengunjung mengirim kesan; tampil setelah disetujui admin di Supabase. */
(function(){
  var TABLE='ecofilter_testimoni';
  var st={rows:[],loading:true,err:false,busy:false,fetched:false};
  var TX={
    id:{kicker:'Testimoni',title:'Kata pengunjung',
      lead:'Bagikan pendapat Anda tentang penelitian filter air ramah lingkungan ini. Testimoni akan tampil setelah diperiksa tim kami.',
      form:'Tulis testimoni',name:'Nama',role:'Peran atau asal (opsional)',rolePh:'mis. Guru biologi, Santri kelas 5',
      msg:'Pesan',msgPh:'Apa yang menarik atau bermanfaat dari penelitian ini?',send:'Kirim testimoni',sending:'Mengirim…',
      ok:'Terima kasih! Testimoni Anda sudah diterima dan akan tampil setelah disetujui.',
      bad:'Nama minimal 2 huruf dan pesan 10–600 huruf.',fail:'Gagal mengirim: ',
      list:'Testimoni pengunjung',empty:'Belum ada testimoni yang ditampilkan. Jadilah yang pertama!',
      loading:'Memuat testimoni…',loadFail:'Testimoni belum bisa dimuat. Coba muat ulang halaman.',note:'Nama dan pesan akan tampil untuk umum. Jangan menulis data pribadi.'},
    en:{kicker:'Testimonials',title:'What visitors say',
      lead:'Share your thoughts on this eco-friendly water filter research. Testimonials appear after our team reviews them.',
      form:'Write a testimonial',name:'Name',role:'Role or origin (optional)',rolePh:'e.g. Biology teacher, Grade 5 student',
      msg:'Message',msgPh:'What did you find interesting or useful in this research?',send:'Send testimonial',sending:'Sending…',
      ok:'Thank you! Your testimonial was received and will appear once approved.',
      bad:'Name needs at least 2 letters and the message 10–600 characters.',fail:'Could not send: ',
      list:'Visitor testimonials',empty:'No testimonials shown yet. Be the first!',
      loading:'Loading testimonials…',loadFail:'Testimonials could not be loaded. Try reloading the page.',note:'Your name and message will be public. Do not include personal data.'},
    ar:{kicker:'الشهادات',title:'ماذا يقول الزوار',
      lead:'شارِك رأيك في هذا البحث عن مرشّح المياه الصديق للبيئة. تظهر الشهادات بعد مراجعة فريقنا لها.',
      form:'اكتب شهادة',name:'الاسم',role:'الصفة أو البلد (اختياري)',rolePh:'مثلاً: مدرس أحياء، طالب في الصف الخامس',
      msg:'الرسالة',msgPh:'ما الذي وجدته مثيراً أو مفيداً في هذا البحث؟',send:'إرسال الشهادة',sending:'جارٍ الإرسال…',
      ok:'شكراً لك! وصلت شهادتك وستظهر بعد الموافقة عليها.',
      bad:'يجب أن يتكون الاسم من حرفين على الأقل والرسالة من 10 إلى 600 حرف.',fail:'تعذّر الإرسال: ',
      list:'شهادات الزوار',empty:'لا توجد شهادات معروضة بعد. كن الأول!',
      loading:'جارٍ تحميل الشهادات…',loadFail:'تعذّر تحميل الشهادات. أعد تحميل الصفحة.',note:'سيظهر اسمك ورسالتك للجميع. لا تكتب بيانات شخصية.'}
  };
  function t(k){return (TX[L.cur]||TX.id)[k];}
  function esc(s){return L.esc(s==null?'':s).replace(/'/g,'&#39;');}
  function root(){return document.getElementById('v-testimoni');}

  function cards(){
    if(st.loading)return '<p class="note">'+t('loading')+'</p>';
    if(st.err)return '<p class="note">'+t('loadFail')+'</p>';
    if(!st.rows.length)return '<p class="note">'+t('empty')+'</p>';
    return st.rows.map(function(r){
      var d=new Date(r.created_at).toLocaleDateString(L.cur==='ar'?'ar':L.locales[L.cur],{year:'numeric',month:'short',day:'numeric'});
      var ini=(r.nama||'?').trim().charAt(0).toUpperCase();
      return '<article class="card ts-card"><div class="ts-h"><span class="ts-av" aria-hidden="true">'+esc(ini)+'</span><div><b dir="auto">'+esc(r.nama)+'</b><small dir="auto">'+esc(r.peran||'')+(r.peran?' · ':'')+esc(d)+'</small></div></div>'+
        '<blockquote dir="auto">'+esc(r.pesan)+'</blockquote></article>';
    }).join('');
  }
  function list(){var b=document.getElementById('tsList');if(b)b.innerHTML=cards();var c=document.getElementById('tsCount');if(c)c.textContent=st.rows.length?'('+st.rows.length+')':'';}
  function fill(){
    var h=root();
    h.innerHTML='<div class="wrap sec"><span class="eyebrow">'+t('kicker')+'</span><h1 class="h-sec">'+t('title')+'</h1><p class="lead">'+t('lead')+'</p>'+
      '<div class="ts-grid"><form class="card ts-form" id="tForm" novalidate><h2 class="h3">'+t('form')+'</h2>'+
      '<label>'+t('name')+'<input id="tNama" maxlength="60" autocomplete="name" required></label>'+
      '<label>'+t('role')+'<input id="tPeran" maxlength="60" placeholder="'+esc(t('rolePh'))+'"></label>'+
      '<label>'+t('msg')+'<textarea id="tPesan" rows="5" maxlength="600" placeholder="'+esc(t('msgPh'))+'" required></textarea></label>'+
      '<p class="note">'+t('note')+'</p><p id="tOut" class="tout" role="status" aria-live="polite"></p>'+
      '<button class="btn" id="tSend" type="submit"'+(st.busy?' disabled':'')+'>'+(st.busy?t('sending'):t('send'))+'</button></form>'+
      '<div><h2 class="h3">'+t('list')+' <small class="note" id="tsCount"></small></h2><div class="ts-list" id="tsList" aria-live="polite"></div></div></div></div>';
    list();
    document.getElementById('tForm').addEventListener('submit',submit);
    if(!st.fetched){st.fetched=true;load();}
  }
  async function load(){
    try{st.rows=await Backend.list(TABLE,'id,nama,peran,pesan,bahasa,created_at','created_at.desc',100)||[];st.err=false;}
    catch(e){st.err=true;}
    st.loading=false;list();
  }
  function out(msg,bad){var o=document.getElementById('tOut');if(!o)return;o.textContent=msg;o.className='tout '+(bad?'bad':'good');}
  async function submit(e){
    e.preventDefault();if(st.busy)return;
    var f=e.target,nama=f.querySelector('#tNama').value.trim(),peran=f.querySelector('#tPeran').value.trim(),pesan=f.querySelector('#tPesan').value.trim();
    if(nama.length<2||pesan.length<10||pesan.length>600){out(t('bad'),true);return;}
    var b=f.querySelector('#tSend');st.busy=true;b.disabled=true;b.textContent=t('sending');
    try{await Backend.insert(TABLE,{nama:nama,peran:peran||null,pesan:pesan,bahasa:L.cur});f.reset();out(t('ok'));}
    catch(err){out(t('fail')+(err.message||err),true);}
    st.busy=false;b.disabled=false;b.textContent=t('send');
  }
  window.Testi={fill:fill};
})();

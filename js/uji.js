/* Hasil uji pengunjung: simpan hasil kalkulator efisiensi (Persamaan 1) ke Supabase dan lihat hasil orang lain. */
(function(){
  var TABLE='ecofilter_uji';
  var st={rows:[],loading:true,err:false,busy:false,fetched:false};
  var TX={
    id:{kick:'Data pengunjung',title:'Hasil uji dari tempat lain',lead:'Sudah mengukur kekeruhan air sebelum dan sesudah filter Anda sendiri? Isi kalkulator efisiensi di atas, lalu simpan hasilnya di sini untuk dibandingkan dengan pengunjung lain. Ketuk "Muat" untuk memasukkannya ke kalkulator.',
      name:'Nama filter atau sumber air',namePh:'mis. Filter asrama putra',loc:'Lokasi (opsional)',locPh:'mis. Batang, Jawa Tengah',save:'Simpan hasil ini',saving:'Menyimpan…',
      ok:'Hasil tersimpan. Terima kasih!',bad:'Nama minimal 2 huruf, dan NTU keluar tidak boleh lebih besar dari NTU masuk.',fail:'Gagal menyimpan: ',loading:'Memuat hasil uji…',empty:'Belum ada hasil uji. Simpan yang pertama!',loadFail:'Hasil uji belum bisa dimuat.',
      inn:'Masuk',out:'Keluar',eff:'Efisiensi',load:'Muat',note:'Nama dan lokasi tampil untuk umum.',lim:'Memenuhi batas 3 NTU',over:'Di atas batas 3 NTU'},
    en:{kick:'Visitor data',title:'Test results from other places',lead:'Measured turbidity before and after your own filter? Fill in the efficiency calculator above, then save the result here to compare with other visitors. Tap "Load" to put one into the calculator.',
      name:'Filter or water source name',namePh:'e.g. Boys’ dorm filter',loc:'Location (optional)',locPh:'e.g. Batang, Central Java',save:'Save this result',saving:'Saving…',
      ok:'Result saved. Thank you!',bad:'Name needs at least 2 letters, and outlet NTU cannot exceed inlet NTU.',fail:'Could not save: ',loading:'Loading test results…',empty:'No test results yet. Save the first one!',loadFail:'Test results could not be loaded.',
      inn:'Inlet',out:'Outlet',eff:'Efficiency',load:'Load',note:'Name and location are public.',lim:'Meets the 3 NTU limit',over:'Above the 3 NTU limit'},
    ar:{kick:'بيانات الزوار',title:'نتائج اختبار من أماكن أخرى',lead:'هل قست عكارة الماء قبل مرشّحك وبعده؟ املأ حاسبة الكفاءة أعلاه، ثم احفظ النتيجة هنا لمقارنتها بنتائج الزوار الآخرين. اضغط "تحميل" لإدخالها في الحاسبة.',
      name:'اسم المرشّح أو مصدر الماء',namePh:'مثلاً: مرشّح سكن البنين',loc:'الموقع (اختياري)',locPh:'مثلاً: باتانغ، جاوة الوسطى',save:'احفظ هذه النتيجة',saving:'جارٍ الحفظ…',
      ok:'تم حفظ النتيجة. شكراً لك!',bad:'يجب أن يتكون الاسم من حرفين على الأقل، وألا تتجاوز عكارة الخروج عكارة الدخول.',fail:'تعذّر الحفظ: ',loading:'جارٍ تحميل النتائج…',empty:'لا توجد نتائج بعد. احفظ الأولى!',loadFail:'تعذّر تحميل النتائج.',
      inn:'الدخول',out:'الخروج',eff:'الكفاءة',load:'تحميل',note:'الاسم والموقع يظهران للجميع.',lim:'ضمن حد 3 NTU',over:'فوق حد 3 NTU'}
  };
  function t(k){return (TX[L.cur]||TX.id)[k];}
  function esc(s){return L.esc(s==null?'':s).replace(/'/g,'&#39;');}
  function list(){
    if(st.loading)return '<p class="note">'+t('loading')+'</p>';
    if(st.err)return '<p class="note">'+t('loadFail')+'</p>';
    if(!st.rows.length)return '<p class="note">'+t('empty')+'</p>';
    return '<div class="sklist">'+st.rows.map(function(r,i){
      var ok=+r.ntu_keluar<3;
      return '<article class="card skc"><div class="skh"><b dir="auto">'+esc(r.nama)+'</b>'+(r.lokasi?'<small dir="auto">'+esc(r.lokasi)+'</small>':'')+'</div>'+
        '<dl><div><dt>'+t('inn')+'</dt><dd class="ltr">'+L.n(r.ntu_masuk,1)+' NTU</dd></div><div><dt>'+t('out')+'</dt><dd class="ltr '+(ok?'good':'bad')+'" title="'+esc(t(ok?'lim':'over'))+'">'+L.n(r.ntu_keluar,1)+' NTU</dd></div>'+
        '<div><dt>'+t('eff')+'</dt><dd class="ltr">'+L.n(r.efisiensi_persen,2)+'%</dd></div></dl>'+
        '<button type="button" class="btn ghost sm" data-ujiload="'+i+'">'+t('load')+'</button></article>';
    }).join('')+'</div>';
  }
  function html(){
    return '<section class="uji"><span class="eyebrow">'+t('kick')+'</span><h2 class="h3">'+t('title')+'</h2><p class="lead">'+t('lead')+'</p>'+
      '<form class="card skform" id="ujiForm" novalidate><label>'+t('name')+'<input id="ujiNama" maxlength="60" placeholder="'+esc(t('namePh'))+'" required></label>'+
      '<label>'+t('loc')+'<input id="ujiLok" maxlength="80" placeholder="'+esc(t('locPh'))+'"></label>'+
      '<button class="btn" id="ujiSave" type="submit"'+(st.busy?' disabled':'')+'>'+(st.busy?t('saving'):t('save'))+'</button>'+
      '<p class="note">'+t('note')+'</p><p class="tout" role="status" aria-live="polite"></p></form>'+
      '<div id="ujiList">'+list()+'</div></section>';
  }
  function refresh(){var b=document.getElementById('ujiList');if(b)b.innerHTML=list();}
  async function load(){
    try{st.rows=await Backend.list(TABLE,'id,nama,lokasi,ntu_masuk,ntu_keluar,efisiensi_persen,created_at','created_at.desc',60)||[];st.err=false;}
    catch(e){st.err=true;}
    st.loading=false;refresh();
  }
  /* host: element to fill. get(): current calculator values {inn,out}. set(inn,out): put values into the calculator. */
  function mount(host,get,set){
    host.innerHTML=html();
    if(!st.fetched){st.fetched=true;load();}
    var f=host.querySelector('#ujiForm');
    f.addEventListener('submit',async function(e){
      e.preventDefault();if(st.busy)return;
      var o=f.querySelector('.tout'),msg=function(m,bad){o.textContent=m;o.className='tout '+(bad?'bad':'good');};
      var nama=f.querySelector('#ujiNama').value.trim(),lok=f.querySelector('#ujiLok').value.trim(),v=get();
      var inn=Math.round(v.inn*10)/10,out=Math.round(v.out*10)/10;
      if(nama.length<2||!(inn>=0.1&&inn<=5000&&out>=0&&out<=inn)){msg(t('bad'),true);return;}
      var b=f.querySelector('#ujiSave');st.busy=true;b.disabled=true;b.textContent=t('saving');
      try{
        await Backend.insert(TABLE,{nama:nama,lokasi:lok||null,ntu_masuk:inn,ntu_keluar:out,efisiensi_persen:Math.round((inn-out)/inn*10000)/100});
        f.reset();msg(t('ok'));load();
      }catch(err){msg(t('fail')+(err.message||err),true);}
      st.busy=false;b.disabled=false;b.textContent=t('save');
    });
    host.querySelector('#ujiList').addEventListener('click',function(e){
      var b=e.target.closest('[data-ujiload]');if(!b)return;
      var r=st.rows[+b.dataset.ujiload];if(r)set(+r.ntu_masuk,+r.ntu_keluar);
    });
  }
  window.Uji={mount:mount};
})();

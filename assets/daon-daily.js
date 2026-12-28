(() => {
  'use strict';
  const day = (ms = Date.now()) => Math.floor((ms + 7 * 3600000) / 86400000);
  const empty = () => ({bank:{}, days:[], best:0, plan:null, cleared:{}});
  // Existing browser-only records carry a WIB day but no precise timestamp.
  // Their earliest possible time keeps newer online reviews authoritative.
  function mergeDaily(remote, local) {
    const result = empty();
    const days = new Set();
    for (const source of [remote,local]) {
      if (!source) continue;
      for(const [key,stamp] of Object.entries(source.journey||{})){
        result.journey??={};
        if(Math.abs(stamp)>Math.abs(result.journey[key]||0))result.journey[key]=stamp;
      }
      if(source.study && source.study.at>(result.study?.at||0))result.study={...source.study};
      if(source.lesson && source.lesson.at>(result.lesson?.at||0))result.lesson={...source.lesson};
      for (const d of source.days) days.add(d);
      const p = source.plan, prev = result.plan;
      // Keep one complete sequence; never splice scores from different missions.
      if (p && (!prev || p.day > prev.day ||
          (p.day === prev.day && p.scores.length > prev.scores.length))) {
        result.plan = {day:p.day, ids:p.ids.slice(), scores:p.scores.slice()};
      }
      for (const [id,at] of Object.entries(source.cleared || {})) {
        if (at >= (result.bank[id]?.at || 0) && at > (result.cleared[id] || 0)) {
          delete result.bank[id];
          result.cleared[id] = at;
        }
      }
      for (const [id,item] of Object.entries(source.bank)) {
        const at = item.at || item.last * 86400000 - 7 * 3600000 + item.stage;
        if (at <= (result.cleared[id] || 0) || at <= (result.bank[id]?.at || 0)) continue;
        delete result.cleared[id];
        result.bank[id] = {...item, at};
      }
    }
    result.days = [...days].sort((a,b)=>a-b);
    let run=0, previous;
    for (const d of result.days) {
      run = d === previous+1 ? run+1 : 1;
      result.best = Math.max(result.best,run);
      previous=d;
    }
    return result;
  }

  function streak(state, today) {
    const days = new Set(state.days);
    let end = days.has(today) ? today : today - 1, n = 0;
    while (days.has(end - n)) n++;
    return n;
  }

  // Only a perfect response advances a review. Early practice cannot skip intervals.
  function record(state, id, score, today) {
    const current = state.bank[id];
    state.cleared ??= {};
    const at = Math.max(Date.now(),(current?.at || state.cleared[id] || 0)+1);
    if (score !== 5) {
      delete state.cleared[id];
      state.bank[id] = {score, stage:0, due:today, last:today, at};
    } else if (current && current.due <= today) {
      if (current.stage === 3) {
        delete state.bank[id];
        state.cleared[id]=at;
      }
      else {
        current.due = today + [1,3,7][current.stage];
        current.stage++;
        current.last = today;
        current.at = at;
      }
    }
  }

  // The checklist tracks personal actions only. Never infer eligibility from a practice score.
  const stages=[
    ['Pilih formasi','Cocokkan incaranmu dengan pengumuman instansi untuk periode yang kamu ikuti.',[
      'Cek jabatan, kualifikasi pendidikan, dan unit penempatan.',
      'Catat formasi pilihan dan tautan pengumuman instansi.'
    ],'#formasi','Lihat formasi'],
    ['Siapkan dokumen','Gunakan daftar persyaratan instansi. Simpan dokumen pribadi di tempat yang aman.',[
      'Periksa kesesuaian identitas dan data pendidikan.',
      'Cek format, ukuran, dan keterbacaan berkas yang diminta.'
    ]],
    ['Daftar dan cek hasil administrasi','Gunakan akun SSCASN milikmu. Jika hasil administrasi tidak sesuai, baca ketentuan sanggah pada pengumuman.',[
      'Periksa data dan pilihan sebelum menyelesaikan pendaftaran.',
      'Simpan bukti pendaftaran dan cek hasil administrasi serta pembaruannya.'
    ]],
    ['Persiapan SKD','Gunakan rencana belajar untuk latihan. Hanya pengumuman resmi yang menentukan peserta SKB.',[
      'Susun target dan jadwal belajar.',
      'Cek kartu peserta, jadwal, lokasi, dan ketentuan ujian.',
      'Ikuti SKD sesuai ketentuan dan periksa pengumuman peserta SKB.'
    ],'#beranda','Rencana Belajar Daon'],
    ['Seleksi Kompetensi Bidang (SKB)','Jika namamu tercantum sebagai peserta SKB, ikuti petunjuk untuk jabatanmu. Jenis tes dan jadwal dapat berbeda antarinstansi.',[
      'Cocokkan nomor peserta dan jabatan dengan daftar peserta SKB.',
      'Cek materi pokok, tes CAT, dan tes tambahan jika diwajibkan.',
      'Pilih lokasi bila diminta. Cek kartu, sesi, zona waktu, dan dokumen yang harus dibawa.',
      'Ikuti seluruh tes yang diwajibkan dan simpan bukti kehadiran jika tersedia.'
    ]],
    ['Hasil akhir dan masa sanggah','Baca keterangan kode hasil pada lampiran instansi. Jika ada keberatan, cek alasan yang diperbolehkan dan batas waktu sanggah. Tunggu keputusan resmi sebelum melanjutkan.',[
      'Cek hasil integrasi SKD dan SKB untuk nomor peserta dan formasi yang benar.',
      'Periksa jadwal sanggah dan ajukan melalui kanal resmi jika perlu.',
      'Cek hasil pascasanggah atau pengumuman final yang berlaku. Simpan salinannya.'
    ]],
    ['Pemberkasan dan usul NIP','Khusus peserta yang dinyatakan lulus dalam pengumuman resmi. Jika masih menunggu hasil, kembali ke tahap 6. Instansi yang mengusulkan NIP.',[
      'Cek instruksi pemberkasan, tenggat, dan daftar dokumen dari instansi.',
      'Isi Daftar Riwayat Hidup (DRH) di SSCASN sesuai petunjuk dan cocokkan dengan dokumen asli.',
      'Unggah berkas sesuai ketentuan di kanal resmi, periksa kembali, lalu simpan bukti penyelesaian.',
      'Pantau permintaan perbaikan, perkembangan usul NIP, dan arahan berikutnya dari instansi.'
    ]]
  ];
  // A signed timestamp preserves both checking and unchecking across offline devices.
  function checklist(stage,marks={}) {
    const tasks=stages[stage][2];
    const checked=tasks.map((_,i)=>marks[(stage+1)+'-'+(i+1)]>0);
    return {checked,count:checked.filter(Boolean).length,total:tasks.length};
  }

  const defaultStudy = {goal:425,minutes:30,exam:null,at:0};
  const isoDay = d => new Date(d*86400000).toISOString().slice(0,10);

  // Give threshold deficits precedence over the remaining overall target.
  function agenda({today,study=defaultStudy,latest,scorePlan,T,stats,due,history,lesson}) {
    const remaining=study.exam===null ? null : study.exam-today;
    const light=remaining!==null && remaining>=0 && remaining<=2;
    const minutes=light?Math.min(20,study.minutes):study.minutes;
    const score=latest && scorePlan(latest,[],study.goal);
    const deficit=score?.below[0];
    const subject=deficit?.s || (score?.gap ? score.focus[0]?.s : null);
    const completed=history.filter(h=>day(Date.parse(h.createdAt))===today && Object.hasOwn(T,h.k))
      .sort((a,b)=>Date.parse(a.createdAt)-Date.parse(b.createdAt));
    const known=k=>stats[k]?.n>0;
    const priority=k=>(T[k].s===subject?100:0)+Math.min(due[k]||0,5)*5+
      (known(k)?(1-stats[k].c/stats[k].n)*10:3);
    const keys=Object.keys(T);
    // Rotate equally suitable topics for learners without a score history.
    const ranked=keys.slice(today%keys.length).concat(keys.slice(0,today%keys.length))
      .sort((a,b)=>priority(b)-priority(a));
    const focus=ranked[0],name=T[focus].n;
    const reason=deficit ? deficit.s+' masih kurang '+deficit.need+' poin dari ambang simulasi.' :
      subject ? 'Daon memprioritaskan '+subject+' untuk mengejar target.' :
      due[focus] ? 'Ada soal '+name+' yang perlu diulang.' :
      known(focus) ? 'Skor latihan '+name+' sebesar '+Math.round(100*stats[focus].c/stats[focus].n)+'%.' :
      'Coba '+name+' untuk memetakan kemampuanmu.';
    const read=lesson?.day===today && Object.hasOwn(T,lesson.k);
    const tasks=[];
    if(minutes>=20) tasks.push({type:'lesson',k:read?lesson.k:focus,done:!!read,min:minutes===20?10:5});
    const used=new Set();
    for(let i=0;i<(minutes===45?2:minutes===30?1:0);i++){
      const k=completed[i]?.k || ranked.find(key=>!used.has(key)) || focus;
      tasks.push({type:'practice',k,done:!!completed[i],min:15});
      used.add(k);
    }
    return {remaining,minutes,light,focus,reason,tasks,score};
  }

  function planFor(state, today, ids, topic, stats, shuffle, focus) {
    if (state.plan?.day === today) return state.plan;
    const ready = Object.keys(state.bank).filter(id => state.bank[id].due <= today && topic(id))
      .sort((a,b) => state.bank[a].due - state.bank[b].due);
    const strength = k => stats[k]?.n ? stats[k].c / stats[k].n : 0.75;
    const fresh = shuffle(ids.filter(id => !state.bank[id] && !state.plan?.ids.includes(id)))
      .sort((a,b) => strength(topic(a)) - strength(topic(b)));
    const chosen = ready.slice(0,5);
    if(focus && chosen.length<5){
      const slots=Math.max(0,2-chosen.filter(id=>topic(id)===focus).length);
      chosen.push(...fresh.filter(id=>topic(id)===focus).slice(0,Math.min(5-chosen.length,slots)));
    }
    const used = new Set(chosen.map(topic));
    for (const id of fresh) {
      if (chosen.length === 5) break;
      if (!used.has(topic(id))) { chosen.push(id); used.add(topic(id)); }
    }
    const list = [...new Set([...chosen,...fresh,...ids])].slice(0,5);
    return {day:today, ids:list, scores:[]};
  }

  function answer(state, today, index, id, score) {
    const plan = state.plan;
    if (plan?.day !== today || plan.scores.length !== index || plan.ids[index] !== id || index >= 5) return false;
    record(state,id,score,today);
    plan.scores.push(score);
    if (plan.scores.length === 5 && !state.days.includes(today)) {
      state.days.push(today);
      state.best = Math.max(state.best, streak(state,today));
    }
    return true;
  }

  function create({uid,T,pool,GEN,inst,stats,rec,qHTML,practiceFeedback,hash,shuffle,scheduleSync,M,LS,scorePlan,practice,onSummary}) {
    const key = 'skd26.daily.v1.' + uid;
    let state = empty(), volatile = false, current, filter = '', date = day();
    let loading = !!scheduleSync, pending = false;
    let syncText = loading ? 'Mengambil progres akun…' : 'Progres tersimpan di browser ini.';
    const home = document.querySelector('#daily-home');
    const root = document.querySelector('#daily-view');
    const fixed = new Map();
    const ref = raw => 'q:' + (raw.id || hash(JSON.stringify([raw.k,raw.q,raw.o])));
    const itemRef = it => it.gen ? 'g:' + it.k + ':' + it.seed : it.raw && ref(it.raw);
    function catalog() {
      for (const k of Object.keys(T)) for (const raw of pool(k)) fixed.set(ref(raw),raw);
    }
    function resolve(id) {
      if (fixed.has(id)) return fixed.get(id);
      const match = /^g:(\w+):(\d{1,10})$/.exec(id);
      if (match && Object.hasOwn(T,match[1]) && Object.hasOwn(GEN,match[1]))
        return {k:match[1],gen:GEN[match[1]],seed:Number(match[2])};
    }
    const topic = id => resolve(id)?.k;
    function read() {
      date = day();
      if (volatile) return;
      try {
        const saved = JSON.parse(localStorage.getItem(key));
        if (saved?.bank && Array.isArray(saved.days)) state = saved;
        else state = empty();
      } catch { volatile = true; }
    }
    const dialog=document.querySelector('#study-dialog');
    const goalKey='skd26.goal.'+uid;
    function preferences() {
      const prior=LS.get(goalKey,null);
      return state.study || (Number.isInteger(prior)&&prior>=1&&prior<=550 ?
        {...defaultStudy,goal:prior,at:1}:defaultStudy);
    }
    function setStudy(changes) {
      read();
      const previous=preferences();
      state.study={...previous,...changes,at:Math.max(Date.now(),previous.at+1)};
      LS.set(goalKey,state.study.goal);
      save();
      summary();
    }
    function todayPlan() {
      if(!fixed.size && window.SKD_BANK_V3_STATUS?.status!=='loading') catalog();
      const due={};
      for(const id of entries()){
        if(state.bank[id].due>date) continue;
        const k=topic(id);
        if(k) due[k]=(due[k]||0)+1;
      }
      return agenda({today:date,study:preferences(),latest:LS.get('skd26.hist',[])[0],
        T,stats:stats(),due,history:LS.get('skd26.practiceHist',[]),lesson:state.lesson,scorePlan});
    }
    function editStudy() {
      read();
      const {goal,minutes,exam}=preferences();
      dialog.innerHTML=`<form class="study-form"><h2>Atur rencana belajar</h2>
        <label>Target skor SKD<input name="goal" type="number" min="1" max="550" required value="${goal}"></label>
        <small>Target ini juga dipakai di hasil tryout. Skor maksimal 550.</small>
        <label>Waktu belajar per hari<select name="minutes">${[10,20,30,45].map(n=>'<option value="'+n+'" '+(minutes===n?'selected':'')+'>'+n+' menit</option>').join('')}</select></label>
        <label>Tanggal ujian (opsional)<input type="date" name="exam" min="${isoDay(date)}" value="${exam && exam>=date?isoDay(exam):''}"></label>
        <small>Mulai H−2, Daon membatasi agenda hingga 20 menit untuk mengulang materi. Tanggal memakai WIB.</small>
        <div class="row"><button type="submit" class="pri">Simpan rencana</button><button type="button" data-close>Batal</button></div></form>`;
      dialog.querySelector('[data-close]').onclick=()=>dialog.close();
      dialog.querySelector('form').onsubmit=e=>{
        e.preventDefault();
        const fields=e.target.elements;
        setStudy({goal:fields.goal.valueAsNumber,minutes:Number(fields.minutes.value),
          exam:fields.exam.value?fields.exam.valueAsNumber/86400000:null});
        dialog.close();
      };
      dialog.showModal();
    }
    function lesson(k) {
      if(!Object.hasOwn(T,k)||!M[k])return;
      const opened=date;
      dialog.innerHTML=`<small>${T[k].s} · Ringkasan materi</small><h2>${T[k].n}</h2>
        <ul>${M[k].r.map(line=>'<li>'+line+'</li>').join('')}</ul><p>${M[k].t}</p>
        <div class="row"><button class="pri" data-read>Sudah dipelajari</button><button data-close>Tutup</button></div>`;
      dialog.querySelector('[data-close]').onclick=()=>dialog.close();
      dialog.querySelector('[data-read]').onclick=()=>{
        read();
        if(opened===date){state.lesson={day:date,k,at:Date.now()};save();}
        dialog.close();
        summary();
      };
      dialog.showModal();
    }

    function status(text) {
      syncText=text;
      document.querySelectorAll('[data-daily-status]').forEach(el=>el.textContent=note());
    }
    function save(changed=true) {
      try { localStorage.setItem(key,JSON.stringify(state)); }
      catch { volatile = true; }
      if (changed && scheduleSync) {
        pending=true;
        status('Menunggu sinkronisasi akun…');
        scheduleSync(250);
      }
    }
    function reconcile(remote) {
      read();
      pending=false;
      const prior=state;
      const prefs=preferences();
      state=mergeDaily(remote,prefs.at && !prior.study?{...prior,study:prefs}:prior);
      if(state.study)LS.set(goalKey,state.study.goal);
      const planChanged=JSON.stringify(prior.plan)!==JSON.stringify(state.plan);
      const bankChanged=JSON.stringify(prior.bank)!==JSON.stringify(state.bank);
      if (JSON.stringify(prior)!==JSON.stringify(state)) save(false);
      summary();
      if (!loading && ((location.hash==='#misi' && planChanged) ||
          (location.hash==='#kesalahan' && bankChanged && !current && !root.querySelector('[data-next]')))) render();
      refreshJourney();
      return state.journey || state.study || state.lesson || state.plan || state.days.length || entries().length || Object.keys(state.cleared).length ? state : undefined;
    }
    function settled(ok,enabled) {
      if (!enabled) status('Sesi berubah. Muat ulang untuk menyinkronkan progres.');
      else if (!ok) status('Belum tersinkron. Akan dicoba lagi saat online.');
      else if (!pending) status('Tersinkron ke akun.');
      if (loading) {
        loading=false;
        if (['#misi','#kesalahan','#perjalanan'].includes(location.hash)) render();
      }
    }
    function capture(items,answers) {
      read();
      items.forEach((it,i) => {
        const id = itemRef(it), a = answers[i];
        if (id) record(state,id,a == null ? null : it.tkp ? it.w[a] : a === it.a ? 5 : 0,date);
      });
      save();
      summary();
    }
    const note = () => (volatile ? 'Penyimpanan browser tidak tersedia. ' : '') + syncText + ' · Hari berganti pukul 00.00 WIB.';
    const count = () => state.plan?.day === date ? state.plan.scores.length : 0;
    const entries = () => Object.keys(state.bank).sort((a,b) => state.bank[a].due - state.bank[b].due);
    const bar = n => '<div class="daily-bar" aria-hidden="true">' + Array.from({length:5},(_,i)=>'<i class="'+(i<n?'filled':'')+'"></i>').join('')+'</div>';
    function summary() {
      read();
      const n = count(), ids = entries(), due = ids.filter(id=>state.bank[id].due<=date).length;
      const week = Array.from({length:7},(_,i)=>{
        const d = date-6+i, label = ['Min','Sen','Sel','Rab','Kam','Jum','Sab'][new Date(d*86400000).getUTCDay()];
        return '<span class="'+(state.days.includes(d)?'filled':'')+'" title="'+(state.days.includes(d)?'Selesai':'Belum selesai')+'">'+label+'</span>';
      }).join('');
      home.hidden = false;
      const {minutes,remaining,light,score,reason,tasks}=todayPlan();
      const {goal}=preferences();
      const streakDays=streak(state,date);
      const missionHint=n===5?'Streak tercatat':streakDays?'Jaga streak '+streakDays+' hari':state.days.length?'Mulai lagi hari ini':'Mulai streak hari ini';
      const finished=tasks.filter(t=>t.done).length+Number(n===5);
      const timing=remaining===null?'':remaining<0?' · Perbarui tanggal ujian':remaining===0?' · Hari ujian':' · H−'+remaining;
      const gap=score?(score.gap?'Kurang '+score.gap+' poin':'Target tercapai'):'Belum ada skor tryout';
      const todo=tasks.map(t=>`<div class="study-task">
        <span class="study-mark ${t.done?'done':''}" aria-hidden="true">${t.done?'✓':'○'}</span>
        <div><strong>${t.type==='lesson'?'Pelajari':'Latihan'} ${T[t.k].n}</strong>
        <small>${T[t.k].s} · ${t.done?'Selesai':t.min+' menit'}</small></div>
        ${t.done?'':'<button data-'+t.type+'="'+t.k+'">'+(t.type==='lesson'?'Baca':'Latihan')+'</button>'}</div>`).join('');
      const missionCta=n===5?'Lihat hasil':n?'Lanjutkan misi':'Mulai misi';
      const missionTitle=n===5?'Misi hari ini selesai.':n>0?'Lanjutkan, tinggal '+(5-n)+' soal.':'Satu sesi kecil untuk hari ini.';
      home.innerHTML=`<div class="plan-top"><div class="plan-title"><div><div class="eyebrow">Rencana Belajar Daon</div><h2>${missionTitle}</h2><p>${finished} dari ${tasks.length+1} kegiatan selesai · ±${minutes} menit${timing}</p></div></div>
        <button class="study-settings pill" data-settings>Atur rencana</button></div>
        <div class="mission-card">
         <img class="mission-daon" src="/assets/daon.png" alt="" width="120" height="80">
         <div class="mission-copy"><div class="eyebrow">Daily Mission Daon</div>
         <div class="mission-line">${n} dari 5 soal<span>${missionHint}${n===5?'':' · ±10 menit'}</span></div>${bar(n)}</div>
         <button class="pri pill mission-cta" data-go="misi">${missionCta}</button>
        </div>
        <div class="plan-stats">
         <div class="plan-stat"><small>Learning streak</small><b>${streakDays} hari</b><span>Rekor ${state.best|0} hari</span></div>
         <button class="plan-stat" data-go="kesalahan"><small>Bank Kesalahan</small><b>${ids.length} soal</b><span>${due} jatuh tempo</span></button>
         <div class="plan-stat"><small>Target</small><b>${goal}</b><span>${gap}</span></div>
        </div>
        ${tasks.length?'<div class="agenda-head"><h3>Agenda hari ini</h3><span>±'+minutes+' menit</span></div><div class="study-tasks">'+todo+'</div>':''}
        <div class="daily-foot"><a href="#perjalanan">Perjalanan Seleksi CPNS →</a><a href="#perjalanan" data-notice-badge hidden></a><small data-daily-status>${note()}</small></div>`;
      window.SKDNotices?.watch(uid);
      onSummary?.();
    }
    function journey() {
      const marks=state.journey||{};
      const progress=stages.map((_,i)=>checklist(i,marks));
      const last=LS.get('skd26.hist',[])[0];
      const summary=last?'Tryout terakhir '+Number(last.TWK+last.TIU+last.TKP)+' · Target '+Number(preferences().goal):'Target latihan '+Number(preferences().goal);
      root.innerHTML=`<div class="daily-head"><h1>Perjalanan Seleksi CPNS</h1><button data-go="beranda">Beranda</button></div>
        <p>Buka tahap yang kamu perlukan. Centang sendiri kegiatan yang sudah dilakukan. Daon tidak terhubung ke akun SSCASN. Hanya kegiatan yang kamu konfirmasi yang ditandai.</p>
        <section class="notices">
          <div class="daily-head"><h2>Pengumuman incaran</h2><button data-refresh>Muat ulang</button></div>
          <p class="sm">Pengumuman tingkat instansi untuk CPNS 2026. Daftar diperiksa saat dibuka dan setiap jam selama halaman aktif. Status baca tersimpan di browser ini. Data dapat tersimpan hingga satu jam. <a href="#formasi">Atur incaran</a></p>
          <div class="notice-feed" aria-live="polite">Memuat incaran…</div>
          <div class="notice-match"></div>
        </section>
        <div class="journey-progress" role="status"></div>
        <div class="journey">${stages.map(([title,intro,tasks,href,label],i)=>`
          <details><summary><span class="step-no">0${i+1}</span><strong>${title}</strong><span class="step-count"></span></summary>
          <div class="step-body"><p>${intro}</p>
          ${i===3?'<strong>'+summary+'</strong>':''}
          ${tasks.map((task,j)=>`<label><input type="checkbox" data-mark="${i+1}-${j+1}"><span>${task}</span></label>`).join('')}
          <a href="${href||'https://sscasn.bkn.go.id/'}" ${href?'':'target="_blank" rel="noopener"'}>${label||'Buka SSCASN BKN ↗'}</a></div></details>`).join('')}</div>
        <p class="sm mut">Jadwal dan syarat mengikuti pengumuman terbaru instansi. Sebagai contoh alur periode 2024, lihat
        <a href="https://www.bkn.go.id/unggahan/2024/12/00-Pengumuman-Jadwal-SKB-CAT-CPNS-BKN-TA-2024.pdf" target="_blank" rel="noopener">jadwal SKB BKN</a> dan
        <a href="https://www.bkn.go.id/unggahan/2025/01/Pengumuman-Hasil-Akhir-Pasca-Sanggah-CPNS-BKN-TA-2024.pdf" target="_blank" rel="noopener">hasil pascasanggah dan pemberkasan BKN</a>.</p>`;
      window.SKDNotices?.mount(root.querySelector('.notices'),uid,id=>{
        const box=root.querySelector('[data-mark="'+id+'"]');
        if(!box)return;
        box.closest('details').open=true;
        if(!box.checked){box.checked=true;box.dispatchEvent(new Event('change',{bubbles:true}))}
        box.closest('details').scrollIntoView({block:'start'});
      });
      const next=progress.findIndex(p=>p.count<p.total);
      if(next>=0)root.querySelectorAll('.journey details')[next].open=true;
      appendStatus();
      refreshJourney();
    }
    function refreshJourney(){
      if(location.hash!=='#perjalanan'||!root.querySelector('.journey'))return;
      let count=0,total=0;
      root.querySelectorAll('.journey details').forEach((section,i)=>{
        const p=checklist(i,state.journey);
        count+=p.count;total+=p.total;
        section.querySelector('.step-count').textContent=p.count+' / '+p.total;
        section.classList.toggle('checked',p.count===p.total);
        section.querySelectorAll('input').forEach((box,j)=>box.checked=p.checked[j]);
      });
      root.querySelector('.journey-progress').textContent=count+' dari '+total+' kegiatan ditandai';
    }
    root.onchange=e=>{
      const id=e.target.dataset.mark;
      if(!id || location.hash!=='#perjalanan')return;
      read();
      state.journey??={};
      const at=Math.max(Date.now(),Math.abs(state.journey[id]||0)+1);
      state.journey[id]=e.target.checked?at:-at;
      save();
      refreshJourney();
    };

    function bank() {
      current = null;
      const ids = entries().filter(id=>topic(id));
      const keys = [...new Set(ids.map(topic))];
      if (!keys.includes(filter)) filter = '';
      const rows = ids.filter(id=>!filter || topic(id)===filter);
      root.innerHTML = `<h1>Bank Kesalahan</h1><p>Soal yang salah, kosong, atau mendapat skor TKP di bawah 5 masuk ke sini. Jawab tepat saat jatuh tempo, lalu ulangi setelah 1, 3, dan 7 hari sampai tuntas.</p>
      <div class="row"><button data-go="beranda">Beranda</button><button class="pri" data-go="misi">${count()===5?'Hasil misi':'Misi hari ini'}</button>
      ${ids.length?'<select aria-label="Topik"><option value="">Semua topik</option>'+keys.map(k=>'<option value="'+k+'" '+(filter===k?'selected':'')+'>'+T[k].n+'</option>').join('')+'</select>':''}</div>
      <p class="sm mut" data-daily-status>${note()}</p><div class="daily-list"></div>`;
      const list = root.querySelector('.daily-list');
      if (!rows.length) list.textContent = entries().length?'Soal belum tersedia. Coba muat ulang.':'Bank masih kosong. Mulai misi atau latihan per topik dulu, yuk.';
      rows.forEach((id,i)=>{
        const b=state.bank[id], raw=resolve(id), t=T[raw.k], wait=b.due-date;
        const row=document.createElement('button');
        row.dataset.review=i;
        const reason=b.stage?'Ulangan '+b.stage+'/3':b.score===null?'Kosong':b.score?'TKP '+Number(b.score)+'/5':'Belum tepat';
        const text=String(raw.q || inst(raw).q).replace(/<[^>]*>/g,' ').trim().slice(0,90);
        row.innerHTML='<span><b>'+t.s+' · '+t.n+'</b><small></small></span><span>'+reason+' · '+(wait>0?wait+' hari lagi':'Ulangi sekarang')+'</span>';
        row.querySelector('small').textContent=text||'Soal gambar '+(i+1);
        row.onclick=()=>question(id,null);
        list.append(row);
      });
      const select=root.querySelector('select');
      if (select) select.onchange=()=>{filter=select.value;bank();};
    }
    function mission() {
      const plan=planFor(state,date,[...fixed.keys()],topic,stats(),shuffle,todayPlan().focus);
      if (plan.ids.length<5) {root.textContent='Soal belum tersedia. Coba muat ulang.';return;}
      if (plan!==state.plan) {state.plan=plan;save();}
      const i=count();
      if (i===5) {
        root.innerHTML=`<img src="/assets/daon.png" alt="" width="102" height="68"><h1>Misi hari ini selesai!</h1>
        <p>${plan.scores.filter(s=>s===5).length} dari 5 jawaban mendapat poin penuh. Streak kamu sekarang <b>${streak(state,date)} hari</b>.</p>
        <p>${entries().length?'Daon menyimpan soal yang masih perlu diulang di Bank Kesalahan.':'Semua soal di bank sudah tuntas.'} Misi baru tersedia besok.</p>
        <div class="row"><button class="pri" data-go="kesalahan">Bank Kesalahan</button><button data-go="beranda">Lihat rencana belajar</button></div>`;
      } else question(plan.ids[i],i);
    }
    function appendStatus() {
      const label=document.createElement('p');
      label.className='sm mut';
      label.dataset.dailyStatus='';
      label.setAttribute('role','status');
      label.textContent=note();
      root.append(label);
    }
    function question(id,index) {
      const raw=resolve(id);
      if (!raw) {
        root.innerHTML='<p>Soal belum tersedia. Coba muat ulang.</p><button data-go="beranda">Beranda</button>';
        return;
      }
      const it=inst(raw), t=T[it.k];
      current={id,index,it,date};
      root.innerHTML=`<div class="daily-head"><strong>${index===null?'Bank Kesalahan':'Daily Mission Daon · '+(index+1)+'/5'}</strong>
        <button data-go="${index===null?'kesalahan':'beranda'}">Kembali</button></div>
        ${index===null?'':bar(index)}<p>${t.s} · ${t.n}</p><div class="daily-body">${qHTML(it,null,false)}</div>`;
      if (index===null) appendStatus();
      root.scrollIntoView({block:'start'});
    }
    function render() {
      current=null;
      summary();
      if (!['#misi','#kesalahan','#perjalanan'].includes(location.hash)) return;
      if (loading) {root.textContent='Mengambil progres akun…';return;}
      if(location.hash==='#perjalanan'){journey();root.scrollIntoView({block:'start'});return;}
      if (window.SKD_BANK_V3_STATUS?.status==='loading') {root.textContent='Menyiapkan soal…';return;}
      if (!fixed.size) catalog();
      if (location.hash==='#misi') {
        mission();
        appendStatus();
      } else bank();
      root.scrollIntoView({block:'start'});
    }
    home.onclick=e=>{
      const b=e.target.closest('button');
      if(!b)return;
      if(b.hasAttribute('data-settings'))editStudy();
      else if(b.dataset.lesson)lesson(b.dataset.lesson);
      else if(b.dataset.practice)practice(b.dataset.practice);
      else if(b.dataset.go)location.hash=b.dataset.go;
    };
    root.onclick=e=>{
      const b=e.target.closest('button');
      if (!b) return;
      if (b.dataset.go) {
        if (location.hash==='#'+b.dataset.go) render();
        else location.hash=b.dataset.go;
        return;
      }
      if (b.hasAttribute('data-next')) return render();
      if (!current || !b.matches('.opt')) return;
      const {it,id,index,date:started}=current, sel=Number(b.dataset.i);
      current=null;
      read();
      const score=it.tkp?it.w[sel]:sel===it.a?5:0;
      if (started!==date) return render();
      if (index===null) record(state,id,score,date);
      else if (!answer(state,date,index,id,score)) return render();
      save();
      void rec(it.k,score,5);
      summary();
      if (index!==null) root.querySelector('.daily-bar').outerHTML=bar(index+1);
      const entry=state.bank[id];
      const hint=entry?(entry.due>date?'Ulangi lagi dalam '+(entry.due-date)+' hari.':'Tersimpan di Bank Kesalahan.'):(index===null?'Tuntas! Soal ini keluar dari bank.':'');
      root.querySelector('.daily-body').innerHTML=qHTML(it,sel,false)+practiceFeedback(it,sel)+
        '<div class="row"><button class="pri" data-next>'+(index===null?'Kembali ke bank':index===4?'Lihat hasil':'Soal berikutnya')+'</button>'+hint+'</div>';
      root.querySelectorAll('.opt').forEach(el=>el.disabled=true);
      root.querySelector('.practice-feedback').scrollIntoView({block:'start'});
    };
    window.addEventListener('storage',e=>{
      if(e.key!==key) return;
      const oldPlan=JSON.stringify(state.plan);
      summary();
      refreshJourney();
      if(location.hash==='#misi' && oldPlan!==JSON.stringify(state.plan)) render();
      if(location.hash==='#kesalahan' && !current && !root.querySelector('[data-next]')) render();
    });
    function snapshot() {
      read();
      const ids=entries(), plan=todayPlan();
      const week=Array.from({length:7},(_,i)=>{
        const d=date-6+i, label=['Min','Sen','Sel','Rab','Kam','Jum','Sab'][new Date(d*86400000).getUTCDay()];
        return {label,done:state.days.includes(d)};
      });
      return {mission:count(),bank:ids.length,due:ids.filter(id=>state.bank[id].due<=date).length,
        streak:streak(state,date),best:state.best|0,goal:preferences().goal,
        focus:plan.focus,focusName:T[plan.focus]?.n||'',reason:plan.reason,score:plan.score,week};
    }
    function rollover() {
      if (day()!==date) render();
    }
    window.addEventListener('focus',rollover);
    setInterval(rollover,30000);
    return {render,capture,summary,reconcile,settled,uid,snapshot,setGoal:goal=>setStudy({goal})};
  }
  window.DaonDaily={create,day,empty,record,streak,answer,planFor,mergeDaily,agenda,checklist,stages};
})();

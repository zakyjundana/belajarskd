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

  function planFor(state, today, ids, topic, stats, shuffle) {
    if (state.plan?.day === today) return state.plan;
    const ready = Object.keys(state.bank).filter(id => state.bank[id].due <= today && topic(id))
      .sort((a,b) => state.bank[a].due - state.bank[b].due);
    const strength = k => stats[k]?.n ? stats[k].c / stats[k].n : 0.75;
    const fresh = shuffle(ids.filter(id => !state.bank[id] && !state.plan?.ids.includes(id)))
      .sort((a,b) => strength(topic(a)) - strength(topic(b)));
    const chosen = ready.slice(0,5);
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

  function create({uid,T,pool,GEN,inst,stats,rec,qHTML,practiceFeedback,hash,shuffle,scheduleSync}) {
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
      state=mergeDaily(remote,prior);
      const planChanged=JSON.stringify(prior.plan)!==JSON.stringify(state.plan);
      const bankChanged=JSON.stringify(prior.bank)!==JSON.stringify(state.bank);
      if (JSON.stringify(prior)!==JSON.stringify(state)) save(false);
      summary();
      if (!loading && ((location.hash==='#misi' && planChanged) ||
          (location.hash==='#kesalahan' && bankChanged && !current && !root.querySelector('[data-next]')))) render();
      return state.plan || state.days.length || entries().length || Object.keys(state.cleared).length ? state : undefined;
    }
    function settled(ok,enabled) {
      if (!enabled) status('Sesi berubah. Muat ulang untuk menyinkronkan progres.');
      else if (!ok) status('Belum tersinkron. Akan dicoba lagi saat online.');
      else if (!pending) status('Tersinkron ke akun.');
      if (loading) {
        loading=false;
        if (['#misi','#kesalahan'].includes(location.hash)) render();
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
      home.innerHTML = `<div class="daily-main"><img src="/assets/daon.png" alt="" width="96" height="64">
        <div><h2>Daily Mission Daon</h2><p>${n===5?'Misi selesai! Besok kita lanjut lagi.':n?'Lanjutkan dari soal ke-'+(n+1)+'.':due?'Daon dahulukan soal yang perlu diulang.':'Jawab 5 soal untuk menjaga streak.'}</p></div></div>
        <div><strong>${n} / 5 soal</strong>${bar(n)}<button class="pri" data-go="misi">${n===5?'Lihat hasil':n?'Lanjutkan misi':'Mulai misi'}</button></div>
        <div><strong>Learning Streak · ${streak(state,date)} hari</strong><div class="daily-week">${week}</div>
        <p>Rekor ${state.best|0} hari · ${due} soal siap diulang</p></div>
        <div class="daily-foot"><button data-go="kesalahan">Bank Kesalahan (${ids.length})</button><small data-daily-status>${note()}</small></div>`;
    }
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
      const plan=planFor(state,date,[...fixed.keys()],topic,stats(),shuffle);
      if (plan.ids.length<5) {root.textContent='Soal belum tersedia. Coba muat ulang.';return;}
      if (plan!==state.plan) {state.plan=plan;save();}
      const i=count();
      if (i===5) {
        root.innerHTML=`<img src="/assets/daon.png" alt="" width="102" height="68"><h1>Misi hari ini selesai!</h1>
        <p>${plan.scores.filter(s=>s===5).length} dari 5 jawaban mendapat poin penuh. Streak kamu sekarang <b>${streak(state,date)} hari</b>.</p>
        <p>${entries().length?'Daon menyimpan soal yang masih perlu diulang di Bank Kesalahan.':'Semua soal di bank sudah tuntas.'} Misi baru tersedia besok.</p>
        <div class="row"><button class="pri" data-go="kesalahan">Bank Kesalahan</button><button data-go="beranda">Beranda</button></div>`;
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
      if (!['#misi','#kesalahan'].includes(location.hash)) return;
      if (loading) {root.textContent='Mengambil progres akun…';return;}
      if (window.SKD_BANK_V3_STATUS?.status==='loading') {root.textContent='Menyiapkan soal…';return;}
      if (!fixed.size) catalog();
      if (location.hash==='#misi') {
        mission();
        appendStatus();
      } else bank();
      root.scrollIntoView({block:'start'});
    }
    home.onclick=e=>{const go=e.target.closest('[data-go]');if(go) location.hash=go.dataset.go;};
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
      if(location.hash==='#misi' && oldPlan!==JSON.stringify(state.plan)) render();
      if(location.hash==='#kesalahan' && !current && !root.querySelector('[data-next]')) render();
    });
    function rollover() {
      if (day()!==date) render();
    }
    window.addEventListener('focus',rollover);
    setInterval(rollover,30000);
    return {render,capture,summary,reconcile,settled,uid};
  }
  window.DaonDaily={create,day,empty,record,streak,answer,planFor,mergeDaily};
})();

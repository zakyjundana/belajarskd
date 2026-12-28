(() => {
  'use strict';
  const endpoint='/api/announcements?agency=';
  const limit=25*1024*1024;
  const stages={'3-2':'Administrasi','5-1':'Daftar peserta SKB','6-1':'Hasil akhir SKD dan SKB'};
  const supported=['BPK','BPS','Kemenkum','Kementan','Kemlu','Kemendikdasmen','Kejaksaan RI'];
  const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const date=t=>new Date(t).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Jakarta'})+' WIB';
  const normalize=s=>s.normalize('NFKC').replace(/[‐‑–−]/g,'-').replace(/[\u200b\u00ad]/g,'');
  function digits(input){
    const id=normalize(input).trim().replace(/[ -]/g,'');
    return /^\d{8,24}$/.test(id)?id:null;
  }
  // Match whole identifiers, retaining leading zeroes. Never join rows or pages.
  function includesId(text,id){
    if(!/^\d{8,24}$/.test(id))return false;
    // Keep table columns separate. A short query must not match part of a
    // longer number containing printed separators.
    const tokens=normalize(text).matchAll(/(?<![\p{L}\p{N}-])\d+(?:[ -]\d+)*(?![\p{L}\p{N}-])/gu);
    for(const token of tokens){
      if(digits(token[0])===id)return true;
    }
    return false;
  }

  async function scan(bytes,id,progress,isActive){
    if(bytes.byteLength>limit)throw Error('large');
    if(new TextDecoder().decode(bytes.subarray(0,5))!=='%PDF-')throw Error('type');
    const pdf=await import('/assets/pdfjs/pdf.min.mjs');
    pdf.GlobalWorkerOptions.workerSrc='/assets/pdfjs/pdf.worker.min.mjs';
    const task=pdf.getDocument({data:bytes,isEvalSupported:false,useWorkerFetch:false,
      useWasm:false,disableFontFace:true,stopAtErrors:false});
    const hits=[];
    let unread=0;
    try{
      const doc=await task.promise;
      for(let page=1;page<=doc.numPages;page++){
        if(!isActive())throw Error('cancel');
        progress(page,doc.numPages);
        const p=await doc.getPage(page);
        try{
          const {items}=await p.getTextContent();
          let text='',previous;
          for(const item of items){
            if(typeof item.str!=='string')continue;
            if(previous){
              const distance=item.transform[4]-previous.transform[4]-previous.width;
              if(previous.hasEOL || Math.abs(item.transform[5]-previous.transform[5])>2)text+='\n';
              else if(distance>Math.max(4,item.height*.65))text+='\t';
              else if(distance>1)text+=' ';
            }
            if(!item.str.trim()&&!item.hasEOL)continue;
            text+=item.str;
            previous=item;
          }
          if(!/\d/.test(text))unread++;
          else if(includesId(text,id))hits.push(page);
        }finally{p.cleanup()}
      }
      return {hits,unread,total:doc.numPages};
    }finally{await task.destroy()}
  }

  function matchPanel(panel,confirm){
    panel.innerHTML=`<h3>Cocokkan nomor peserta</h3>
      <p class="sm">Pilih PDF pengumuman resmi dari perangkat atau dari daftar di atas. PDF dan nomor diperiksa di browser ini. Nomor tidak disimpan atau dikirim ke server.</p>
      <label>PDF pengumuman · maks. 25 MB<input type="file" accept="application/pdf,.pdf"></label>
      <p class="sm notice-source"></p>
      <label>Jenis daftar<select><option value="">Pilih jenis hasil seleksi</option>${Object.entries(stages).map(([key,label])=>'<option value="'+key+'">'+label+'</option>').join('')}</select></label>
      <label>Nomor peserta atau registrasi sesuai daftar<input type="text" inputmode="numeric" maxlength="36" autocomplete="off" spellcheck="false" placeholder="8–24 digit, jangan masukkan NIK"></label>
      <div class="notice-actions"><button class="pri" type="button">Cocokkan nomor</button><button type="button">Bersihkan</button></div>
      <div role="status" class="notice-result"></div>`;
    const [file,input]=panel.querySelectorAll('input'),kind=panel.querySelector('select');
    const [submit,reset]=panel.querySelectorAll('button'),source=panel.querySelector('.notice-source');
    const result=panel.querySelector('.notice-result');
    let link=null,token=0;
    function invalidate(){token++;result.textContent='';submit.disabled=false}
    file.onchange=()=>{link=null;source.textContent='';kind.value='';invalidate()};
    input.oninput=kind.onchange=invalidate;
    reset.onclick=()=>{invalidate();kind.value='';file.value=input.value=source.textContent='';link=null;input.focus()};
    submit.onclick=async()=>{
      invalidate();
      const id=digits(input.value),local=file.files[0],selected=kind.value;
      if(!local&&!link){result.textContent='Pilih PDF pengumuman terlebih dahulu.';return}
      if(local?.size>limit){result.textContent='Ukuran PDF melebihi 25 MB.';return}
      if(!selected){result.textContent='Tentukan jenis daftar hasil yang ingin diperiksa.';return}
      if(!id){result.textContent='Masukkan 8–24 digit lengkap, termasuk nol di depan.';return}
      const job=token,active=()=>job===token&&input.isConnected&&location.hash==='#perjalanan';
      submit.disabled=true;
      result.textContent='Menyiapkan PDF…';
      try{
        let doc=local;
        if(link){
          doc=await fetch(link,{cache:'no-store'});
          if(!doc.ok)throw Error('fetch');
        }
        const bytes=new Uint8Array(await doc.arrayBuffer());
        if(!active())return;
        const {hits,unread,total}=await scan(bytes,id,(i,n)=>{result.textContent='Memeriksa halaman '+i+' dari '+n+'…'},active);
        if(!active())return;
        if(!hits.length){
          result.textContent=(unread===total?'Tidak ada angka yang terbaca. PDF mungkin berupa hasil pindai.':
            'Nomor tidak ditemukan dalam teks yang terbaca.'+(unread?' Ada '+unread+' halaman tanpa angka terbaca.':''))+
            ' Cek nomor, periode, dan dokumen asli secara manual. Hasil ini tidak menentukan kelulusan.';
          return;
        }
        result.innerHTML='<strong>Nomor ditemukan di halaman PDF '+hits.slice(0,15).join(', ')+(hits.length>15?' dan lainnya':'')+'.</strong>'+
          '<p>Periksa nama, formasi, periode, dan kode hasil di dokumen asli. Kecocokan nomor saja tidak membuktikan kelulusan.</p>';
        const label=document.createElement('label');
        label.className='notice-verify';
        label.innerHTML='<input type="checkbox"><span></span>';
        label.querySelector('span').textContent={'3-2':'Saya sudah menyimpan bukti pendaftaran dan memeriksa hasil administrasi.',
          '5-1':'Saya sudah memastikan nomor dan jabatan saya tercantum di daftar peserta SKB.',
          '6-1':'Saya sudah memeriksa hasil integrasi untuk nomor dan formasi saya.'}[selected];
        const button=document.createElement('button');
        button.disabled=true;button.textContent='Tandai kegiatan tahap '+selected[0];
        label.onchange=()=>{button.disabled=!label.querySelector('input').checked};
        button.onclick=()=>{
          if(!active()||!label.querySelector('input').checked)return;
          confirm(selected);
          reset.click();
          result.textContent='Kegiatan tahap '+selected[0]+' ditandai. Nomor dan pilihan berkas sudah dibersihkan.';
        };
        result.append(label,button);
      }catch(err){
        if(active())result.textContent=err.message==='fetch'?'Unduh PDF dari instansi lalu pilih berkas di sini.':
          'PDF tidak bisa dibaca. Gunakan PDF teks tanpa kata sandi atau periksa dokumen asli secara manual.';
      }finally{if(active())submit.disabled=false}
    };
    return (agency,item)=>{
      invalidate();file.value='';
      link=endpoint+encodeURIComponent(agency)+'&pdf='+encodeURIComponent(item.url);
      source.textContent='PDF dipilih dari '+agency+' · '+item.title;
      kind.value=item.stage===5?'5-1':item.stage===6?'6-1':/administrasi/i.test(item.title)?'3-2':'';
      input.focus();
    };
  }

  const seenKey=(uid,agency)=>'skd26.notices.'+uid+'.'+agency;
  function readKeys(uid,agency){
    try{
      const value=JSON.parse(localStorage.getItem(seenKey(uid,agency))||'[]');
      return Array.isArray(value)?value:[];
    }catch{return []}
  }
  const badgeCounts=new Map();
  let owner,checked=0,busy=false;
  const homeVisible=()=>!location.hash||location.hash==='#beranda';
  function paintBadge(){
    const link=document.querySelector('[data-notice-badge]');
    if(!link)return;
    const count=[...badgeCounts.values()].reduce((n,x)=>n+x,0);
    link.textContent=count?count+' pengumuman belum dibaca':'';
    link.hidden=!count;
  }
  async function fetchListing(agency){
    const res=await fetch(endpoint+encodeURIComponent(agency),{cache:'no-store'});
    if(!res.ok)throw Error('unavailable');
    return res.json();
  }
  async function checkHome(){
    if(!homeVisible()||document.hidden||busy||Date.now()-checked<3600000)return;
    busy=true;
    try{
      const groups=await window.SKDCompetition.incaran(owner);
      badgeCounts.clear();
      await Promise.all(groups.filter(g=>supported.includes(g.agency)).map(async({agency})=>{
        const data=await fetchListing(agency).catch(()=>null);
        if(!data||data.stale)return;
        const seen=readKeys(owner,agency);
        badgeCounts.set(agency,data.items.filter(x=>!seen.includes(x.url+'|'+x.title)).length);
      }));
      checked=Date.now();
    }catch{checked=Date.now()-3300000}
    finally{busy=false;paintBadge()}
  }
  function watch(uid){
    if(!uid||uid==='guest')return;
    if(!owner){
      owner=uid;
      setInterval(checkHome,60000);
      document.addEventListener('visibilitychange',checkHome);

    }
    paintBadge();
    void checkHome();
  }

  function mount(root,uid,confirm){
    const listings=root.querySelector('.notice-feed'),panel=root.querySelector('.notice-match');
    const select=matchPanel(panel,confirm);
    const refresh=root.querySelector('[data-refresh]');
    const active=()=>root.isConnected&&location.hash==='#perjalanan';
    let lastAttempt=0;
    async function load(){
      if(refresh.disabled||!active())return;
      refresh.disabled=true;
      lastAttempt=Date.now();
      const byAgency=new Map();
      try{
        const groups=await window.SKDCompetition.incaran(uid);
        if(!active())return;
        listings.replaceChildren();
        badgeCounts.clear();
        if(!groups.length)listings.innerHTML='Belum ada incaran. <a href="#formasi">Simpan formasi</a> untuk memantau instansinya.';
        for(const {agency,roles} of groups){
          const box=document.createElement('article');
          box.innerHTML='<strong>'+esc(agency)+'</strong><small>'+esc(roles.join(' · '))+'</small><div>Memeriksa portal…</div>';
          listings.append(box);
          byAgency.set(agency,box.querySelector('div'));
        }
        await Promise.all(groups.map(async({agency})=>{
          const out=byAgency.get(agency);
          if(!supported.includes(agency)){
            out.innerHTML='Pemantauan otomatis belum tersedia. Cek kanal instansi atau <a href="https://sscasn.bkn.go.id/" target="_blank" rel="noopener">SSCASN</a>, lalu pilih PDF di bawah.';
            return;
          }
          try{
            const data=await fetchListing(agency);
            if(!active())return;
            const seen=readKeys(uid,agency);
            const updateBadge=()=>badgeCounts.set(agency,data.stale?0:data.items.filter(x=>!readKeys(uid,agency).includes(x.url+'|'+x.title)).length);
            updateBadge();
            out.innerHTML='<a target="_blank" rel="noopener noreferrer" href="'+esc(data.portal)+'">Portal resmi ↗</a>'+
              '<small>'+(data.stale?'Belum bisa memperbarui daftar. Periksa portal langsung. ':'')+
              (data.checked?'Terakhir berhasil diperiksa '+date(data.checked):'')+'</small>';
            const more=document.createElement('details');
            more.innerHTML='<summary>Pengumuman lainnya ('+(data.items.length-2)+')</summary>';
            for(const [i,item] of data.items.entries()){
              const row=document.createElement('div');
              const key=item.url+'|'+item.title;
              row.className='notice-item';
              const fresh=!seen.includes(key);
              row.innerHTML='<a target="_blank" rel="noopener noreferrer" href="'+esc(item.url)+'">'+esc(item.title)+'</a>'+
                '<div class="notice-actions">'+(fresh?'<b>Belum dibaca</b>':'')+'<button>Lihat tahap '+Number(item.stage)+'</button></div>';
              row.querySelector('a').onclick=()=>{
                row.querySelector('b')?.remove();
                try{
                  const previous=readKeys(uid,agency);
                  localStorage.setItem(seenKey(uid,agency),JSON.stringify([...new Set([key,...previous])].slice(0,60)));
                  updateBadge();
                }catch{}
              };
              row.querySelector('button').onclick=()=>{
                const stage=document.querySelectorAll('.journey details')[item.stage-1];
                if(stage){stage.open=true;stage.scrollIntoView({block:'start'})}
              };
              if(item.pdf){
                const pick=document.createElement('button');
                pick.textContent='Pilih PDF ini';
                pick.onclick=()=>select(agency,item);
                row.querySelector('.notice-actions').append(pick);
              }
              if(i<2)out.append(row);else more.append(row);
            }
            if(data.items.length>2)out.append(more);
          }catch{out.textContent='Gagal memuat pengumuman. Coba lagi atau periksa kanal resmi instansi.'}
        }));
      }catch{listings.textContent='Incaran belum bisa dimuat. Periksa koneksi atau masuk kembali.'}
      finally{refresh.disabled=false}
    }
    refresh.onclick=load;
    load();
    const timer=setInterval(()=>{
      if(!active()){clearInterval(timer);return}
      if(!document.hidden&&Date.now()-lastAttempt>=3600000)load();
    },60000);
    const resume=()=>{if(!document.hidden&&Date.now()-lastAttempt>=3600000)load()};
    document.addEventListener('visibilitychange',resume);
    window.addEventListener('hashchange',()=>{
      clearInterval(timer);
      document.removeEventListener('visibilitychange',resume);
      panel.replaceChildren();
    },{once:true});
  }
  function invalidate(){checked=0;badgeCounts.clear();paintBadge()}
  window.SKDNotices={mount,digits,includesId,watch,supported,invalidate};
})();

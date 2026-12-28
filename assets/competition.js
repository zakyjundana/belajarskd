(() => {
  const anchor = document.querySelector('#nav a[href="#tryout"]');
  if (anchor && !document.querySelector('#nav a[href="#leaderboard"]')) {
    anchor.insertAdjacentHTML(
      "afterend",
      '<a href="#leaderboard">Leaderboard</a><a href="#formasi">Formasi</a>',
    );
  }
  const endpoint = "/api/competition";
  const esc = (x) =>
    String(x)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  async function read(url, options = {}) {
    const res = await fetch(url, { cache: "no-store", ...options });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data)
      throw Error(data?.error || "Layanan belum tersedia. Coba lagi nanti.");
    return data;
  }
  const post = (body) =>
    read(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  const agencies = {
    "Badan Gizi Nasional":"BGN", "Badan Intelijen Negara":"BIN",
    "Badan Pemeriksa Keuangan":"BPK", "Badan Pengawasan Keuangan dan Pembangunan":"BPKP",
    "Badan Pusat Statistik":"BPS", "Badan Siber dan Sandi Negara":"BSSN",
    "Kejaksaan Republik Indonesia":"Kejaksaan RI", "Kementerian Agama":"Kemenag",
    "Kementerian Hak Asasi Manusia":"KemenHAM", "Kementerian Hukum":"Kemenkum",
    "Kementerian Imigrasi dan Pemasyarakatan":"Kemenimipas", "Kementerian Kehutanan":"Kemenhut",
    "Kementerian Kelautan dan Perikanan":"KKP",
    "Kementerian Kependudukan Dan Pembangunan Keluarga/Badan Kependudukan Dan Keluarga Berencana Nasional":"Kemendukbangga BKKBN",
    "Kementerian Kesehatan":"Kemenkes", "Kementerian Keuangan":"Kemenkeu",
    "Kementerian Koperasi":"Kemenkop", "Kementerian Luar Negeri":"Kemlu",
    "Kementerian Pendidikan Dasar dan Menengah":"Kemendikdasmen",
    "Kementerian Pendidikan Tinggi, Sains, dan Teknologi":"Kemdiktisaintek",
    "Kementerian Pertanian":"Kementan", "Kepolisian Negara":"Polri", "Mahkamah Agung RI":"MA"
  };
  const kinds={"UMUM":"Umum","PUTRA/PUTRI PAPUA":"Putra/Putri Papua",
    "PENYANDANG DISABILITAS":"Penyandang Disabilitas","LULUSAN TERBAIK":"Lulusan Terbaik"};
  let nationalCache, historyCache, archiveCache;
  async function catalog(targets=null) {
    const base=await read("/data/formasi.json");
    if (targets && targets.every(id=>id.startsWith("bpk26-"))) return base;
    try {
      const data=nationalCache ??= await read("/data/cpns-2026.json");
      const history=historyCache ??= await read("/data/skd-history.json").catch(()=>null);
      const legacy=new Map(base.rows.map(f=>[f.id,f]));
      const [agency,role,area,kind,education]=data.dicts;
      const selected=targets && new Set(targets);
      const rows=[];
      for(const [id,a,r,l,k,e,quota,minAge,maxAge,str] of data.rows){
        if(selected && !selected.has(id))continue;
        const old=legacy.get(id);
        const org=agency[a],short=agencies[org]||org;
        const teacher=!education[e] && short==="Kemendikdasmen";
        const [key,related]=history?.matches?.[id] || [];
        const group=history?.groups?.[key];
        const comparisonNote=group?.source==="14" && related
          ? "Rumah sakit dan direktorat sama. Subunit 2024 berbeda."
          : group?.source==="19b" && short==="Kemendikdasmen"
            ? "Data Kemendikbudristek 2024 untuk unit yang sama. Struktur organisasi atau jurusan bisa berbeda."
            : null;
        const benchmark=old?.history || (group && {...group,related,comparisonNote,reference:history.sources[group.source]});
        rows.push({...old,history:benchmark,id,agency:org,short,role:role[r],area:area[l],
          region:old?.area,kind:kinds[kind[k]]||kind[k],quota,minAge,maxAge,str,
          education:education[e] || (teacher
            ? "S-1 atau D-IV sesuai jabatan dan sertifikat pendidik yang sesuai"
            : "Cek kualifikasi guru di pengumuman instansi"),
          extraSource:education[e]?null:teacher
            ? "https://casn.kemendikdasmen.go.id/cpns/cpns2026"
            : "https://osdm.kemdiktisaintek.go.id/pengadaan/pengumuman-detail.php?id=23"
        });
      }
      // Rotate agencies so all of them can be discovered on the first page.
      const seen=new Map();
      for (const row of rows) {
        row.order=seen.get(row.agency) || 0;
        seen.set(row.agency,row.order+1);
      }
      rows.sort((a,b)=>a.order-b.order);
      return {...base,rows,history,open:data.open,close:data.close};
    } catch {
      nationalCache=null;
      return {...base,partial:true};
    }
  }

  const normalize = (x) =>
    x
      .toLowerCase()
      .replace(/\bs[ -]?1\b/g, "s1")
      .replace(/\bd[ -]?(iii|3)\b/g, "d3")
      .replace(/\bd[ -]?(iv|4)\b/g, "d4");
  const sum = (s) => s.TWK + s.TIU + s.TKP;
  const label = (f) =>
    (f.short || "BPK") + " · " + f.role + " · " + f.area + " · " + f.education + " · " + f.kind;
  const fmt = (n) => n.toLocaleString("id-ID", { maximumFractionDigits: 1 });
  function analysis(f, s) {
    const h = f.history;
    const lines = [];
    if (f.agency && f.short!=="BPK" && f.kind!=="Umum")
      lines.push("Cek ambang khusus dan syarat instansi di SSCASN.");
    else if (s) {
      const needs =
        f.kind === "Umum"
          ? [
              ["TWK", 65],
              ["TIU", 80],
              ["TKP", 166],
            ]
          : [
              ["TIU", 60],
              ["Total", 286],
            ];
      const gap = needs
        .map(([k, v]) => [k, v - (k === "Total" ? sum(s) : s[k])])
        .filter((x) => x[1] > 0);
      lines.push(
        gap.length
          ? "Kurang " + gap.map(([k, n]) => n + " poin " + k).join(", ")
          : "Ambang SKD terpenuhi",
      );
    }
    if (s && h) {
        const diff = sum(s) - h.avg;
        lines.push(
          diff === 0
            ? "Sama dengan rata-rata 2024"
            : fmt(Math.abs(diff)) +
                " poin di " +
                (diff > 0 ? "atas" : "bawah") +
                " rata-rata 2024",
        );
    }
    if (!h) lines.push("Belum ada data pembanding terverifikasi.");
    if (h?.related) lines.push("Pembanding dari kelompok serupa");
    return lines.join(" · ");
  }
  function practice(score) {
    const keys = [
      ["TWK", 65, 150, "kon"],
      ["TIU", 80, 175, "sil"],
      ["TKP", 166, 225, "pel"],
    ];
    const [subject, min, , key] = keys.sort(
      ([a, x, m], [b, y, n]) =>
        Math.max(y - score[b], 0) - Math.max(x - score[a], 0) ||
        score[a] / m - score[b] / n,
    )[0];
    return (
      '<button data-practice="' +
      key +
      '">Latihan ' +
      subject +
      " · " +
      (score[subject] < min
        ? "kejar " + (min - score[subject]) + " poin"
        : "perkuat subtes terendah") +
      "</button>"
    );
  }
  function filter(name, values) {
    return (
      '<select aria-label="' +
      name +
      '"><option value="">Semua ' +
      name +
      "</option>" +
      [...new Set(values)]
        .map((x) => "<option>" + esc(x) + "</option>")
        .join("") +
      "</select>"
    );
  }
  let showSaved = false;
  async function welcome(userId) {
    const key="skd26.welcomeLogin";
    try {
      const login=JSON.parse(sessionStorage.getItem(key));
      if (!login) return;
      sessionStorage.removeItem(key);
      if (!userId || login.user!==userId || !(login.expires>Date.now())) return;
      const start=location.hash;
      const data=await read(endpoint+"?welcome=1");
      if (!data.welcome || data.userId!==userId || location.hash!==start ||
          document.querySelector("dialog[open]") || document.querySelector("#tfin")) return;
      const count=data.targets.length;
      const dialog=document.createElement("dialog");
      dialog.className="rank-welcome";
      dialog.setAttribute("aria-labelledby","welcome-title");
      dialog.innerHTML=`<div class="eyebrow">Baru di Belajar SKD</div>
        <h2 id="welcome-title">Mau tampil di leaderboard?</h2>
        <p>Skor terbaik dari tryout lengkapmu sudah bisa masuk peringkat komunitas. Secara default, peserta lain hanya melihat nomor anonim dan skor.</p>
        <form>
          <label class="rank-name">Username leaderboard
            <input name="username" type="text" placeholder="pejuang_asn" maxlength="20" autocomplete="off" autocapitalize="none" aria-describedby="welcome-hint">
          </label>
          <p class="sm" id="welcome-hint">3–20 karakter, diawali huruf. Boleh memakai angka dan garis bawah. Username akan tampil di samping skor lama dan baru, termasuk di grup formasi.</p>
          <div class="row"><button type="submit" class="pri" value="show">Tampilkan username</button>
          <button type="submit" value="hide">Tetap anonim</button></div>
          <p class="sm">Bisa diubah kapan saja di Profil leaderboard.</p>
        </form>
        <p role="status" tabindex="-1"></p>
        <aside><strong>${count ? count+" formasi incaran tersimpan" : "Sudah punya formasi incaran?"}</strong>
          <p class="sm">Cek kuota, syarat pendidikan dan pembanding skor historis jika tersedia.</p>
          <a href="#formasi">${count?"Bandingkan incaran":"Cari formasi"}</a></aside>
        <div class="row"><button type="button" autofocus>Nanti saja</button></div>`;
      const form=dialog.querySelector("form");
      const note=dialog.querySelector("[role=status]");
      const dismiss=dialog.querySelector("button[type=button]");
      const link=dialog.querySelector("a");
      const close=()=>dialog.close();
      dismiss.onclick=close;
      link.onclick=()=>{
        showSaved=count>0;
        close();
        if(location.hash==="#formasi") window.dispatchEvent(new Event("hashchange"));
      };
      dialog.addEventListener("close",()=>{
        window.removeEventListener("hashchange",close);
        dialog.remove();
      },{once:true});
      window.addEventListener("hashchange",close);
      form.onsubmit=async event=>{
        event.preventDefault();
        if(form.dataset.busy) return;
        const anonymous=event.submitter?.value==="hide";
        const field=form.elements.username;
        if (!anonymous && !field.value.trim()){
          note.textContent="Isi username atau pilih Tetap anonim.";
          field.focus();
          return;
        }
        form.dataset.busy="1";
        const buttons=Array.from(form.querySelectorAll("button"));
        buttons.forEach(b=>b.disabled=true);
        note.textContent="Menyimpan…";
        try {
          const saved=await post({action:"profile",welcome:true,userId,anonymous,
            username:anonymous?"":field.value});
          if (!dialog.isConnected) return;
          form.hidden=true;
          note.textContent=saved.username?"Kamu tampil sebagai @"+saved.username+". ":"Kamu tetap anonim. ";
          const board=document.createElement("a");
          board.href="#leaderboard";
          board.textContent="Lihat leaderboard";
          board.onclick=close;
          note.append(board);
          dismiss.textContent="Tutup";
          note.focus();
          if(location.hash==="#leaderboard") await page("leaderboard",[],()=>{});
        } catch(err) {
          note.textContent=err.message;
        } finally {
          delete form.dataset.busy;
          buttons.forEach(b=>b.disabled=false);
        }
      };
      document.body.append(dialog);
      dialog.showModal();
    } catch {
      // A storage or network failure must never prevent learning after login.
    }
  }

  function benchmarkCard(h, reference) {
    return `<div class="benchmark">
      ${h.related ? `<p><strong>Kelompok serupa</strong> · ${esc(h.comparisonNote || "Unit atau syarat pendidikan bisa berbeda.")}</p>` : ""}
      <strong>${fmt(h.avg)} / 550</strong> · rata-rata SKD ${h.n} peserta lulus akhir 2024
      <p class="sm">Rentang ${h.min}–${h.max} · SKD terendah dari ${h.participants} peserta SKB · ${h.lowSKB}</p>
      ${h.n===1 ? "<p class='sm'>Hanya satu lulusan. Gunakan sebagai gambaran terbatas.</p>" : ""}
      ${h.education ? '<p class="sm">Data 2024 hanya untuk ' + esc(h.education) + "</p>" : ""}
      ${h.edu ? `<details><summary>Kriteria 2024</summary><p class="sm">${esc(h.role)} · ${esc(h.kind)} · ${esc(h.area)}</p><p class="sm">${esc(h.edu)}</p></details>` : ""}
      <a class="sm" href="${esc(reference.url)}#page=${h.page}" target="_blank" rel="noopener">Hasil ${esc(reference.name)} 2024, hlm. ${h.page}</a>
      ${reference.announcement ? ` · <a class="sm" href="${esc(reference.announcement)}" target="_blank" rel="noopener">Pengumuman resmi ${esc(reference.name)}</a>` : ""}</div>`;
  }

  function bindArchive(root, history) {
    const archive=root.querySelector(".skd-archive");
    const input=root.querySelector(".archive-query");
    const results=root.querySelector(".archive-results");
    const more=root.querySelector(".archive-more");
    let limit=15;
    function show(){
      const terms=normalize(input.value).split(/\s+/).filter(Boolean);
      const hits=archiveCache.filter(h=>{
        const text=normalize([history.sources[h.source].name,h.role,h.area,h.kind,h.edu].join(" "));
        return terms.every(term=>text.includes(term));
      });
      more.hidden=hits.length<=limit;
      results.innerHTML=`<p>${hits.length.toLocaleString("id-ID")} kelompok hasil 2024</p>`+
        hits.slice(0,limit).map(h=>`<article class="panel"><h3>${esc(h.role)}</h3>
          <p>${esc(history.sources[h.source].name)} · ${esc(h.kind)} · ${esc(h.area)}</p>
          ${benchmarkCard(h,history.sources[h.source])}</article>`).join("");
    }
    archive.ontoggle=async()=>{
      if(!archive.open)return;
      results.textContent="Memuat arsip…";
      try {
        archiveCache ??= await read("/data/skd-archive.json");
        input.disabled=false;
        show();
      } catch {
        archiveCache=null;
        results.textContent="Arsip gagal dimuat. Tutup lalu buka lagi untuk mencoba ulang.";
      }
    };
    input.oninput=()=>{limit=15;show();};
    more.onclick=()=>{limit+=15;show();};
  }

  function explore(root, c, targets, score, train, interest) {
    const day = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
    const status =
      day < c.open
        ? "Belum dibuka"
        : day > c.close
          ? "Ditutup"
          : "Dibuka sesuai jadwal";
    const saved = new Set(targets);
    const rows = c.rows;
    const orgs=[...new Set(rows.map(f=>f.agency||"Badan Pemeriksa Keuangan"))].sort();
    const coverage=new Map();
    for(const f of rows){
      const org=f.agency||"Badan Pemeriksa Keuangan";
      const item=coverage.get(org)||{count:0,matched:0};
      item.count++;
      if(f.history)item.matched++;
      coverage.set(org,item);
    }
    const total=n=>n.toLocaleString("id-ID");
    const seats=list=>total(list.reduce((sum,f)=>sum+f.quota,0));
    root.innerHTML = `<div class="head"><div><div class="eyebrow">CPNS Nasional 2026 · ${orgs.length} instansi</div>
      <h1>Formasi incaran</h1>
      ${c.partial?'<p role="alert">Katalog nasional gagal dimuat. Hanya data BPK tersedia. Muat ulang untuk mencoba lagi.</p>':""}
      <p><strong>${seats(rows)} kebutuhan</strong> · ${total(rows.length)} kelompok formasi</p>
      <p>27 November – 21 Desember 2026 · ${status}</p>
      <p class="sm mut">Data 18 Desember 2026. Konfirmasi jadwal, syarat dan penempatan terbaru di
      <a href="https://sscasn.bkn.go.id/daftar-formasi/" target="_blank" rel="noopener">SSCASN BKN</a>.
      Rujukan BPK · <a href="${c.source}" target="_blank" rel="noopener">Pengumuman</a> dan
      <a href="${c.supplement}" target="_blank" rel="noopener">tambahan jurusan</a>.</p></div></div>
      <p><a href="#perjalanan">Pantau pengumuman incaran dan cek nomor peserta →</a></p>
      <p class="sm mut">Peminat menunjukkan jumlah akun Belajar SKD yang menyimpan formasi ini. Jumlah pelamar resmi SSCASN bisa berbeda.</p>
      <div class="panel focus-score">${score ? "Tryout terakhir · <strong>" + sum(score) + "/550</strong> · TWK " + score.TWK + " · TIU " + score.TIU + " · TKP " + score.TKP + " " + practice(score) : '<a href="#tryout">Kerjakan tryout</a> untuk membandingkan skormu.'}
      <p class="sm">Umum · TWK ≥65, TIU ≥80, TKP ≥166. Khusus BPK · TIU ≥60 dan total ≥286. Rekomendasi latihan memakai acuan umum.</p>
      <p class="sm mut">${total(rows.filter(f=>f.history).length)} kelompok di ${new Set(rows.filter(f=>f.history).map(f=>f.agency)).size} instansi punya pembanding SKD 2024. Rata-rata dihitung dari nilai SKD peserta yang dinyatakan lulus akhir dalam lampiran masing-masing. Kuota dan jurusan bisa berubah. Sampel kecil kurang mewakili persaingan. Memenuhi ambang atau melampaui rata-rata tidak menjamin masuk SKB atau lulus akhir.</p></div>
      ${c.history?.count ? `<details class="panel"><summary>Cakupan pembanding per instansi</summary>
      <p>Jumlah formasi 2026 dengan pembanding dari seluruh formasi instansi. Angka nol berarti belum ada padanan terverifikasi.</p>
      <ul>${orgs.map(org=>{
        const item=coverage.get(org);
        return `<li>${esc(agencies[org]||org)} · ${total(item.matched)} dari ${total(item.count)}</li>`;
      }).join("")}</ul></details>
      <details class="panel skd-archive"><summary>Arsip hasil 2024 · ${total(c.history.count)} kelompok</summary>
      <p>Arsip mencakup jabatan lama yang belum punya padanan di katalog 2026. Nama instansi mengikuti dokumen 2024.</p>
      <input class="archive-query" type="search" aria-label="Cari arsip 2024" placeholder="Contoh BPS Arsiparis" disabled>
      <div class="archive-results"></div><button type="button" class="archive-more" hidden>Tampilkan lagi</button></details>` :
      c.partial?"":'<p role="alert">Arsip nasional belum termuat. Muat ulang untuk mencoba lagi.</p>'}
      <div class="comp-filters">
      <input type="search" aria-label="Cari formasi" placeholder="Instansi, jabatan, jurusan, lokasi">
      ${filter("instansi",orgs)}
      <input type="search" aria-label="Lokasi penempatan" placeholder="Wilayah atau unit kerja">
      ${filter(
        "jenis",
        rows.map((f) => f.kind),
      )}
      <input type="number" min="1" aria-label="Kuota minimum" placeholder="Min. kuota">
      <select aria-label="Tampilan"><option>Semua formasi</option><option>Bandingkan incaran</option><option>Ada data historis</option><option>Masih dibuka</option></select></div>
      <p class="sm mut">Simpan untuk membandingkan. Jika ikut tryout peringkat, alias dan nilai juga tampil di grup incaran.</p>
      <p role="status"></p><div class="comp-grid"></div>
      <div class="row"><button type="button" data-page="-1">Sebelumnya</button><span class="page-label"></span><button type="button" data-page="1">Berikutnya</button></div>`;
    const [query, agency, area, kind, quota, view] =
      root.querySelectorAll(".comp-filters input,.comp-filters select");
    if(c.history?.count)bindArchive(root,c.history);
    if (showSaved && saved.size) view.selectedIndex=1;
    showSaved=false;
    const grid = root.querySelector(".comp-grid"),
      note = root.querySelector("[role=status]");
    const perPage=30;
    const hasTotals=!!interest;
    interest ??= {};
    let current=0;
    const pageLabel=root.querySelector(".page-label");
    const prev=root.querySelector('[data-page="-1"]'),next=root.querySelector('[data-page="1"]');
    const cached=new Map();
    const searchText=value=>{
      if(!cached.has(value))cached.set(value,normalize(value));
      return cached.get(value);
    };
    function render() {
      const words = normalize(query.value).trim().split(/\s+/).filter(Boolean);
      const place=normalize(area.value).trim();
      const list=rows.filter(f=>{
        const org=f.agency||"Badan Pemeriksa Keuangan";
        if (agency.value && agency.value!==org || kind.value && kind.value!==f.kind ||
            f.quota<Number(quota.value) || view.selectedIndex===1 && !saved.has(f.id) ||
            view.selectedIndex===2 && !f.history || view.selectedIndex===3 && (day<c.open || day>c.close)) return false;
        if(place && !searchText(f.area).includes(place) && !searchText(f.region||"").includes(place))return false;
        return words.every(w=>[org,f.short||"BPK",f.role,f.area,f.region,f.education,f.related,f.kind]
          .some(value=>value && searchText(value).includes(w)));
      });
      const pages=Math.ceil(list.length/perPage);
      current=Math.min(current,Math.max(0,pages-1));
      pageLabel.textContent=pages>1?`Halaman ${current+1} dari ${pages}`:"";
      prev.hidden=next.hidden=pages<=1;
      prev.disabled=current===0;
      next.disabled=current+1>=pages;
      note.textContent=total(list.length)+" kelompok formasi · "+seats(list)+" kursi · "+saved.size+" tersimpan · "+total(list.filter(f=>f.history).length)+" dengan pembanding 2024";
      grid.innerHTML =
        list.slice(current*perPage,(current+1)*perPage)
          .map((f) => {
            const h = f.history;
            const count=interest[f.id] ?? (hasTotals ? 0 : null);
            const degrees=esc(f.education).replaceAll(" | ", " · ");
            return `<article class="panel"><div class="eyebrow">${esc(f.kind)} · ${f.quota} kursi</div>
          <p class="sm mut">${esc(f.agency||"Badan Pemeriksa Keuangan")}</p>
          <h2>${esc(f.role)}</h2><p>${esc(f.area)}</p>
          ${degrees.length>200?`<details><summary>Kualifikasi pendidikan (${f.education.split(" | ").length})</summary><p class="sm">${degrees}</p></details>`:`<p class="sm mut">${degrees}</p>`}
          ${f.extraSource?`<a href="${f.extraSource}" class="sm" target="_blank" rel="noopener">Cek syarat guru di instansi</a>`:""}
          ${f.minAge?`<p class="sm">Usia ${f.minAge}–${f.maxAge} tahun${f.str?" · STR diperlukan":""}</p>`:""}
          ${f.related ? '<details><summary>Jurusan sepadan</summary><p class="sm">'+esc(f.related)+'</p></details>' : ''}
          ${h ? benchmarkCard(h,h.reference || {url:c.historical,name:"BPK"}) : ""}
          <p>${analysis(f, score)}</p>
          <p class="sm target-interest">${Number.isInteger(count)
            ? `<strong>${count.toLocaleString("id-ID")} peminat</strong> di Belajar SKD${saved.has(f.id)?" · termasuk kamu":""}`
            : "Jumlah peminat belum tersedia"}</p>
          <button data-target="${f.id}" aria-pressed="${saved.has(f.id)}">${saved.has(f.id) ? "Hapus dari incaran" : "Simpan incaran"}</button>${saved.has(f.id)?'<p><a href="#perjalanan">Pengumuman instansi →</a></p>':""}</article>`;
          })
          .join("") ||
        (view.selectedIndex===2 ? "<p>Belum ada pembanding terverifikasi untuk filter ini. Coba cari di arsip 2024.</p>" :
        "<p>Tidak ada hasil. Ubah filter atau simpan formasi lebih dulu.</p>");
    }
    root.querySelector(".comp-filters").oninput = ()=>{ current=0;render(); };
    root.onclick = async (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.page){
        current+=Number(b.dataset.page);
        render();
        note.scrollIntoView({block:"center"});
        return;
      }
      if (b.dataset.practice) return train(b.dataset.practice);
      const target = b.dataset.target;
      if (!target) return;
      const remove = saved.has(target);
      b.disabled = true;
      try {
        const result=await post({ action: remove ? "remove" : "save", target });
        interest[target]=result.count;
        if (remove) saved.delete(target);
        else saved.add(target);
        window.SKDNotices?.invalidate();
        render();
      } catch (err) {
        note.textContent = err.message;
        b.disabled = false;
      }
    };
    render();
  }

  function badges(position,population) {
    const labels=[];
    if (position<=3) labels.push("Top 3");
    if (position<=10) labels.push("Top 10");
    if (position<=Math.ceil(population/10)) labels.push("Top 10%");
    return labels.length ? '<span class="rank-awards">'+labels.map((label,i)=>
      `<span class="rank-award${i===0 && position<=3?" podium":""}">${label}</span>`
    ).join("")+'</span>' : "";
  }

  function communityPanel(summary) {
    if (!summary) return "";
    const {population,groups,mine,standings=[]}=summary;
    const rows=standings.map(({score,position,count,names=[],ownIndex})=>
      Array.from({length:count},(_,index)=>{
        const self=mine?.position===position && index===(ownIndex ?? names.length);
        const label=names[index] ? esc(names[index])+(self?" (Kamu)":"")
          : self?"Kamu":"Peserta "+String(position+index).padStart(3,"0");
        return `<tr class="${self?"self":""}"><td>#${position}</td><td>${label}${badges(position,population)}</td><td><strong>${score}</strong></td></tr>`;
      }).join("")
    ).join("");
    const ranges=groups.map(g=>`<div class="community-row"><span>${g.bottom}–${g.top}</span><meter min="0" max="${population}" value="${g.count}" aria-label="${g.bottom} hingga ${g.top} poin"></meter><span>${g.count} peserta</span></div>`).join("");
    return `<section class="panel community-board"><div class="eyebrow">Nasional · ${population} peserta</div>
      <h2>Posisi di komunitas</h2>
      ${mine?`<p><strong>#${mine.position} dari ${population} peserta</strong> · Skor terbaikmu ${mine.total}/550</p>`:""}
      <p class="sm mut">Skor terbaik dari tryout lengkap 110 soal yang tersinkron. Skor riwayat belum diverifikasi ulang dari jawaban asli.</p>
      ${rows?`<div class="score-scroll community-ranks"><table>
        <caption>Nomor anonim mengikuti urutan tabel. Skor sama berbagi peringkat dan badge. Top 10% dibulatkan ke atas.</caption>
        <thead><tr><th scope="col">Peringkat</th><th scope="col">Peserta</th><th scope="col">Skor / 550</th></tr></thead>
        <tbody>${rows}</tbody></table></div>`:""}
      ${ranges?`<h3>Distribusi skor</h3>${ranges}`:"<p>Peringkat muncul setelah minimal 5 peserta menyelesaikan tryout.</p>"}
      </section>`;
  }

  let stopRefresh = () => {};
  async function leaderboard(root, c, targets, username) {
    root.innerHTML = `<h1>Leaderboard</h1>
      <details class="panel rank-profile">
        <summary>Profil leaderboard · <span>${username?"@"+esc(username):"Anonim"}</span></summary>
        <form>
          <p class="sm">Jika diaktifkan, username tampil bersama skor lama dan baru di peringkat komunitas dan terverifikasi, termasuk grup formasi. Gunakan nama samaran.</p>
          <label><input type="checkbox" name="publish" ${username?"checked":""}> Tampilkan username saya</label>
          <label class="rank-name">Username
            <input type="text" name="username" autocomplete="off" autocapitalize="none" maxlength="20" minlength="3" pattern="[a-zA-Z][a-zA-Z0-9_]{2,19}" required value="${esc(username)}" ${username?"":"disabled"} placeholder="pejuang_asn">
          </label>
          <p class="sm mut">3–20 karakter, diawali huruf. Boleh memakai angka dan garis bawah. Huruf besar disimpan sebagai huruf kecil.</p>
          <p class="sm">Matikan pilihan ini dan simpan untuk kembali anonim. Username lama bisa dipakai peserta lain.</p>
          <button type="submit">Simpan profil</button>
          <span role="status"></span>
        </form>
      </details>
      <div class="live-status"><span role="status">Mengambil data…</span><button type="button">Perbarui</button></div>
      ${c.history?.count ? `<details class="panel"><summary>Cakupan pembanding per instansi</summary>
      <p>Jumlah formasi 2026 dengan pembanding dari seluruh formasi instansi. Angka nol berarti belum ada padanan terverifikasi.</p>
      <ul>${orgs.map(org=>{
        const item=coverage.get(org);
        return `<li>${esc(agencies[org]||org)} · ${total(item.matched)} dari ${total(item.count)}</li>`;
      }).join("")}</ul></details>
      <details class="panel skd-archive"><summary>Arsip hasil 2024 · ${total(c.history.count)} kelompok</summary>
      <p>Arsip mencakup jabatan lama yang belum punya padanan di katalog 2026. Nama instansi mengikuti dokumen 2024.</p>
      <input class="archive-query" type="search" aria-label="Cari arsip 2024" placeholder="Contoh BPS Arsiparis" disabled>
      <div class="archive-results"></div><button type="button" class="archive-more" hidden>Tampilkan lagi</button></details>` :
      c.partial?"":'<p role="alert">Arsip nasional belum termuat. Muat ulang untuk mencoba lagi.</p>'}
      <div class="comp-filters"><select aria-label="Periode"><option value="all">Sepanjang waktu</option><option value="week">Minggu ini · sejak Senin WIB</option></select>
      <select aria-label="Kelompok"><option value="">Nasional</option>${c.rows
        .filter((f) => targets.includes(f.id))
        .map(
          (f) => '<option value="' + f.id + '">' + esc(label(f)) + "</option>",
        )
        .join("")}</select></div>
      <p><a href="#tryout">Ikut tryout peringkat</a> · <a href="#formasi">Atur formasi incaran</a></p>
      <div class="board-body" aria-live="polite"></div>`;
    const [period, target] = root.querySelectorAll("select"),
      out = root.querySelector(".board-body");
    const status=root.querySelector(".live-status");
    const refresh=status.querySelector("button");
    const stamp=status.querySelector("span");
    let seq=0, timer, stopped=false;
    const visible=()=>!stopped && !document.hidden && location.hash==="#leaderboard";
    function resume(){
      clearTimeout(timer);
      if(visible())render();
    }
    stopRefresh=()=>{
      stopped=true;
      seq++;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange",resume);
      window.removeEventListener("hashchange",stopRefresh);
    };
    window.addEventListener("hashchange",stopRefresh);
    document.addEventListener("visibilitychange",resume);
    refresh.onclick=()=>render();
    const form=root.querySelector(".rank-profile form");
    const {publish,username:field}=form.elements;
    const notice=form.querySelector('[role="status"]');
    const save=form.querySelector("button");
    publish.onchange=()=>{
      field.disabled=!publish.checked;
      notice.textContent="";
      if (publish.checked) field.focus();
    };
    form.onsubmit=async event=>{
      event.preventDefault();
      if (save.disabled) return;
      const body={action:"profile",anonymous:!publish.checked,username:field.value};
      publish.disabled=field.disabled=save.disabled=true;
      notice.textContent="Menyimpan…";
      try {
        const saved=await post(body);
        if (stopped) return;
        field.value=saved.username;
        publish.checked=!!saved.username;
        root.querySelector(".rank-profile summary span").textContent=saved.username?"@"+saved.username:"Anonim";
        notice.textContent=saved.username?"Username ditampilkan.":"Profil anonim.";
        await render();
      } catch(err) {
        notice.textContent=err.message;
      } finally {
        publish.disabled=save.disabled=false;
        field.disabled=!publish.checked;
      }
    };
    async function render(background=false) {
      if(stopped)return;
      clearTimeout(timer);
      refresh.disabled=true;
      const version = ++seq;
      if(background!==true)out.textContent = "Mengambil peringkat…";
      try {
        const { rows, summary } = await read(
          endpoint +
            "?board=1&" +
            new URLSearchParams({ period: period.value, target: target.value }),
        );
        if (seq !== version) return;
        const me = rows.find((x) => x.mine);
        status.dataset.live="true";
        stamp.textContent="Live · "+new Date().toLocaleTimeString("id-ID",{timeZone:"Asia/Jakarta"})+" WIB · tiap 60 detik";
        out.innerHTML = communityPanel(summary) +
          '<h2>Peringkat terverifikasi</h2><p class="sm mut">Skor terbaik dari mode Tryout Peringkat. Skor sama berbagi posisi.</p>'+
          (me
            ? `<div class="panel"><strong>#${me.position} dari ${me.population} peserta</strong> · melewati ${me.percentile}% peserta · ${me.change == null ? "baru" : me.change === 0 ? "tetap" : (me.change > 0 ? "naik " : "turun ") + Math.abs(me.change)} dibanding awal hari WIB</div>`
            : "") +
          (rows.length
            ? `<div class="score-scroll"><table><caption>100 peringkat teratas dan posisimu</caption><thead><tr><th>#</th><th>Peserta</th><th>TWK</th><th>TIU</th><th>TKP</th><th>Total</th></tr></thead><tbody>${rows.map((x) => '<tr class="' + (x.mine ? "self" : "") + '"><td>' + x.position + "</td><td>" + esc(x.alias) + (x.mine ? " (Kamu)" : "") + badges(x.position,x.population) + "</td><td>" + x.twk + "</td><td>" + x.tiu + "</td><td>" + x.tkp + "</td><td><strong>" + x.total + "</strong></td></tr>").join("")}</tbody></table></div>`
            : "<p>Belum ada skor terverifikasi untuk pilihan ini. Ikut Tryout Peringkat untuk masuk tabel.</p>");
      } catch (err) {
        if (seq === version) {
          status.dataset.live="false";
          stamp.textContent="Pembaruan gagal. Coba lagi.";
          if(background!==true || /login/i.test(err.message))out.textContent=err.message;
        }
      } finally {
        if(seq===version){
          refresh.disabled=false;
          if(visible())timer=setTimeout(()=>render(true),60000);
        }
      }
    }
    const withdraw = document.createElement("button");
    withdraw.textContent = "Hapus skor peringkat saya";
    withdraw.onclick = async () => {
      if (
        !confirm(
          "Hapus seluruh percobaan peringkat termasuk sesi berjalan? Riwayat belajar pribadi tetap ada.",
        )
      )
        return;
      withdraw.disabled = true;
      try {
        await post({ action: "withdraw" });
        await render();
      } catch (err) {
        out.textContent = err.message;
      } finally {
        withdraw.disabled = false;
      }
    };
    root.append(withdraw);
    period.onchange = target.onchange = render;
    await render();
  }

  async function page(name, history, train) {
    stopRefresh();
    const root = document.getElementById("v-" + name);
    root.textContent = "Memuat…";
    try {
      const account=await read(name==="formasi" ? endpoint+"?interest=1" : endpoint).catch(()=>null);
      const targets = account?.targets ?? [];
      const c=await catalog(name==="formasi"?null:targets);
      if (name === "leaderboard" && location.hash==="#leaderboard") {stopRefresh();return await leaderboard(root,c,targets,account?.username ?? "")}
      if(name==="leaderboard")return;
      const remote = await read("/api/progress").catch(() => null);
      const score = [...history, ...(remote?.progress?.tryoutHistory || [])]
        .filter(
          (s) =>
            s && ["TWK", "TIU", "TKP"].every((k) => Number.isInteger(s[k])),
        )
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0];
      explore(root, c, targets, score, train, account?.interest);
      if (!account) {
        const msg = document.createElement("p");
        msg.textContent = "Sinkronisasi incaran belum tersedia. Kamu masih bisa mencari dan membandingkan skor.";
        root.prepend(msg);
      }
    } catch (err) {
      root.textContent = err.message;
    }
  }
  async function result(root, score) {
    root.innerHTML =
      '<p><a href="#leaderboard">Cek peringkat</a> · <a href="#formasi">Bandingkan dengan formasi</a></p>';
    try {
      const {targets}=await read(endpoint);
      const c=await catalog(targets);
      for (const f of c.rows.filter((f) => targets.includes(f.id))) {
        const p = document.createElement("p");
        p.textContent = label(f) + " — " + analysis(f, score);
        root.append(p);
      }
    } catch {
      /* The local score must remain available offline. */
    }
  }
  async function incaran(uid){
    const {targets,userId}=await read(endpoint+'?welcome=1');
    if(userId!==uid)throw Error('Akun berubah');
    if(!targets.length)return [];
    // The home badge needs no score history, archives or ranking data.
    const rows=new Map();
    if(targets.every(id=>id.startsWith("bpk26-"))){
      for(const row of (await read("/data/formasi.json")).rows)rows.set(row.id,row);
    }else{
      const data=nationalCache ??= await read("/data/cpns-2026.json");
      const wanted=new Set(targets);
      for(const [id,a,r] of data.rows)if(wanted.has(id)){
        const org=data.dicts[0][a];
        rows.set(id,{short:agencies[org]||org,role:data.dicts[1][r]});
      }
    }
    const groups=new Map();
    for(const id of targets){
      const row=rows.get(id);
      if(!row)throw Error('Katalog belum lengkap');
      const agency=row.short||row.agency||'BPK';
      if(!groups.has(agency))groups.set(agency,new Set());
      groups.get(agency).add(row.role);
    }
    return Array.from(groups,([agency,roles])=>({agency,roles:[...roles]}));
  }
  window.SKDCompetition = { incaran, welcome, page, result, post, analysis };
})();

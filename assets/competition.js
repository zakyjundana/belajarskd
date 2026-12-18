(() => {
  const anchor = document.querySelector('#nav a[href="#tryout"]');
  anchor?.insertAdjacentHTML(
    "afterend",
    '<a href="#leaderboard">Leaderboard</a><a href="#formasi">Formasi</a>',
  );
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
  const catalog = () => read("/data/formasi.json");
  const normalize = (x) =>
    x
      .toLowerCase()
      .replace(/\bs[ -]?1\b/g, "s1")
      .replace(/\bd[ -]?(iii|3)\b/g, "d3")
      .replace(/\bd[ -]?(iv|4)\b/g, "d4");
  const sum = (s) => s.TWK + s.TIU + s.TKP;
  const label = (f) =>
    f.role + " · " + f.area + " · " + f.education + " · " + f.kind;
  const fmt = (n) => n.toLocaleString("id-ID", { maximumFractionDigits: 1 });
  function analysis(f, s) {
    const h = f.history;
    const lines = [];
    if (s) {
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
      if (h) {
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
    }
    if (!h) lines.push("Belum ada data pembanding terverifikasi.");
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

  function explore(root, c, targets, score, train, interest={}) {
    const day = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
    const status =
      day < c.open
        ? "Belum dibuka"
        : day > c.close
          ? "Ditutup"
          : "Dibuka sesuai jadwal";
    const saved = new Set(targets);
    const rows = c.rows;
    root.innerHTML = `<div class="head"><div><div class="eyebrow">CPNS 2026 · ${esc(c.agency)}</div>
      <h1>Formasi incaran</h1><p>952 kebutuhan BPK · 27 November – 21 Desember 2026 · ${status}</p>
      <p class="sm mut">Diperiksa 18 Desember 2026. Cek perubahan, syarat khusus dan batas waktu di
      <a href="${c.source}" target="_blank" rel="noopener">pengumuman BPK</a>, <a href="${c.supplement}" target="_blank" rel="noopener">tambahan jurusan 2 Desember</a> dan
      <a href="https://sscasn.bkn.go.id/daftar-formasi/" target="_blank" rel="noopener">SSCASN untuk seluruh instansi</a>.</p></div></div>
      <p class="sm mut">Jumlah peminat menghitung akun Belajar SKD yang menyimpan formasi, termasuk akunmu jika tersimpan. Angka ini bukan jumlah pelamar SSCASN. BPK tidak menampilkan jumlah pelamar sementara per jabatan. <a href="https://rekrutmen-asn.bpk.go.id/faq/" target="_blank" rel="noopener">FAQ BPK 1.2.2</a></p>
      <div class="panel focus-score">${score ? "Tryout terakhir · <strong>" + sum(score) + "/550</strong> · TWK " + score.TWK + " · TIU " + score.TIU + " · TKP " + score.TKP + " " + practice(score) : '<a href="#tryout">Kerjakan tryout</a> untuk membandingkan skormu.'}
      <p class="sm">Umum · TWK ≥65, TIU ≥80, TKP ≥166. Khusus BPK · TIU ≥60 dan total ≥286. Rekomendasi latihan memakai acuan umum.</p>
      <p class="sm mut">Skor historis berasal dari hasil integrasi 2024. Kuota dan jurusan bisa berubah. Sampel kecil kurang mewakili persaingan. Memenuhi ambang atau melampaui rata-rata tidak menjamin masuk SKB atau lulus akhir.</p></div>
      <div class="comp-filters">
      <input type="search" aria-label="Cari formasi" placeholder="Instansi, jabatan, jurusan, lokasi">
      ${filter(
        "wilayah",
        rows.map((f) => f.area),
      )}${filter(
        "jenis",
        rows.map((f) => f.kind),
      )}
      <input type="number" min="1" aria-label="Kuota minimum" placeholder="Min. kuota">
      <select aria-label="Tampilan"><option>Semua formasi</option><option>Bandingkan incaran</option><option>Ada data historis</option><option>Masih dibuka</option></select></div>
      <p class="sm mut">Simpan untuk membandingkan. Jika ikut tryout peringkat, alias dan nilai juga tampil di grup incaran.</p>
      <p role="status"></p><div class="comp-grid"></div>`;
    const [query, area, kind, quota, view] =
      root.querySelectorAll("input,select");
    if (showSaved && saved.size) view.selectedIndex=1;
    showSaved=false;
    const grid = root.querySelector(".comp-grid"),
      note = root.querySelector("[role=status]");
    function render() {
      const words = normalize(query.value).trim().split(/\s+/);
      const list = rows.filter(
        (f) =>
          words.every((w) =>
            normalize(c.agency + " Badan Pemeriksa Keuangan " + label(f) + " " + (f.related || "")).includes(w),
          ) &&
          (!area.value || area.value === f.area) &&
          (!kind.value || kind.value === f.kind) &&
          f.quota >= Number(quota.value) &&
          [true, saved.has(f.id), !!f.history, status.startsWith("Dibuka")][
            view.selectedIndex
          ],
      );
      note.textContent =
        list.length + " kelompok formasi · " + saved.size + " tersimpan";
      grid.innerHTML =
        list
          .map((f) => {
            const h = f.history;
            const count=interest[f.id];
            return `<article class="panel"><div class="eyebrow">${esc(f.kind)} · ${f.quota} kursi</div>
          <h2>${esc(f.role)}</h2><p>${esc(f.area)}</p><p class="sm mut">${esc(f.education)}</p>
          ${f.related ? '<details><summary>Jurusan sepadan</summary><p class="sm">'+esc(f.related)+'</p></details>' : ''}
          ${
            h
              ? `<div class="benchmark"><strong>${fmt(h.avg)} / 550</strong> · rata-rata SKD ${h.n} peserta lulus akhir 2024
          <p class="sm">Rentang ${h.min}–${h.max} · SKD terendah dari ${h.participants} peserta SKB · ${h.lowSKB}</p>
          ${h.education ? '<p class="sm">Data 2024 hanya untuk ' + esc(h.education) + "</p>" : ""}
          <a class="sm" href="${c.historical}#page=${h.page}" target="_blank" rel="noopener">Hasil BPK 2024, hlm. ${h.page}</a></div>`
              : ""
          }
          <p>${analysis(f, score)}</p>
          <p class="sm target-interest">${Number.isInteger(count)
            ? `<strong>${count.toLocaleString("id-ID")} peminat</strong> di Belajar SKD${saved.has(f.id)?" · termasuk kamu":""}`
            : "Jumlah peminat belum tersedia"}</p>
          <button data-target="${f.id}" aria-pressed="${saved.has(f.id)}">${saved.has(f.id) ? "Hapus dari incaran" : "Simpan incaran"}</button></article>`;
          })
          .join("") ||
        "<p>Tidak ada hasil. Ubah filter atau simpan formasi lebih dulu.</p>";
    }
    root.querySelector(".comp-filters").oninput = render;
    root.onclick = async (e) => {
      const b = e.target.closest("button");
      if (!b) return;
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
      const [c, account] = await Promise.all([catalog(), read(name==="formasi" ? endpoint+"?interest=1" : endpoint).catch(() => null)]);
      const targets = account?.targets ?? [];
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
      const [c, { targets }] = await Promise.all([catalog(), read(endpoint)]);
      for (const f of c.rows.filter((f) => targets.includes(f.id))) {
        const p = document.createElement("p");
        p.textContent = label(f) + " — " + analysis(f, score);
        root.append(p);
      }
    } catch {
      /* The local score must remain available offline. */
    }
  }
  window.SKDCompetition = { welcome, page, result, post, analysis };
})();

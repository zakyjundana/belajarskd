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
  function explore(root, c, targets, score, train) {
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
        await post({ action: remove ? "remove" : "save", target });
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

  async function leaderboard(root, c, targets) {
    root.innerHTML = `<h1>Leaderboard</h1>
      <p>Skor terbaik tiap peserta Belajar SKD dari tryout peringkat lengkap. Skor sama berbagi posisi.</p>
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
    let seq = 0;
    async function render() {
      const version = ++seq;
      out.textContent = "Mengambil peringkat…";
      try {
        const { rows } = await read(
          endpoint +
            "?board=1&" +
            new URLSearchParams({ period: period.value, target: target.value }),
        );
        if (seq !== version) return;
        const me = rows.find((x) => x.mine);
        out.innerHTML =
          (me
            ? `<div class="panel"><strong>#${me.position} dari ${me.population} peserta</strong> · melewati ${me.percentile}% peserta · ${me.change == null ? "baru" : me.change === 0 ? "tetap" : (me.change > 0 ? "naik " : "turun ") + Math.abs(me.change)} dibanding awal hari WIB</div>`
            : "") +
          (rows.length
            ? `<div class="score-scroll"><table><caption>100 peringkat teratas dan posisimu</caption><thead><tr><th>#</th><th>Peserta</th><th>TWK</th><th>TIU</th><th>TKP</th><th>Total</th></tr></thead><tbody>${rows.map((x) => '<tr class="' + (x.mine ? "self" : "") + '"><td>' + x.position + "</td><td>" + esc(x.alias) + (x.mine ? " (Kamu)" : "") + "</td><td>" + x.twk + "</td><td>" + x.tiu + "</td><td>" + x.tkp + "</td><td><strong>" + x.total + "</strong></td></tr>").join("")}</tbody></table></div>`
            : "<p>Belum ada skor terverifikasi untuk pilihan ini. Tryout biasa dan pilot tetap privat.</p>");
      } catch (err) {
        if (seq === version) out.textContent = err.message;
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
    const root = document.getElementById("v-" + name);
    root.textContent = "Memuat…";
    try {
      const [c, account] = await Promise.all([catalog(), read(endpoint).catch(() => null)]);
      const targets = account?.targets ?? [];
      if (name === "leaderboard") return await leaderboard(root, c, targets);
      const remote = await read("/api/progress").catch(() => null);
      const score = [...history, ...(remote?.progress?.tryoutHistory || [])]
        .filter(
          (s) =>
            s && ["TWK", "TIU", "TKP"].every((k) => Number.isInteger(s[k])),
        )
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0];
      explore(root, c, targets, score, train);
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
  window.SKDCompetition = { page, result, post, analysis };
})();

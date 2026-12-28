    const $ = (selector) => document.querySelector(selector);
    const forms = ["loginForm","registerForm","forgotForm","resetForm"];
    let resetToken = "";
    let verifyToken = "";
    const requestedNext = new URLSearchParams(location.search).get("next") || "";
    const pendingNextKey = "bskd_auth_pending_next";

    // Only return to a same-origin destination. Never send an authenticated
    // visitor back to the login route itself, which would create a redirect loop.
    function normalizeSafeNext(value) {
      if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return "";
      try {
        const target = new URL(value, location.origin);
        if (target.origin !== location.origin) return "";
        if (["/account", "/account/", "/account.html"].includes(target.pathname)) return "";
        if (target.pathname === "/api/auth" || target.pathname.startsWith("/api/auth/")) return "";
        return target.pathname + target.search + target.hash;
      } catch {
        return "";
      }
    }

    let safeNext = normalizeSafeNext(requestedNext);
    try {
      if (requestedNext) {
        if (safeNext) {
          localStorage.setItem(pendingNextKey, JSON.stringify({
            path: safeNext,
            expiresAt: Date.now() + 2 * 60 * 60 * 1000
          }));
        } else {
          // Discard stale or recursive login destinations from earlier visits.
          localStorage.removeItem(pendingNextKey);
        }
      } else {
        const pending = JSON.parse(localStorage.getItem(pendingNextKey) || "null");
        const pendingPath = pending && pending.expiresAt > Date.now()
          ? normalizeSafeNext(pending.path)
          : "";
        if (pendingPath) {
          safeNext = pendingPath;
        } else {
          localStorage.removeItem(pendingNextKey);
        }
      }
    } catch {
      safeNext = "";
    }

    function setMessage(message, type) {
      const el = $("#message");
      el.textContent = message || "";
      el.className = "message" + (message ? " show" : "") + (type ? " " + type : "");
    }

    function showMode(mode) {
      $("#authForms").classList.remove("hidden");
      $("#signedIn").classList.add("hidden");
      for (const id of forms) $("#" + id).classList.toggle("hidden", id !== mode);
      $("#tabs").classList.toggle("hidden", mode === "forgotForm" || mode === "resetForm");
      $("#loginTab").classList.toggle("active", mode === "loginForm");
      $("#registerTab").classList.toggle("active", mode === "registerForm");
      $("#heading").textContent = mode === "registerForm" ? "Buat akun baru" :
        mode === "forgotForm" ? "Lupa password" :
        mode === "resetForm" ? "Atur password baru" : "Selamat datang kembali";
      $("#subtitle").textContent = mode === "registerForm" ? "Daftar menggunakan email dan password." :
        mode === "forgotForm" ? "Kami akan mengirim link reset ke email kamu." :
        mode === "resetForm" ? "Pilih password baru untuk akunmu." :
        "Masuk ke akun Belajar SKD 2026.";
      setMessage("", "");
    }

    async function api(path, body) {
      const response = await fetch(path, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Permintaan belum berhasil. Coba lagi.");
      return data;
    }

    function setBusy(form, busy) {
      const button = form.querySelector('button[type="submit"]');
      if (!button) return;
      button.disabled = busy;
      button.dataset.originalText ||= button.textContent;
      button.textContent = busy ? "Memproses..." : button.dataset.originalText;
    }

    async function submitForm(form, action, payload, successMessage) {
      setBusy(form, true);
      setMessage("", "");
      try {
        const result = await api(action, payload);
        setMessage(result.message || successMessage, "success");
        return result;
      } catch (error) {
        setMessage(error.message, "error");
        return null;
      } finally {
        setBusy(form, false);
      }
    }

    $("#loginTab").addEventListener("click", () => showMode("loginForm"));
    $("#registerTab").addEventListener("click", () => showMode("registerForm"));
    $("#forgotLink").addEventListener("click", () => {
      $("#forgotEmail").value = $("#loginEmail").value;
      showMode("forgotForm");
    });
    $("#resendLink").addEventListener("click", async () => {
      const email = $("#loginEmail").value.trim();
      if (!email) return setMessage("Isi email dulu, lalu klik kirim ulang verifikasi.", "error");
      await submitForm($("#loginForm"), "/api/auth/resend-verification", { email },
        "Kalau akun belum terverifikasi, link baru akan dikirim ke inbox.");
    });
    $("#backToLogin1").addEventListener("click", () => showMode("loginForm"));

    $("#loginForm").addEventListener("submit", async (event) => {
      event.preventDefault();
      const result = await submitForm(event.currentTarget, "/api/auth/login", {
        email: $("#loginEmail").value.trim(),
        password: $("#loginPassword").value
      }, "Login berhasil.");
      if (result?.ok) await loadSession({ redirectAfterLogin: true });
      else if (result?.code === "EMAIL_NOT_VERIFIED") setMessage(result.error, "error");
    });

    $("#registerForm").addEventListener("submit", async (event) => {
      event.preventDefault();
      if (Array.from($("#registerPassword").value.normalize("NFKC")).length < 15) {
        return setMessage("Password minimal 15 karakter. Kamu bisa memakai frasa sandi yang mudah diingat.", "error");
      }
      const newsletterConsent = Boolean($("#registerNewsletter")?.checked);
      let acquisition = null;
      try { acquisition = JSON.parse(localStorage.getItem("bskd.attribution") || "null"); } catch {}
      const result = await submitForm(event.currentTarget, "/api/auth/register", {
        display_name: $("#registerName").value.trim(),
        email: $("#registerEmail").value.trim(),
        password: $("#registerPassword").value,
        newsletter_consent: newsletterConsent,
        acquisition
      }, "Cek email untuk verifikasi akun.");
      if (result?.ok) event.currentTarget.reset();
    });

    $("#forgotForm").addEventListener("submit", async (event) => {
      event.preventDefault();
      await submitForm(event.currentTarget, "/api/auth/forgot-password", {
        email: $("#forgotEmail").value.trim()
      }, "Kalau email terdaftar, link reset akan dikirim ke inbox.");
    });

    $("#resetForm").addEventListener("submit", async (event) => {
      event.preventDefault();
      const password = $("#newPassword").value;
      if (Array.from(password.normalize("NFKC")).length < 15) return setMessage("Password minimal 15 karakter.", "error");
      if (password !== $("#confirmPassword").value) return setMessage("Konfirmasi password belum sama.", "error");
      const result = await submitForm(event.currentTarget, "/api/auth/reset-password", {
        token: resetToken,
        password
      }, "Password berhasil diganti. Silakan login.");
      if (result?.ok) {
        resetToken = "";
        history.replaceState({}, "", "/account.html");
        showMode("loginForm");
      }
    });

    function escapeHTML(value) {
      return String(value ?? "").replace(/[&<>"']/g, ch => ({
        "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
      })[ch]);
    }

    function formatDate(value, fallback = "Tanggal tidak tersedia") {
      const date = value ? new Date(value) : null;
      return date && !Number.isNaN(date.getTime())
        ? date.toLocaleString("id-ID", { dateStyle:"medium", timeStyle:"short" })
        : fallback;
    }

    function renderLearningDashboard(progress, updatedAt) {
      const practice = Array.isArray(progress?.practiceHistory) ? progress.practiceHistory : [];
      const tryouts = Array.isArray(progress?.tryoutHistory) ? progress.tryoutHistory : [];
      const sortedPractice = [...practice].sort((a,b) => Date.parse(b.createdAt || 0) - Date.parse(a.createdAt || 0));
      const sortedTryouts = [...tryouts].sort((a,b) => Date.parse(b.createdAt || 0) - Date.parse(a.createdAt || 0));
      const totals = sortedTryouts.map(h => Number(h.TWK || 0) + Number(h.TIU || 0) + Number(h.TKP || 0));
      const average = totals.length ? Math.round(totals.reduce((sum,n)=>sum+n,0) / totals.length) : null;
      const best = totals.length ? Math.max(...totals) : null;
      $("#dashStats").innerHTML = [
        ["Total latihan", sortedPractice.length, "sesi tercatat"],
        ["Total tryout", sortedTryouts.length, "simulasi selesai"],
        ["Rata-rata tryout", average === null ? "—" : average, average === null ? "belum ada hasil" : "dari 550 poin"],
        ["Skor terbaik", best === null ? "—" : best, "maksimal 550 poin"]
      ].map(([label,value,caption]) => `<article class="dash-stat"><small>${label}</small><strong>${value}</strong><small>${caption}</small></article>`).join("");

      const trend = sortedTryouts.slice(0,7).reverse();
      $("#dashTrend").innerHTML = trend.length ? trend.map(h => {
        const score = Number(h.TWK || 0) + Number(h.TIU || 0) + Number(h.TKP || 0);
        const width = Math.min(100, Math.max(0, score / 550 * 100));
        const label = String(h.d || formatDate(h.createdAt));
        const shortDate = label.replace(/,?\s+\d{1,2}[:.]\d{2}.*$/, "");
        return `<div class="dash-trend-item" title="${escapeHTML(label)} · ${score}/550"><small>${escapeHTML(shortDate)}</small><span class="dash-track"><span class="dash-trend-bar" style="width:${width}%"></span></span><strong>${score}</strong></div>`;
      }).join("") : '<div class="dash-empty" style="width:100%;align-self:center">Grafik akan muncul setelah tryout pertama selesai.</div>';

      const activities = [
        ...sortedPractice.map(item => ({kind:"practice",item,date:item.createdAt || ""})),
        ...sortedTryouts.map(item => ({kind:"tryout",item,date:item.createdAt || ""}))
      ].sort((a,b) => Date.parse(b.date || 0) - Date.parse(a.date || 0)).slice(0,20);

      $("#dashActivities").innerHTML = activities.length ? activities.map(({kind,item}) => {
        if (kind === "practice") {
          const score = Number(item.score || 0), max = Number(item.max || 0);
          const title = [item.subtest, item.title].filter(Boolean).join(" · ") || "Latihan topik";
          const result = item.tkp
            ? `${Number(item.bestScores || 0)} pilihan bernilai 5`
            : `${Number(item.correct || 0)} benar dari ${Number(item.total || 0)} soal`;
          return `<article class="dash-item"><div><b>Latihan · ${escapeHTML(title)}</b><small>${escapeHTML(item.d || formatDate(item.createdAt))} · ${result}</small><small>${Number(item.pct || 0)}% capaian</small></div><div class="dash-score">${score}<small>/ ${max} poin</small></div></article>`;
        }
        const total = Number(item.TWK || 0) + Number(item.TIU || 0) + Number(item.TKP || 0);
        const status = item.ok ? "Lolos seluruh ambang batas" : "Belum memenuhi seluruh ambang batas";
        return `<article class="dash-item"><div><b>Tryout SKD</b><small>${escapeHTML(item.d || formatDate(item.createdAt))} · ${status}</small><small>TWK ${Number(item.TWK || 0)}/150 · TIU ${Number(item.TIU || 0)}/175 · TKP ${Number(item.TKP || 0)}/225</small></div><div class="dash-score">${total}<small>/ 550 poin</small></div></article>`;
      }).join("") : '<div class="dash-empty">Belum ada aktivitas belajar yang tersimpan di akun. Setelah kamu menyelesaikan latihan atau tryout saat login, hasilnya akan muncul di sini.</div>';

      $("#dashUpdated").textContent = updatedAt
        ? "Diperbarui " + formatDate(updatedAt)
        : "Belum ada sinkronisasi";
      $("#dashStatus").textContent = "Menampilkan " + activities.length + " aktivitas terbaru dari data progres akun. Maksimal riwayat mengikuti kebijakan penyimpanan layanan.";
      $("#learningDashboard").classList.remove("hidden");
    }

    async function loadLearningDashboard() {
      const status = $("#dashStatus");
      if (status) status.textContent = "Mengambil riwayat dari akun…";
      try {
        const response = await fetch("/api/progress", { credentials:"same-origin", cache:"no-store" });
        const result = await response.json().catch(() => ({}));
        if (response.status === 401) throw new Error("Sesi login berakhir. Silakan masuk kembali.");
        if (!response.ok || !result.ok) throw new Error(result.error || "Riwayat akun belum dapat dimuat.");
        renderLearningDashboard(result.progress || {}, result.updatedAt || null);
      } catch (error) {
        $("#learningDashboard").classList.remove("hidden");
        $("#dashStats").innerHTML = "";
        $("#dashTrend").innerHTML = '<div class="dash-empty" style="width:100%">Grafik belum tersedia.</div>';
        $("#dashActivities").innerHTML = '<div class="dash-empty">Riwayat belum dapat dimuat. Periksa koneksi lalu muat ulang halaman.</div>';
        $("#dashStatus").textContent = error.message;
      }
    }

    async function loadSession({ redirectAfterLogin = false } = {}) {
      try {
        const response = await fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" });
        if (!response.ok) return;
        const result = await response.json();
        if (!result.ok || !result.user) return;
        $("#authForms").classList.add("hidden");
        $("#signedIn").classList.remove("hidden");
        const redeemLink = $("#redeemLink");
        if (redeemLink) redeemLink.style.display = result.redeemEnabled === true ? "" : "none";
        $("#userEmail").textContent = result.user.email;
        $("#userName").textContent = result.user.displayName || "Akun Belajar SKD 2026";
        await loadLearningDashboard();
        await loadNewsletterPreferences();
        const sectionId = location.hash === "#dashHistory" ? "dashHistory" :
          location.hash === "#learningDashboard" ? "learningDashboard" : "";
        if (sectionId) requestAnimationFrame(() => document.getElementById(sectionId)?.scrollIntoView({ behavior:"smooth", block:"start" }));
        if (redirectAfterLogin) {
          const destination = safeNext || "/#beranda";
          try { localStorage.removeItem(pendingNextKey); } catch {}
          try {
            sessionStorage.setItem("skd26.welcomeLogin", JSON.stringify({
              user: result.user.id, expires: Date.now() + 10 * 60 * 1000
            }));
          } catch {}
          location.replace(destination);
        }
      } catch {}
    }

    $("#logoutButton").addEventListener("click", async () => {
      try {
        const response = await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
        if (!response.ok) throw new Error("Server belum berhasil mencabut sesi.");
        $("#signedIn").classList.add("hidden");
        $("#learningDashboard").classList.add("hidden");
        $("#authForms").classList.remove("hidden");
        showMode("loginForm");
        setMessage("Kamu sudah keluar dari akun.", "success");
      } catch {
        setMessage("Belum bisa keluar. Coba lagi.", "error");
      }
    });

    let newsletterSubscribed = false;

    function renderNewsletter(available, state) {
      const panel = $("#newsletterPanel");
      if (!panel) return;
      if (!available) {
        panel.classList.add("hidden");
        return;
      }
      newsletterSubscribed = Boolean(state.subscribed);
      panel.classList.remove("hidden");
      const toggle = $("#newsletterToggle");
      toggle.textContent = newsletterSubscribed ? "Berhenti berlangganan newsletter" : "Aktifkan newsletter";
      toggle.disabled = false;
      $("#newsletterStatus").textContent = newsletterSubscribed
        ? "Kamu menerima newsletter di " + (state.email_masked || "email akunmu") + "."
        : "Kamu belum berlangganan newsletter. Akses belajar tetap gratis dan lengkap tanpa newsletter.";
    }

    async function loadNewsletterPreferences() {
      const panel = $("#newsletterPanel");
      if (!panel) return;
      try {
        const response = await fetch("/api/newsletter/status", { credentials: "same-origin", cache: "no-store" });
        if (!response.ok) { panel.classList.add("hidden"); return; }
        const data = await response.json();
        renderNewsletter(data.available === true, data);
      } catch {
        panel.classList.add("hidden");
      }
    }

    $("#newsletterToggle")?.addEventListener("click", async (event) => {
      const button = event.currentTarget;
      button.disabled = true;
      try {
        const response = await fetch("/api/newsletter/consent", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subscribed: !newsletterSubscribed })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.ok) {
          $("#newsletterStatus").textContent = data.error || "Pengaturan belum dapat disimpan. Coba lagi.";
          button.disabled = false;
          return;
        }
        renderNewsletter(true, data);
      } catch {
        $("#newsletterStatus").textContent = "Koneksi terputus. Coba lagi.";
        button.disabled = false;
      }
    });

    async function start() {
      const queryParams = new URLSearchParams(location.search);
      const hashParams = new URLSearchParams(location.hash.startsWith("#") ? location.hash.slice(1) : "");
      // New links use fragments so tokens are not sent in HTTP requests or referrers.
      // Query parsing remains for email links sent before this rollout.
      verifyToken = hashParams.get("verify") || queryParams.get("verify") || "";
      resetToken = hashParams.get("reset") || queryParams.get("reset") || "";
      if (verifyToken) {
        history.replaceState({}, "", "/account.html");
        showMode("loginForm");
        setMessage("Sedang memverifikasi email...", "");
        try {
          const result = await api("/api/auth/verify-email", { token: verifyToken });
          setMessage(result.message || "Email berhasil diverifikasi. Silakan login.", "success");
        } catch (error) {
          setMessage(error.message, "error");
        }
        verifyToken = "";
      } else if (resetToken) {
        // Remove the one-time reset secret from the address bar and browser
        // history before the user interacts with the password form.
        history.replaceState({}, "", "/account.html");
        showMode("resetForm");
        setMessage("Link reset aktif. Buat password baru.", "success");
      } else {
        showMode("loginForm");
        await loadSession();
      }
    }

    start();

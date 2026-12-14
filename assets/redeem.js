const $ = (selector) => document.querySelector(selector);

function showMessage(element, message, type = "") {
  element.textContent = message;
  element.className = "message show" + (type ? " " + type : "");
}

function formatDate(value) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return value || "—";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Jakarta"
  }).format(date) + " WIB";
}

async function readJson(response) {
  return response.json().catch(() => ({}));
}

async function loadEntitlements() {
  const response = await fetch("/api/entitlements", {
    credentials: "same-origin",
    cache: "no-store"
  });
  const data = await readJson(response);
  if (!response.ok || !data.ok) throw new Error(data.error || "Status akses belum dapat dimuat.");
  const active = Array.isArray(data.entitlements) ? data.entitlements : [];
  $("#currentAccess").textContent = active.length
    ? "Akses aktif hingga " + formatDate(data.premiumUntil) + "."
    : "Belum ada akses Premium aktif pada akun ini.";
}

async function init() {
  const signedOut = $("#signedOut");
  const signedIn = $("#signedIn");
  try {
    const response = await fetch("/api/auth/me", {
      credentials: "same-origin",
      cache: "no-store"
    });
    const data = await readJson(response);
    if (!response.ok || !data.user) {
      signedOut.classList.remove("hidden");
      signedIn.classList.add("hidden");
      return;
    }
    if (!data.user.emailVerified) {
      signedOut.classList.remove("hidden");
      signedIn.classList.add("hidden");
      showMessage($("#authMessage"), "Email akunmu belum diverifikasi. Verifikasi email sebelum menukarkan kode.", "error");
      return;
    }
    signedOut.classList.add("hidden");
    signedIn.classList.remove("hidden");
    $("#accountLabel").textContent = "Login sebagai " + data.user.email + ".";
    await loadEntitlements();
  } catch {
    signedOut.classList.remove("hidden");
    signedIn.classList.add("hidden");
    showMessage($("#authMessage"), "Layanan akun belum dapat dihubungi. Coba muat ulang halaman.", "error");
  }
}

$("#redeemCode").addEventListener("input", (event) => {
  event.currentTarget.value = event.currentTarget.value.toUpperCase().replace(/\s+/g, "");
});

$("#redeemForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = $("#redeemButton");
  const message = $("#message");
  const result = $("#result");
  const code = $("#redeemCode").value.trim().toUpperCase();
  if (!code) return;
  button.disabled = true;
  button.textContent = "Memeriksa kode…";
  result.classList.add("hidden");
  try {
    const response = await fetch("/api/redeem", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code })
    });
    const data = await readJson(response);
    if (!response.ok || !data.ok) throw new Error(data.error || "Kode belum berhasil diaktifkan.");
    showMessage(message, data.message || "Kode berhasil diaktifkan.", "success");
    const entitlement = data.entitlement || {};
    result.innerHTML = "";
    const title = document.createElement("strong");
    title.textContent = entitlement.productName || "Akses Premium";
    const starts = document.createElement("div");
    starts.textContent = "Mulai: " + formatDate(entitlement.startsAt);
    const ends = document.createElement("div");
    ends.textContent = "Berakhir: " + formatDate(entitlement.endsAt);
    result.append(title, starts, ends);
    result.classList.remove("hidden");
    $("#redeemCode").value = "";
    await loadEntitlements();
  } catch (error) {
    showMessage(message, error instanceof Error ? error.message : "Terjadi kesalahan. Coba lagi.", "error");
  } finally {
    button.disabled = false;
    button.textContent = "Aktifkan kode";
  }
});

$("#logoutButton").addEventListener("click", async () => {
  const button = $("#logoutButton");
  button.disabled = true;
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: "{}"
    });
  } finally {
    location.reload();
  }
});

init();

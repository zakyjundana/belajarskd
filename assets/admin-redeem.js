const $ = (selector) => document.querySelector(selector);

function message(element, text, kind = "") {
  element.textContent = text;
  element.className = "message show" + (kind ? " " + kind : "");
}

function dateText(value) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return value || "—";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta"
  }).format(date) + " WIB";
}

async function json(response) {
  return response.json().catch(() => ({}));
}

function addCell(row, value) {
  const cell = document.createElement("td");
  cell.textContent = value == null || value === "" ? "—" : String(value);
  row.append(cell);
  return cell;
}

function renderHistory(items) {
  const body = $("#historyBody");
  body.replaceChildren();
  if (!items.length) {
    const row = document.createElement("tr");
    const cell = addCell(row, "Belum ada kode yang diterbitkan.");
    cell.colSpan = 6;
    body.append(row);
    return;
  }
  for (const item of items) {
    const row = document.createElement("tr");
    addCell(row, item.external_order_ref);
    addCell(row, item.product_name);
    addCell(row, dateText(item.purchased_at));
    addCell(row, dateText(item.access_expires_at));
    addCell(row, item.token_hint ? "•••• " + item.token_hint : "—");
    const statusCell = addCell(row, "");
    const status = document.createElement("span");
    status.className = "status " + String(item.status || "").toLowerCase();
    status.textContent = item.status || "UNKNOWN";
    statusCell.append(status);
    body.append(row);
  }
}

async function refreshHistory() {
  const button = $("#refreshList");
  button.disabled = true;
  try {
    const response = await fetch("/api/admin/redeem/list?limit=50", {
      credentials: "same-origin",
      cache: "no-store"
    });
    const data = await json(response);
    if (!response.ok || !data.ok) throw new Error(data.error || "Riwayat belum dapat dimuat.");
    renderHistory(Array.isArray(data.items) ? data.items : []);
    message($("#listMessage"), "Riwayat berhasil diperbarui.", "success");
  } catch (error) {
    message($("#listMessage"), error instanceof Error ? error.message : "Gagal memuat riwayat.", "error");
  } finally {
    button.disabled = false;
  }
}

async function init() {
  const access = $("#accessMessage");
  try {
    const response = await fetch("/api/auth/me", {
      credentials: "same-origin",
      cache: "no-store"
    });
    const data = await json(response);
    if (!response.ok || !data.user) {
      message(access, "Login diperlukan. Masuk menggunakan akun admin yang telah diverifikasi.", "error");
      const link = document.createElement("a");
      link.href = "/account.html";
      link.textContent = " Buka halaman login";
      access.append(link);
      return;
    }
    if (!data.user.emailVerified) {
      message(access, "Email akun belum diverifikasi. Verifikasi email sebelum mengakses panel admin.", "error");
      return;
    }
    const listResponse = await fetch("/api/admin/redeem/list?limit=1", {
      credentials: "same-origin",
      cache: "no-store"
    });
    const listData = await json(listResponse);
    if (!listResponse.ok || !listData.ok) {
      message(access, listData.error || "Akun ini tidak memiliki izin admin redeem.", "error");
      return;
    }
    $("#adminPanel").classList.remove("hidden");
    access.classList.remove("show");
    const nowWib = new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 16);
    $("#purchasedAt").value = nowWib;
    await refreshHistory();
  } catch {
    message(access, "Layanan akun tidak dapat dihubungi. Muat ulang halaman.", "error");
  }
}

$("#generateForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = $("#generateButton");
  const status = $("#generateMessage");
  const orderReference = $("#orderReference").value.trim();
  const purchasedAtInput = $("#purchasedAt").value;
  if (!purchasedAtInput) {
    message(status, "Tanggal pembelian wajib diisi.", "error");
    return;
  }
  const purchasedAt = purchasedAtInput + ":00+07:00";
  button.disabled = true;
  button.textContent = "Menerbitkan…";
  $("#generatedToken").classList.add("hidden");
  try {
    const response = await fetch("/api/admin/redeem/generate", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sku: $("#sku").value,
        orderReference,
        purchasedAt
      })
    });
    const data = await json(response);
    if (!response.ok || !data.ok) throw new Error(data.error || "Kode belum berhasil diterbitkan.");
    $("#tokenValue").textContent = data.code;
    $("#tokenDetails").textContent =
      data.product.name + " · Pembelian " + dateText(data.purchasedAt) +
      " · Berakhir " + dateText(data.accessExpiresAt);
    $("#generatedToken").classList.remove("hidden");
    message(status, "Kode diterbitkan. Salin dan kirim kepada pembeli secara manual.", "success");
    $("#orderReference").value = "";
    await refreshHistory();
  } catch (error) {
    message(status, error instanceof Error ? error.message : "Terjadi kesalahan saat menerbitkan kode.", "error");
  } finally {
    button.disabled = false;
    button.textContent = "Terbitkan kode";
  }
});

$("#copyToken").addEventListener("click", async () => {
  const value = $("#tokenValue").textContent;
  try {
    await navigator.clipboard.writeText(value);
    message($("#generateMessage"), "Kode berhasil disalin. Kirim melalui kanal resmi marketplace.", "success");
  } catch {
    message($("#generateMessage"), "Clipboard tidak tersedia. Pilih dan salin kode secara manual.", "error");
    const range = document.createRange();
    range.selectNodeContents($("#tokenValue"));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }
});

$("#dismissToken").addEventListener("click", () => {
  $("#generatedToken").classList.add("hidden");
  $("#tokenValue").textContent = "";
  $("#tokenDetails").textContent = "";
});

$("#revokeCode").addEventListener("input", (event) => {
  event.currentTarget.value = event.currentTarget.value.toUpperCase().replace(/\s+/g, "");
});

$("#revokeForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const code = $("#revokeCode").value.trim().toUpperCase();
  if (!code || !window.confirm("Batalkan kode ini secara permanen? Kode yang sudah diredeem tidak dapat dibatalkan.")) return;
  const button = $("#revokeButton");
  button.disabled = true;
  button.textContent = "Membatalkan…";
  try {
    const response = await fetch("/api/admin/redeem/revoke", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code })
    });
    const data = await json(response);
    if (!response.ok || !data.ok) throw new Error(data.error || "Kode belum berhasil dibatalkan.");
    message($("#revokeMessage"), data.message || "Kode berhasil dibatalkan.", "success");
    $("#revokeCode").value = "";
    await refreshHistory();
  } catch (error) {
    message($("#revokeMessage"), error instanceof Error ? error.message : "Terjadi kesalahan.", "error");
  } finally {
    button.disabled = false;
    button.textContent = "Batalkan kode";
  }
});

$("#refreshList").addEventListener("click", refreshHistory);
init();

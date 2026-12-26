const $ = (selector) => document.querySelector(selector);

const state = {
  config: null,
  segments: [],
  templates: [],
  campaigns: [],
  editing: null
};

const CONTENT_FIELDS = {
  welcome: ["headline", "primary_label"],
  reactivation: ["headline", "primary_label"],
  weekly: ["headline", "checklist", "primary_label"],
  feature: ["headline", "intro", "primary_label"],
  referral: ["headline", "primary_label"],
  campaign_one: []
};

const FIELD_LABELS = {
  headline: "Headline (opsional)",
  primary_label: "Label tombol utama (opsional)",
  intro: "Paragraf pembuka (opsional)",
  checklist: "Daftar rencana (satu baris per item)"
};

const STATUS_LABELS = {
  draft: "Draft",
  scheduled: "Terjadwal",
  sending: "Mengirim / menunggu retry",
  paused: "Dijeda",
  sent: "Terkirim semua",
  partial: "Gagal sebagian",
  failed: "Gagal total",
  empty: "Tanpa penerima",
  skipped: "Semua dilewati",
  cancelled: "Dibatalkan"
};

function message(text, kind = "") {
  const element = $("#message");
  element.textContent = text;
  element.className = "message show" + (kind ? " " + kind : "");
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: "same-origin",
    headers: options.body ? { "Content-Type": "application/json" } : undefined,
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.ok === false) {
    const error = new Error(data.error || (data.errors && data.errors.join(" ")) || "Permintaan gagal.");
    error.status = response.status;
    throw error;
  }
  return data;
}

function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === "className") node.className = value;
    else if (key === "text") node.textContent = value;
    else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value);
  }
  for (const child of [].concat(children)) if (child) node.append(child);
  return node;
}

function renderBanner() {
  const banner = $("#configBanner");
  const config = state.config;
  if (!config) return;
  const parts = [];
  parts.push(config.enabled ? "Newsletter aktif" : "NEWSLETTER_ENABLED=false (endpoint newsletter mati)");
  parts.push(config.sendEnabled && !config.dryRun ? "Pengiriman nyata AKTIF" : "Pengiriman terkunci / dry-run");
  parts.push(config.schedulerEnabled ? "Scheduler aktif" : "Scheduler nonaktif");
  if (config.quotaValid === false) {
    parts.push("Konfigurasi kuota TIDAK VALID: pengiriman diblokir");
  } else {
    parts.push("Kuota harian " + config.dailyQuota + " · newsletter " + config.newsletterAllowance + "/hari (cadangan transaksi " + config.transactionalReserve + ")");
  }
  banner.textContent = parts.join(" · ");
  banner.className = "banner" + (config.sendEnabled && !config.dryRun ? " locked" : "");
}

function renderStats(audience) {
  $("#statUsers").textContent = audience.registeredUsers;
  $("#statSubscribers").textContent = audience.activeSubscribers;
  $("#statUnsubscribed").textContent = audience.unsubscribed;
  $("#statSuppressed").textContent = audience.suppressed;
}

function renderSegments() {
  const root = $("#segments");
  root.replaceChildren();
  for (const segment of state.segments) {
    root.append(el("div", { className: "seg-item" }, [
      el("b", { text: segment.label }),
      el("small", { text: segment.description }),
      el("strong", { text: String(segment.count) })
    ]));
  }
    const select = $("#campaignSegment");
  const current = select.value;
  select.replaceChildren(...state.segments.map((segment) => el("option", { value: segment.key, text: segment.label + " (" + segment.count + ")" })));
  if (current) select.value = current;
}

function renderTemplates() {
  const select = $("#campaignTemplate");
  select.replaceChildren(...state.templates.map((template) => el("option", { value: template.id, text: template.label })));
}

function renderCampaignRows() {
  const body = $("#campaignBody");
  body.replaceChildren();
  if (!state.campaigns.length) {
    const row = el("tr", {}, [el("td", { text: "Belum ada campaign.", colspan: "7" })]);
    body.append(row);
    return;
  }
  for (const campaign of state.campaigns) {
    const stats = campaign.stats || {};
    const actions = el("div", { className: "actions", style: "margin-top:0" });
    actions.append(el("button", { type: "button", text: "Edit", onclick: () => editCampaign(campaign.id) }));
    actions.append(el("button", { type: "button", text: "Duplikat", onclick: () => duplicateCampaign(campaign.id) }));
    if (["draft", "scheduled", "paused", "sending"].includes(campaign.status)) {
      actions.append(el("button", { type: "button", className: "primary", text: campaign.status === "paused" ? "Lanjutkan" : "Kirim / dry-run", onclick: () => startSend(campaign) }));
    }
    if (campaign.status === "sending") {
      actions.append(el("button", { type: "button", text: "Jeda", onclick: () => campaignAction(campaign.id, "pause") }));
    }
    if (campaign.status === "scheduled") {
      actions.append(el("button", { type: "button", text: "Batalkan jadwal", onclick: () => campaignAction(campaign.id, "unschedule") }));
    }
    if (["draft", "scheduled", "paused", "sending"].includes(campaign.status)) {
      actions.append(el("button", { type: "button", className: "danger", text: "Batalkan", onclick: () => campaignAction(campaign.id, "cancel") }));
    }
    if (["draft", "cancelled"].includes(campaign.status)) {
      actions.append(el("button", { type: "button", className: "danger", text: "Hapus", onclick: () => deleteCampaign(campaign.id) }));
    }

    const row = el("tr", {}, [
      el("td", {}, [el("b", { text: campaign.name }), el("div", { text: campaign.subject }) ]),
      el("td", {}, [el("span", { className: "status " + campaign.status, text: STATUS_LABELS[campaign.status] || campaign.status })]),
      el("td", { text: (state.segments.find((segment) => segment.key === campaign.segment) || {}).label || campaign.segment }),
      el("td", { text: "diterima " + (stats.delivered || 0) + " · diserahkan ke provider " + (stats.accepted || 0) + " · antre " + (stats.pending || 0) + " · gagal " + ((stats.deliveries || {}).failed || 0) + " · bounce " + (stats.bounced || 0) + " · komplain " + (stats.complaints || 0) + " · dry-run " + (stats.dryRunDeliveries || 0) }),
      el("td", { text: (stats.clickThroughRate || 0) + "% · " + (stats.uniqueClicks || 0) + " klik · " + (stats.referralClicks || 0) + " referral" }),
      el("td", { text: (stats.unsubscribeRate || 0) + "%" }),
      el("td", {}, [actions])
    ]);
    body.append(row);
  }
}

async function refresh() {
  const [overview, list] = await Promise.all([
    api("/api/admin/newsletter/overview"),
    api("/api/admin/newsletter/campaigns")
  ]);
  state.config = overview.config;
  state.segments = overview.segments;
  state.templates = overview.templates;
  state.campaigns = list.campaigns;
  renderBanner();
  renderStats(overview.audience);
  renderSegments();
  renderTemplates();
  renderCampaignRows();
}

function renderContentFields(templateId, content = {}) {
  const root = $("#contentFields");
  root.replaceChildren();
  const keys = CONTENT_FIELDS[templateId] || [];
  for (const key of keys) {
    const id = "content-" + key;
    root.append(el("label", { for: id, text: FIELD_LABELS[key] || key }));
    const isList = key === "checklist";
    const isLong = key === "intro" || key === "checklist";
    const node = isLong ? el("textarea", { id, rows: "3" }) : el("input", { id, type: "text", maxlength: "2000" });
    node.value = Array.isArray(content[key]) ? content[key].join("\n") : (content[key] || "");
    node.dataset.key = key;
    root.append(node);
  }
}

function collectContent() {
  const content = {};
  for (const node of document.querySelectorAll("#contentFields [data-key]")) {
    const key = node.dataset.key;
    const value = node.value.trim();
    if (!value) continue;
    content[key] = key === "checklist" ? value.split("\n").map((line) => line.trim()).filter(Boolean) : value;
  }
  return content;
}

function fillForm(campaign) {
  state.editing = campaign || null;
  $("#campaignId").value = campaign?.id || "";
  $("#composerTitle").textContent = campaign ? "Edit campaign" : "Campaign baru";
  $("#campaignName").value = campaign?.name || "";
  $("#campaignTemplate").value = campaign?.template || state.templates[0]?.id || "welcome";
  $("#campaignSegment").value = campaign?.segment || "all_subscribed";
  $("#campaignSubject").value = campaign?.subject || "";
  $("#campaignPreheader").value = campaign?.preheader || "";
  renderContentFields($("#campaignTemplate").value, campaign?.content || {});
}

async function editCampaign(id) {
  try {
    const { campaign } = await api("/api/admin/newsletter/campaigns/" + encodeURIComponent(id));
    fillForm(campaign);
    $("#composer").scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    message(error.message, "error");
  }
}

async function saveDraft() {
  const payload = {
    name: $("#campaignName").value.trim(),
    template: $("#campaignTemplate").value,
    segment: $("#campaignSegment").value,
    subject: $("#campaignSubject").value.trim(),
    preheader: $("#campaignPreheader").value.trim(),
    content: collectContent()
  };
  const id = $("#campaignId").value;
  try {
    if (id) {
      await api("/api/admin/newsletter/campaigns/" + encodeURIComponent(id), { method: "PATCH", body: JSON.stringify(payload) });
      message("Draft tersimpan.", "success");
    } else {
      const result = await api("/api/admin/newsletter/campaigns", { method: "POST", body: JSON.stringify(payload) });
      $("#campaignId").value = result.campaign.id;
      message("Campaign baru dibuat.", "success");
    }
    await refresh();
  } catch (error) {
    message(error.message, "error");
  }
}

async function duplicateCampaign(id) {
  try {
    await api("/api/admin/newsletter/campaigns/" + encodeURIComponent(id), { method: "PATCH", body: JSON.stringify({ action: "duplicate" }) });
    message("Campaign diduplikat sebagai draft.", "success");
    await refresh();
  } catch (error) {
    message(error.message, "error");
  }
}

async function deleteCampaign(id) {
  if (!confirm("Hapus draft campaign ini?")) return;
  try {
    await api("/api/admin/newsletter/campaigns/" + encodeURIComponent(id), { method: "DELETE" });
    message("Campaign dihapus.", "success");
    await refresh();
  } catch (error) {
    message(error.message, "error");
  }
}

async function campaignAction(id, action) {
  try {
    await api("/api/admin/newsletter/campaigns/" + encodeURIComponent(id), { method: "PATCH", body: JSON.stringify({ action }) });
    message("Status campaign diperbarui: " + action + ".", "success");
    await refresh();
  } catch (error) {
    message(error.message, "error");
  }
}

async function scheduleCampaign() {
  const id = $("#campaignId").value;
  if (!id) return message("Simpan draft terlebih dahulu.", "error");
  const input = prompt("Jadwalkan pada (format YYYY-MM-DD HH:MM WIB):", "", "");
  if (!input) return;
  const parsed = new Date(input.replace(" ", "T") + ":00+07:00");
  if (!Number.isFinite(parsed.getTime())) return message("Format tanggal tidak dikenali.", "error");
  try {
    await api("/api/admin/newsletter/campaigns/" + encodeURIComponent(id), { method: "PATCH", body: JSON.stringify({ action: "schedule", scheduled_at: parsed.toISOString() }) });
    message("Campaign dijadwalkan.", "success");
    await refresh();
  } catch (error) {
    message(error.message, "error");
  }
}

async function startSend(campaign) {
  if (campaign.status === "paused") return campaignAction(campaign.id, "resume");
  const mode = state.config?.sendEnabled && !state.config?.dryRun ? "PENGIRIMAN NYATA" : "DRY-RUN (tidak ada email yang dikirim)";
  if (!confirm("Jalankan " + mode + " untuk \"" + campaign.name + "\"?")) return;
  try {
    let totalSent = 0;
    let totalSimulated = 0;
    for (let round = 0; round < 25; round += 1) {
      const result = await api("/api/admin/newsletter/send", {
        method: "POST",
        body: JSON.stringify({ campaign_id: campaign.id, limit: 25 })
      });
      totalSent += result.sent || 0;
      totalSimulated += result.simulated || 0;
      if (result.dryRun || result.remaining === 0 || result.quotaReached || result.pending === 0) {
        message(result.dryRun
          ? "Dry-run selesai: " + totalSimulated + " penerima disimulasikan, tidak ada email terkirim."
          : "Batch selesai: " + totalSent + " terkirim.", "success");
        break;
      }
      if (result.status === "paused") break;
    }
    await refresh();
  } catch (error) {
    message(error.message, "error");
  }
}

function currentFormPayload() {
  return {
    template: $("#campaignTemplate").value,
    subject: $("#campaignSubject").value.trim(),
    preheader: $("#campaignPreheader").value.trim(),
    content: collectContent(),
    recipient_name: "Aulia"
  };
}

async function preview() {
  try {
    const { preview: rendered } = await api("/api/admin/newsletter/preview", {
      method: "POST",
      body: JSON.stringify(currentFormPayload())
    });
    $("#previewIframe").srcdoc = rendered.html;
    $("#previewMeta").textContent = "Subject: " + rendered.subject + " · Preheader: " + rendered.preheader;
  } catch (error) {
    message(error.message, "error");
  }
}

function setPreviewMode(mobile) {
  $("#previewFrame").classList.toggle("mobile", mobile);
  $("#previewDesktop").classList.toggle("active", !mobile);
  $("#previewMobile").classList.toggle("active", mobile);
}

$("#campaignForm").addEventListener("submit", (event) => { event.preventDefault(); saveDraft(); });
$("#newCampaign").addEventListener("click", () => fillForm(null));
$("#previewButton").addEventListener("click", preview);
$("#scheduleButton").addEventListener("click", scheduleCampaign);
$("#previewDesktop").addEventListener("click", () => setPreviewMode(false));
$("#previewMobile").addEventListener("click", () => setPreviewMode(true));
$("#campaignTemplate").addEventListener("change", () => renderContentFields($("#campaignTemplate").value, {}));

(async () => {
  try {
    await refresh();
    fillForm(null);
  } catch (error) {
    message(error.status === 403 ? "Halaman ini hanya untuk admin yang terotorisasi." : error.message, "error");
  }
})();

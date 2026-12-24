const $ = (selector) => document.querySelector(selector);

function showMessage(text, kind = "") {
  const element = $("#message");
  element.textContent = text;
  element.className = "message show" + (kind ? " " + kind : "");
}

function token() {
  return new URLSearchParams(location.search).get("token") || "";
}

function render(state) {
  const badge = $("#state");
  badge.textContent = state.subscribed ? "Berlangganan aktif" : "Berhenti berlangganan";
  badge.className = "state " + (state.subscribed ? "on" : "off");
  $("#maskedEmail").textContent = state.email_masked || "—";
  $("#subscribeButton").classList.toggle("hidden", state.subscribed || state.suppressed);
  $("#unsubscribeButton").classList.toggle("hidden", !state.subscribed);
}

async function load() {
  if (!token()) {
    $("#loading").classList.add("hidden");
    $("#invalid").classList.remove("hidden");
    return;
  }
  try {
    const response = await fetch("/api/newsletter/preferences?token=" + encodeURIComponent(token()), {
      credentials: "omit"
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error("invalid");
    $("#loading").classList.add("hidden");
    $("#valid").classList.remove("hidden");
    render(data);
  } catch {
    $("#loading").classList.add("hidden");
    $("#invalid").classList.remove("hidden");
  }
}

async function update(subscribed, button) {
  button.disabled = true;
  try {
    const response = await fetch("/api/newsletter/preferences?token=" + encodeURIComponent(token()), {
      method: "POST",
      credentials: "omit",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subscribed })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) {
      showMessage(data.error || "Pengaturan belum dapat disimpan. Coba lagi.", "error");
      return;
    }
    render({ subscribed: data.subscribed, email_masked: $("#maskedEmail").textContent, suppressed: false });
    showMessage(data.subscribed ? "Newsletter diaktifkan lagi. Terima kasih!" : "Kamu sudah berhenti berlangganan.", "success");
  } catch {
    showMessage("Koneksi terputus. Coba lagi.", "error");
  } finally {
    button.disabled = false;
  }
}

$("#subscribeButton").addEventListener("click", (event) => update(true, event.currentTarget));
$("#unsubscribeButton").addEventListener("click", (event) => update(false, event.currentTarget));
load();

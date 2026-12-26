export const BRAND = {
  ink: "#172536",
  muted: "#5b6b80",
  navy: "#24466b",
  navyDark: "#1b3654",
  accent: "#c8102e",
  page: "#f4f6fa",
  card: "#ffffff",
  line: "#e4e9f0",
  soft: "#eef3f8"
};

export const SHARE_MESSAGE = "Aku lagi latihan SKD CPNS di BelajarSKD. Ada latihan TWK, TIU, TKP, tryout, ranking, dan referensi nilai seleksi sebelumnya. Yuk belajar bareng!\n\nhttps://belajarskd.pages.dev";

export function escapeHtml(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function base64Url(value) {
  let binary = "";
  for (const byte of new TextEncoder().encode(value)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

export function utm(site, path, campaign, content) {
  const url = new URL(path, site + "/");
  url.searchParams.set("utm_source", "newsletter");
  url.searchParams.set("utm_medium", "email");
  url.searchParams.set("utm_campaign", campaign);
  url.searchParams.set("utm_content", content);
  return url.toString();
}

export function whatsappShareUrl(campaign) {
  const link = "https://belajarskd.pages.dev/?" + new URLSearchParams({
    utm_source: "newsletter",
    utm_medium: "email",
    utm_campaign: campaign,
    utm_content: "whatsapp_share"
  }).toString();
  return "https://wa.me/?text=" + encodeURIComponent(SHARE_MESSAGE.replace("https://belajarskd.pages.dev", link));
}

function tracked(track, url) {
  if (!track || !track.deliveryId || !track.clickToken) return url;
  return track.site + "/api/newsletter/click?d=" + encodeURIComponent(track.deliveryId) +
    "&t=" + encodeURIComponent(track.clickToken) +
    "&u=" + encodeURIComponent(base64Url(url));
}

function button(href, label, variant = "primary", track = null) {
  const background = variant === "primary" ? BRAND.navy : "#ffffff";
  const color = variant === "primary" ? "#ffffff" : BRAND.navy;
  const border = variant === "primary" ? BRAND.navy : "#c7d5e5";
  const className = variant === "primary" ? "btn" : "btn btn-secondary";
  return '<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 12px">' +
    '<tr><td bgcolor="' + background + '" style="border-radius:10px;border:1px solid ' + border + '">' +
    '<a class="' + className + '" href="' + escapeHtml(tracked(track, href)) + '" target="_blank" rel="noopener" ' +
    'style="display:inline-block;padding:13px 22px;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:700;line-height:20px;color:' + color + ';text-decoration:none;border-radius:10px">' +
    escapeHtml(label) + "</a></td></tr></table>";
}

function paragraph(text) {
  return '<p style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:26px;color:' + BRAND.ink + '">' + text + "</p>";
}

function bullets(items) {
  if (!items || !items.length) return "";
  return '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 18px">' +
    items.map((item) => '<tr><td valign="top" width="22" style="padding:4px 0;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:24px;color:' + BRAND.accent + '">•</td>' +
      '<td valign="top" style="padding:4px 0;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:24px;color:' + BRAND.ink + '">' + item + "</td></tr>").join("") +
    "</table>";
}

function callout(inner) {
  return '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 18px">' +
    '<tr><td class="mail-soft" style="background:' + BRAND.soft + ';border-radius:12px;padding:16px 18px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:24px;color:' + BRAND.ink + '">' +
    inner + "</td></tr></table>";
}

function heading(text) {
  return '<h2 style="margin:22px 0 12px;font-family:Arial,Helvetica,sans-serif;font-size:20px;line-height:28px;color:' + BRAND.ink + '">' + escapeHtml(text) + "</h2>";
}

function divider() {
  return '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:22px 0"><tr><td style="border-top:1px solid ' + BRAND.line + ';font-size:1px;line-height:1px">&nbsp;</td></tr></table>';
}

export function emailLayout({ site, title, preheader, bodyHtml, unsubscribeUrl, darkMode = true }) {
  const preheaderPad = "&#847;&zwnj;&nbsp;".repeat(30);
  const logo = site + "/assets/daon.png";
  return '<!doctype html><html lang="id"><head>' +
    '<meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="x-apple-disable-message-reformatting">' +
    '<meta name="color-scheme" content="light dark">' +
    '<meta name="supported-color-schemes" content="light dark">' +
    "<title>" + escapeHtml(title) + "</title>" +
    (darkMode ? '<style>@media (prefers-color-scheme: dark){.mail-bg{background:#0f1a26!important}.mail-card{background:#16222f!important;border-color:#26384a!important}.mail-ink,.mail-ink p,.mail-ink h1,.mail-ink h2,.mail-ink td,.mail-ink a.mail-link{color:#e8eef5!important}.mail-muted,.mail-muted a{color:#a7b6c7!important}.mail-soft{background:#1d2c3b!important}.btn{color:#ffffff!important}.btn-secondary{background:#1d2c3b!important;border-color:#2b3d50!important;color:#ffffff!important}.mail-line{border-color:#2b3d50!important}}' +
      '@media (max-width:620px){.mail-container{width:100%!important}.mail-pad{padding:22px 18px!important}.btn{display:block!important;text-align:center!important}}' +
      '@media (max-width:420px){.mail-brand{font-size:15px!important}.mail-tag{display:none!important}}</style>' : "") +
    "</head>" +
    '<body class="mail-bg" style="margin:0;padding:0;background:' + BRAND.page + '">' +
    '<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden">' + escapeHtml(preheader) + " " + preheaderPad + "</div>" +
    '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" class="mail-bg" style="background:' + BRAND.page + ';padding:24px 12px">' +
    '<tr><td align="center">' +
    '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" class="mail-container" style="width:600px;max-width:100%">' +
    // Header
    '<tr><td bgcolor="' + BRAND.navyDark + '" style="background:' + BRAND.navyDark + ';border-radius:16px 16px 0 0;padding:18px 24px">' +
    '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>' +
    '<td width="52" valign="middle"><img src="' + escapeHtml(logo) + '" width="44" height="30" alt="Maskot Daon Belajar SKD" style="display:block;border:0;outline:none"></td>' +
    '<td class="mail-brand" valign="middle" style="font-family:Arial,Helvetica,sans-serif;font-size:17px;font-weight:700;color:#ffffff;letter-spacing:-0.2px">Belajar SKD 2026</td>' +
    '<td class="mail-tag" align="right" valign="middle" style="font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#cfe0f2">Latihan CPNS mandiri</td>' +
    "</tr></table></td></tr>" +
    // Body
    '<tr><td class="mail-card mail-ink" bgcolor="' + BRAND.card + '" style="background:' + BRAND.card + ';border:1px solid ' + BRAND.line + ';border-top:0;border-radius:0 0 16px 16px;padding:26px 24px" class="mail-pad mail-card mail-ink">' +
    '<div class="mail-ink" style="color:' + BRAND.ink + '">' + bodyHtml + "</div>" +
    "</td></tr>" +
    // Footer
    '<tr><td class="mail-muted" style="padding:18px 8px 6px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:20px;color:' + BRAND.muted + '">' +
    '<p style="margin:0 0 8px">Kamu menerima email ini karena memilih berlangganan kabar belajar dari Belajar SKD 2026. Email ini bukan email transaksional akun.</p>' +
    '<p style="margin:0 0 8px"><a class="mail-link" href="' + escapeHtml(unsubscribeUrl) + '" style="color:' + BRAND.muted + ';text-decoration:underline">Berhenti berlangganan</a> · ' +
    '<a class="mail-link" href="' + escapeHtml(site + "/account.html") + '" style="color:' + BRAND.muted + ';text-decoration:underline">Kelola pengaturan email</a> · ' +
    '<a class="mail-link" href="' + escapeHtml(site) + '" style="color:' + BRAND.muted + ';text-decoration:underline">Buka Belajar SKD</a></p>' +
    '<p style="margin:0">Belajar SKD 2026 · Latihan mandiri TWK, TIU, dan TKP. Soal latihan disusun mandiri, bukan naskah resmi BKN/PANRB.</p>' +
    "</td></tr></table></td></tr></table></body></html>";
}

function textFooter(unsubscribeUrl) {
  return "\n\n--\nKamu menerima email ini karena berlangganan kabar belajar Belajar SKD 2026.\nBerhenti berlangganan: " + unsubscribeUrl;
}

function greeting(name) {
  return "Halo " + escapeHtml(name || "teman") + ",";
}

function firstName(displayName) {
  if (typeof displayName !== "string") return "";
  const trimmed = displayName.trim();
  if (!trimmed) return "";
  return trimmed.split(/\s+/)[0].slice(0, 40);
}

const TEMPLATES = {
  welcome(ctx, content = {}) {
    const site = ctx.site;
    const headline = content.headline || "Senang kamu ikut belajar bareng!";
    const body = [
      '<h1 style="margin:0 0 14px;font-family:Arial,Helvetica,sans-serif;font-size:26px;line-height:34px;color:' + BRAND.ink + '">' + escapeHtml(headline) + "</h1>",
      paragraph(greeting(ctx.name)),
      paragraph("Terima kasih sudah memilih berlangganan kabar belajar dari <strong>Belajar SKD 2026</strong>. Kamu akan menerima pengingat latihan, materi baru, dan info fitur yang bisa membantumu lebih siap menghadapi SKD CPNS."),
      callout("Belum tahu mulai dari mana? Coba sesi <strong>15 menit</strong>: 5 menit TWK, 5 menit TIU, 5 menit TKP."),
      bullets([
        "<strong>TWK</strong> — pemahaman nilai kebangsaan dan integritas.",
        "<strong>TIU</strong> — penalaran verbal, numerik, dan figural.",
        "<strong>TKP</strong> — cara mengambil keputusan dalam situasi kerja."
      ]),
      button(tracked(ctx.track, utm(site, "/", "welcome", "cta_primary")), content.primary_label || "Mulai Latihan 15 Menit", "primary", ctx.track),
      paragraph("Kamu bisa mengubah atau menghentikan langganan kapan saja lewat tautan di bagian bawah email ini."),
      "<p style=\"margin:0;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:24px;color:" + BRAND.ink + "\">Salam hangat,<br><strong>Tim Belajar SKD 2026</strong></p>"
    ].join("");
    const text = "Halo " + (ctx.name || "teman") + ",\n\n" + headline + "\n\nTerima kasih sudah berlangganan kabar belajar Belajar SKD 2026. Mulai dari sesi 15 menit: 5 menit TWK, 5 menit TIU, 5 menit TKP.\n\nMulai latihan: " + utm(site, "/", "welcome", "cta_primary") + textFooter(ctx.unsubscribeUrl);
    return { subject: content.subject || "Selamat datang di Belajar SKD 2026 🎉", preheader: content.preheader || "Terima kasih sudah berlangganan. Mulai dari latihan 15 menit hari ini.", html: body, text };
  },

  reactivation(ctx, content = {}) {
    const site = ctx.site;
    const body = [
      '<p style="margin:0 0 6px;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:' + BRAND.accent + '">Kabar belajar</p>',
      '<h1 style="margin:0 0 14px;font-family:Arial,Helvetica,sans-serif;font-size:26px;line-height:34px;color:' + BRAND.ink + '">' + escapeHtml(content.headline || "Sudah lama tidak mampir, yuk lanjut lagi") + "</h1>",
      paragraph(greeting(ctx.name)),
      paragraph("Rasanya menyenangkan kalau latihan sudah jadi kebiasaan. Tapi kalau sempat berhenti beberapa waktu, tidak apa-apa — yang penting kita mulai lagi dari satu langkah kecil."),
      callout("Cukup <strong>15 menit hari ini</strong>. Satu set soal TWK, TIU, atau TKP sudah cukup untuk menyalakan kembali ritme belajarmu."),
      button(tracked(ctx.track, utm(site, "/", "reactivation", "cta_primary")), content.primary_label || "Lanjutkan Latihan", "primary", ctx.track),
      paragraph("Tidak ada target yang harus dikejar sekaligus. Satu sesi, lalu lihat bagaimana rasanya."),
      "<p style=\"margin:0;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:24px;color:" + BRAND.ink + "\">Tim Belajar SKD 2026</p>"
    ].join("");
    const text = "Halo " + (ctx.name || "teman") + ",\n\n" + (content.headline || "Sudah lama tidak mampir, yuk lanjut lagi") + "\n\nCukup 15 menit hari ini untuk menyalakan kembali ritme belajar.\n\n" + utm(site, "/", "reactivation", "cta_primary") + textFooter(ctx.unsubscribeUrl);
    return { subject: content.subject || "Waktunya mulai lagi, mulai dari 15 menit", preheader: content.preheader || "Satu sesi singkat sudah cukup untuk kembali ke ritme belajar.", html: body, text };
  },

  weekly(ctx, content = {}) {
    const site = ctx.site;
    const checklist = content.checklist || [
      "5 menit TWK — satu set soal singkat",
      "5 menit TIU — fokus ke tipe yang paling sering lengah",
      "5 menit TKP — baca pembahasan, bukan hanya kunci"
    ];
    const body = [
      '<p style="margin:0 0 6px;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:' + BRAND.accent + '">Rencana mingguan</p>',
      '<h1 style="margin:0 0 14px;font-family:Arial,Helvetica,sans-serif;font-size:26px;line-height:34px;color:' + BRAND.ink + '">' + escapeHtml(content.headline || "Rencana latihan minggu ini") + "</h1>",
      paragraph(greeting(ctx.name)),
      paragraph("Ini rencana ringan minggu ini. Kerjakan sesuai waktu yang kamu punya, jangan memaksakan diri."),
      bullets(checklist.map((item) => escapeHtml(item))),
      callout("Tips: simpan <strong>progres latihan</strong> ke akunmu agar bisa dilanjutkan dari perangkat lain."),
      button(tracked(ctx.track, utm(site, "/", "weekly", "cta_primary")), content.primary_label || "Buka Latihan Minggu Ini", "primary", ctx.track),
      paragraph("Kalau minggu ini terasa padat, cukup pilih satu poin dari daftar di atas."),
      "<p style=\"margin:0;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:24px;color:" + BRAND.ink + "\">Tim Belajar SKD 2026</p>"
    ].join("");
    const text = "Halo " + (ctx.name || "teman") + ",\n\n" + (content.headline || "Rencana latihan minggu ini") + "\n\n" + checklist.map((item) => "- " + item).join("\n") + "\n\n" + utm(site, "/", "weekly", "cta_primary") + textFooter(ctx.unsubscribeUrl);
    return { subject: content.subject || "Rencana latihan SKD minggu ini 📚", preheader: content.preheader || "Tiga sesi singkat yang bisa kamu pakai minggu ini.", html: body, text };
  },

  feature(ctx, content = {}) {
    const site = ctx.site;
    const features = content.features || [
      { title: "Tryout dengan simulasi CAT", detail: "Rasakan ritme 110 soal dalam 100 menit." },
      { title: "Ranking peserta", detail: "Lihat posisimu dibanding peserta lain secara anonim." },
      { title: "Target nilai pribadi", detail: "Susun target latihan bersama maskot Daon." }
    ];
    const body = [
      '<p style="margin:0 0 6px;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:' + BRAND.accent + '">Fitur baru</p>',
      '<h1 style="margin:0 0 14px;font-family:Arial,Helvetica,sans-serif;font-size:26px;line-height:34px;color:' + BRAND.ink + '">' + escapeHtml(content.headline || "Ada yang baru di Belajar SKD") + "</h1>",
      paragraph(greeting(ctx.name)),
      paragraph(content.intro || "Kami menambah beberapa fitur yang semoga membuat persiapan SKD-mu lebih terarah. Semuanya bisa langsung kamu coba hari ini."),
      ...features.map((feature) => heading(feature.title) + paragraph(escapeHtml(feature.detail))),
      button(tracked(ctx.track, utm(site, "/", "feature", "cta_primary")), content.primary_label || "Lihat Fitur Barunya", "primary", ctx.track),
      paragraph("Fitur ini bersifat pendamping belajar. Hasil latihan bukan prediksi kelulusan."),
      "<p style=\"margin:0;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:24px;color:" + BRAND.ink + "\">Tim Belajar SKD 2026</p>"
    ].join("");
    const text = "Halo " + (ctx.name || "teman") + ",\n\n" + (content.headline || "Ada yang baru di Belajar SKD") + "\n\n" + features.map((f) => f.title + " — " + f.detail).join("\n") + "\n\n" + utm(site, "/", "feature", "cta_primary") + textFooter(ctx.unsubscribeUrl);
    return { subject: content.subject || "Fitur baru yang siap kamu coba", preheader: content.preheader || "Tryout simulasi CAT, ranking, dan target nilai pribadi.", html: body, text };
  },

  referral(ctx, content = {}) {
    const site = ctx.site;
    const body = [
      '<h1 style="margin:0 0 14px;font-family:Arial,Helvetica,sans-serif;font-size:26px;line-height:34px;color:' + BRAND.ink + '">' + escapeHtml(content.headline || "Belajar lebih semangat kalau bareng teman") + "</h1>",
      paragraph(greeting(ctx.name)),
      paragraph("Persiapan CPNS terasa lebih ringan ketika ada teman yang ikut berjuang. Kalau kamu punya teman sesama pendaftar CPNS, ajak dia latihan di Belajar SKD juga."),
      callout("Latihan TWK, TIU, TKP, tryout simulasi CAT, ranking, dan referensi nilai seleksi sebelumnya — semuanya bisa diakses gratis."),
      button(tracked(ctx.track, whatsappShareUrl(content.campaign || "referral")), content.primary_label || "Ajak Teman via WhatsApp", "primary", ctx.track),
      divider(),
      '<p style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:26px;color:' + BRAND.ink + ';word-break:break-all;overflow-wrap:anywhere">Atau kirim tautan ini:<br>' + escapeHtml(utm(site, "/", content.campaign || "referral", "referral_link")) + "</p>",
      "<p style=\"margin:0;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:24px;color:" + BRAND.ink + "\">Terima kasih sudah ikut membangun kebiasaan belajar,<br><strong>Tim Belajar SKD 2026</strong></p>"
    ].join("");
    const text = "Halo " + (ctx.name || "teman") + ",\n\n" + (content.headline || "Belajar lebih semangat kalau bareng teman") + "\n\nAjak temanmu: " + whatsappShareUrl(content.campaign || "referral") + "\n\nAtau bagikan tautan: " + utm(site, "/", content.campaign || "referral", "referral_link") + textFooter(ctx.unsubscribeUrl);
    return { subject: content.subject || "Ajakin temanmu belajar SKD bareng yuk", preheader: content.preheader || "Bagikan Belajar SKD ke teman sesama pendaftar CPNS.", html: body, text };
  },

  campaign_one(ctx, content = {}) {
    const site = ctx.site;
    const campaign = "campaign_one";
    const primary = utm(site, "/", campaign, "cta_primary");
    const secondary = utm(site, "/#tryout", campaign, "cta_secondary");
    const body = [
      '<p style="margin:0 0 6px;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:' + BRAND.accent + '">Kabarlah dari Daon</p>',
      '<h1 style="margin:0 0 14px;font-family:Arial,Helvetica,sans-serif;font-size:27px;line-height:35px;color:' + BRAND.ink + '">Sudah Sejauh Mana Persiapan CPNS Kamu? 🎯</h1>',
      paragraph(greeting(ctx.name)),
      paragraph("Sejak terakhir kali kamu membuka Belajar SKD, sudah sejauh mana persiapanmu? Kalau kamu belum sempat belajar beberapa waktu ini, tidak masalah — kita bisa mulai lagi dari sesi singkat sekarang."),
      callout("<strong>15 menit hari ini</strong> sudah cukup. Pilih satu bagian, kerjakan soal secukupnya, lalu baca pembahasannya."),
      heading("Dalam 15 menit kamu bisa"),
      bullets([
        "<strong>Latihan TWK, TIU, dan TKP</strong> — soal dibagi per topik agar mudah diatur.",
        "<strong>Simulasi CAT dan tryout</strong> — rasakan ritme 110 soal dalam 100 menit.",
        "<strong>Ranking peserta</strong> — lihat posisimu dibanding peserta lain secara anonim.",
        "<strong>Target nilai pribadi</strong> — bantu Daon menyusun sasaran latihanmu.",
        "<strong>Referensi nilai historis SKD</strong> — bandingkan dengan hasil seleksi sebelumnya lewat data yang tersedia di situs."
      ]),
      button(tracked(ctx.track, primary), "Lanjutkan Latihan", "primary", ctx.track),
      button(tracked(ctx.track, secondary), "Coba Tryout Sekarang", "secondary", ctx.track),
      button(tracked(ctx.track, whatsappShareUrl(campaign)), "Ajak Teman via WhatsApp", "secondary", ctx.track),
      divider(),
      heading("Belajar bersama lebih ringan"),
      paragraph("Kalau kamu punya teman sesama pendaftar CPNS, ajak dia bergabung. Saling mengingatkan jadwal belajar dan berbagi tips bisa membuat rutinitas lebih konsisten."),
      "<p style=\"margin:0;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:24px;color:" + BRAND.ink + "\">Semangat terus,<br><strong>Daon &amp; Tim Belajar SKD 2026</strong></p>"
    ].join("");
    const text = [
      "Halo " + (ctx.name || "teman") + ",",
      "",
      "Sudah sejauh mana persiapan CPNS kamu? Sesi 15 menit hari ini sudah cukup untuk mulai lagi.",
      "",
      "Dalam 15 menit kamu bisa: latihan TWK/TIU/TKP, simulasi CAT dan tryout, ranking peserta, target nilai pribadi, dan referensi nilai historis SKD.",
      "",
      "Lanjutkan latihan: " + primary,
      "Coba tryout sekarang: " + secondary,
      "Ajak teman via WhatsApp: " + whatsappShareUrl(campaign)
    ].join("\n") + textFooter(ctx.unsubscribeUrl);
    return {
      subject: content.subject || "Sudah Sejauh Mana Persiapan CPNS Kamu? 🎯",
      preheader: content.preheader || "Yuk, lanjutkan latihan dan ukur kemampuanmu bersama BelajarSKD.",
      html: body,
      text
    };
  }
};

export const TEMPLATE_CONTENT_KEYS = {
  welcome: ["subject", "preheader", "headline", "primary_label"],
  reactivation: ["subject", "preheader", "headline", "primary_label"],
  weekly: ["subject", "preheader", "headline", "checklist", "primary_label"],
  feature: ["subject", "preheader", "headline", "intro", "features", "primary_label"],
  referral: ["subject", "preheader", "headline", "primary_label"],
  campaign_one: ["subject", "preheader"]
};

export function renderTemplate(templateId, ctx, content = {}) {
  const builder = TEMPLATES[templateId];
  if (!builder) throw new Error("Unknown newsletter template: " + templateId);
  const site = ctx.site;
  const unsubscribeUrl = ctx.unsubscribeUrl || (site + "/newsletter.html");
  const rendered = builder({ ...ctx, site, unsubscribeUrl }, content);
  const html = emailLayout({
    site,
    title: rendered.subject,
    preheader: rendered.preheader,
    bodyHtml: rendered.html,
    unsubscribeUrl
  });
  return { subject: rendered.subject, preheader: rendered.preheader, html, text: rendered.text, unsubscribeUrl };
}

function parseContent(campaign) {
  try {
    return campaign?.content_json ? JSON.parse(campaign.content_json) : {};
  } catch {
    return {};
  }
}

export function renderCampaignEmail(env, campaign, recipient = {}) {
  const site = String(env?.PUBLIC_APP_URL || "https://belajarskd.pages.dev").replace(/\/+$/, "");
  const content = parseContent(campaign);
  const templateId = campaign.template || "welcome";
  const override = {
    ...content,
    subject: campaign.subject || content.subject,
    preheader: campaign.preheader || content.preheader
  };
  const unsubscribeUrl = recipient.unsubscribeUrl || (site + "/newsletter.html?token=preview");
  const track = recipient.deliveryId && recipient.clickToken
    ? { site, deliveryId: recipient.deliveryId, clickToken: recipient.clickToken }
    : null;
  const rendered = renderTemplate(templateId, {
    name: firstName(recipient.name),
    site,
    unsubscribeUrl,
    track
  }, override);
  return {
    ...rendered,
    unsubscribeUrl,
    oneClickUrl: recipient.oneClickUrl || (site + "/api/newsletter/unsubscribe?token=preview")
  };
}

export function previewContext(env) {
  const site = String(env?.PUBLIC_APP_URL || "https://belajarskd.pages.dev").replace(/\/+$/, "");
  return { name: "Aulia", site };
}

export function campaignSubjects(templateId) {
  const ctx = { name: "Aulia", site: "https://belajarskd.pages.dev", unsubscribeUrl: "https://belajarskd.pages.dev/newsletter.html?token=preview" };
  const rendered = renderTemplate(templateId, ctx, {});
  return { subject: rendered.subject, preheader: rendered.preheader };
}

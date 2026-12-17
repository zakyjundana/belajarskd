# Audit Substantif TWK — Set 04
Tanggal: 15 Desember 2026
Branch: `qa/twk-substantive-set06-20261215`
Sumber bank: `data/BelajarSKD_QuestionBank_v3_draft.json` pada branch `qa/tiu-audit-pass-01`

## Cakupan dan batasan
- 30/30 butir TWK Set 04 diperiksa pada akurasi konsep, kunci, ketunggalan jawaban, penjelasan, dan risiko salah tafsir.
- Ini merupakan screening editorial berbantuan AI, bukan sign-off SME independen, pendapat hukum, atau validasi resmi BKN/PANRB.
- Tidak ada kunci, stem, opsi, atau runtime yang diubah.
- Semua item tetap `perlu_tinjauan_SME`; difficulty tetap `Belum dikalibrasi`.

## Ringkasan
- 30 butir diperiksa.
- 1 temuan prioritas sedang pada pembingkaian ekspresi politik dan separatisme.
- 29 butir lain tidak menunjukkan masalah substantif yang jelas pada screening awal.

## Temuan

### Prioritas sedang

#### SKD26-SET04-TWK-027 — ajakan memisahkan diri dari NKRI
- Kunci D mengarahkan pelaporan melalui kanal resmi tanpa menyebarkan ulang konten.
- Stem hanya menyebut akun yang “menyebarkan ajakan memisahkan diri dari NKRI”. Pernyataan politik atau advokasi damai, sekalipun kontroversial, tidak otomatis merupakan ancaman kekerasan atau tindak pidana.
- Risiko: peserta dapat menyimpulkan bahwa ekspresi politik damai atau pendapat tentang perubahan status wilayah harus dilaporkan sebagai ancaman keamanan.
- Rekomendasi: ubah skenario menjadi ajakan konkret untuk melakukan kekerasan bersenjata, menyerang warga/aparat, atau melakukan tindakan kekerasan lain yang melanggar hukum. Pembahasan harus membedakan advokasi damai dari ancaman kekerasan; tindakan pelaporan didasarkan pada bukti dan kanal berwenang, bukan identitas atau pandangan semata.
- Status: revisi stem/pembahasan; kunci D tetap setelah skenario dibuat spesifik.

## Pemeriksaan butir lain
Butir SKD26-SET04-TWK-001–026 dan 028–030 tidak menunjukkan masalah substantif yang jelas pada screening awal.
- Butir konstitusi 001–006 dan sejarah 013–015 tampak sejalan dengan kunci.
- Butir bahasa 007–012 perlu final proof KBBI/EYD V.
- Butir nasionalisme 016–018 menekankan respons berbasis data, pelestarian budaya, dan penggunaan produk dalam negeri secara rasional.
- Butir integritas 019–024 tampak selaras dengan nilai ASN, konflik kepentingan, akuntabilitas, dan pelaporan.
- Butir bela negara 025–026 dan 028–030 tidak menunjukkan isu kunci yang jelas pada screening ini.

## Tindak lanjut
1. Ubah SKD26-SET04-TWK-027 agar ancaman yang diuji adalah tindakan kekerasan konkret, bukan ekspresi politik damai.
2. Tegaskan dalam pembahasan bahwa kritik, advokasi, dan perbedaan pendapat yang damai tidak otomatis menjadi ancaman.
3. Jalankan converter, audit bank, audit runtime alignment, dan seluruh test setelah revisi.
4. Minta SME memeriksa ulang butir hak konstitusional, kebebasan berpendapat, dan keamanan sebelum status review diperbarui.

**Kesimpulan:** Set 04 telah melewati screening substantif awal 30/30. Temuan belum diterapkan pada bank; tidak ada kunci yang diubah. Semua item tetap menunggu review SME dan kalibrasi.

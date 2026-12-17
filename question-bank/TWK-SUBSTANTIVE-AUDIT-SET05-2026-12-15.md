# Audit Substantif TWK — Set 05
Tanggal: 15 Desember 2026
Branch: `qa/twk-substantive-set06-20261215`
Sumber bank yang diperiksa: `data/BelajarSKD_QuestionBank_v3_draft.json` pada branch `qa/tiu-audit-pass-01`

## Cakupan dan batasan
- 30/30 butir TWK Set 05 diperiksa untuk akurasi konsep, kunci, penjelasan, status peraturan, dan risiko salah tafsir.
- Ini merupakan screening editorial berbantuan AI, bukan sign-off SME independen atau validasi resmi BKN/PANRB.
- Tidak ada kunci, stem, opsi, atau runtime yang diubah.
- Semua item tetap `perlu_tinjauan_SME`; difficulty tetap `Belum dikalibrasi`.

## Ringkasan
- 30 butir diperiksa.
- 1 temuan prioritas sedang terkait status Perpres 87/2016.
- 1 temuan prioritas sedang terkait pembingkaian penghormatan lambang negara.
- 1 temuan sinkronisasi penjelasan Pasal 30 ayat (4) UUD 1945.
- 27 butir lain tidak menunjukkan masalah substantif yang jelas pada screening awal.

## Temuan

### Prioritas sedang

#### SKD26-SET05-TWK-020 — status Satgas Saber Pungli
- Kunci E sesuai dengan nama Satgas Sapu Bersih Pungutan Liar yang dibentuk melalui Perpres Nomor 87 Tahun 2016.
- Perpres 87/2016 telah dicabut oleh Perpres Nomor 49 Tahun 2025 pada 6 Mei 2025. Stem menggunakan bentuk lampau “tim yang dibentuk”, sehingga fakta historisnya tetap benar, tetapi pembahasan tanpa catatan pencabutan dapat membuat peserta mengira dasar pembentukannya masih berlaku.
- Rekomendasi: pertahankan sebagai pertanyaan historis dan tambahkan catatan bahwa Perpres 87/2016 telah dicabut oleh Perpres 49/2025. Jangan menyebut Satgas masih aktif berdasarkan Perpres 87/2016.
- Status: perbarui pembahasan/status regulasi; kunci E tetap.

#### SKD26-SET05-TWK-018 — meme yang memodifikasi lambang Garuda
- Kunci D mengarahkan agar konten tidak disebarkan dan mengingatkan pentingnya menghormati lambang negara.
- Stem hanya menyebut meme yang menggabungkan Garuda dengan gambar hewan “untuk lelucon”. Tidak setiap parodi atau penggunaan artistik otomatis memenuhi unsur tindakan yang dilarang; UU 24/2009 mensyaratkan maksud menodai atau menghina kehormatan lambang negara untuk larangan yang relevan.
- Rekomendasi: perjelas bahwa konten dibuat dengan maksud menghina/menodai kehormatan lambang negara, atau ubah pembahasan agar membedakan kritik/parodi dari tindakan yang memenuhi unsur larangan hukum. Hindari menyatakan semua penggunaan humor terhadap lambang otomatis tindak pidana.
- Status: perjelas konteks dan unsur niat; kunci D sementara.

### Sinkronisasi versi

#### SKD26-SET05-TWK-025 — tugas Polri menurut Pasal 30 ayat (4)
- Kunci B tepat.
- Pembahasan pada branch yang diperiksa hanya menyebut Polri sebagai alat negara yang menjaga keamanan dan ketertiban masyarakat.
- Catatan PR #37 menyatakan pembahasan butir ini telah dilengkapi dengan keseluruhan rumusan tugas Pasal 30 ayat (4): menjaga keamanan dan ketertiban masyarakat, melindungi, mengayomi, melayani masyarakat, serta menegakkan hukum.
- Rekomendasi: sinkronkan pembahasan dari revisi terbaru PR #37; jangan mempertahankan versi ringkas yang tidak memuat keseluruhan rumusan konstitusional.
- Status: rekonsiliasi versi; tidak mengusulkan perubahan kunci.

## Pemeriksaan butir lain
Butir SKD26-SET05-TWK-001–017, 019, 021–024, dan 026–030 tidak menunjukkan masalah substantif yang jelas pada screening awal.
- Butir konstitusi 001–006 dan sejarah 013–015 tampak sejalan dengan kunci.
- Butir bahasa 007–012 perlu final proof KBBI/EYD V.
- Butir integritas 019 dan 021–024 tampak konsisten dengan prinsip antikorupsi dan akuntabilitas.
- Butir bela negara 026–030 tampak sejalan dengan konsep yang diuji; untuk 026, pastikan rujukan UU 23/2019 dibaca bersama kerangka pertahanan negara dalam UU 3/2002.

## Tindak lanjut
1. Tambahkan catatan pencabutan Perpres 87/2016 oleh Perpres 49/2025 pada SKD26-SET05-TWK-020.
2. Perjelas unsur maksud menghina/menodai pada SKD26-SET05-TWK-018.
3. Sinkronkan pembahasan lengkap SKD26-SET05-TWK-025 dari revisi terbaru PR #37.
4. Jalankan converter, audit bank, audit runtime alignment, dan seluruh test setelah rekonsiliasi.
5. Minta SME memeriksa ulang dasar hukum dan framing kebebasan berekspresi sebelum status review diperbarui.

**Kesimpulan:** Set 05 telah melewati screening substantif awal 30/30. Temuan belum diterapkan pada bank; tidak ada kunci yang diubah. Semua item tetap menunggu review SME dan kalibrasi.

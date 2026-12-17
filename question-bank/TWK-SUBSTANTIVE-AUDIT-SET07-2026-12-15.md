# Audit Substantif TWK — Set 07
Tanggal: 15 Desember 2026
Branch: `qa/twk-substantive-set06-20261215`
Sumber yang diperiksa: `data/BelajarSKD_QuestionBank_v3_draft.json` pada branch `qa/tiu-audit-pass-01`

## Cakupan dan batasan
- 30/30 butir TWK Set 07 diperiksa untuk akurasi konsep, ketunggalan jawaban, kecocokan kunci, kecukupan pembahasan, ketepatan istilah, dan potensi ambiguitas.
- Ini adalah screening editorial berbantuan AI, bukan sign-off SME independen, pendapat hukum, atau validasi resmi BKN/PANRB.
- Tidak ada kunci, opsi, stem, atau runtime yang diubah.
- Seluruh butir tetap `perlu_tinjauan_SME`; kesulitan tetap `Belum dikalibrasi`.

## Ringkasan hasil
- 30 butir diperiksa.
- 4 temuan yang memerlukan perbaikan presisi konsep/redaksi.
- Tidak ditemukan alasan kuat untuk mengubah kunci pada pass ini.
- 26 butir lainnya tidak menunjukkan masalah substantif yang jelas dalam screening awal; klaim hukum, sejarah, dan bahasa tetap perlu pemeriksaan sumber/SME.

## Temuan

### Prioritas sedang

#### SKD26-SET07-TWK-015 — kosmopolitanisme
- Kunci A paling sesuai.
- Stem menyebut pandangan warga dunia “dan mengurangi ikatan kebangsaan”. Ini menyederhanakan kosmopolitanisme seolah-olah harus menghapus atau melemahkan identitas nasional.
- Rekomendasi: ubah stem menjadi “Pandangan yang menekankan identitas dan tanggung jawab sebagai warga dunia serta melampaui batas-batas negara disebut ...”. Pembahasan sebaiknya menyatakan bahwa orientasi kosmopolitan tidak otomatis meniadakan identitas kebangsaan.
- Status: revisi redaksional; kunci A tetap.

#### SKD26-SET07-TWK-017 — penolakan rumah ibadah
- Jaminan kebebasan beribadah pada Pasal 29 ayat (2) UUD 1945 relevan.
- Kunci B (dialog yang difasilitasi) merupakan respons damai, tetapi stem sudah menyatakan rumah ibadah memenuhi syarat perizinan. Dialog jangan sampai terkesan memberi hak veto kepada mayoritas warga atas hak yang telah memenuhi ketentuan.
- Rekomendasi: kuatkan opsi B menjadi “Menolak tindakan penghalangan, mendukung pemenuhan hak beribadah, dan meminta pemerintah memfasilitasi penyelesaian secara damai sesuai hukum.” Pembahasan perlu menegaskan bahwa dialog adalah sarana menjaga ketertiban, bukan negosiasi untuk mencabut hak kelompok minoritas.
- Status: revisi opsi/pembahasan; kunci B tetap setelah penyempurnaan.

#### SKD26-SET07-TWK-020 — whistleblowing system
- Kunci A tepat.
- Pembahasan menyatakan WBS menyediakan kanal pelaporan “dengan perlindungan pelapor”, tetapi tidak membedakan perlindungan kerahasiaan identitas, anonimitas, dan perlindungan dari pembalasan; implementasinya bergantung kebijakan instansi.
- Rekomendasi: gunakan frasa “dirancang untuk menyediakan kanal pelaporan dan menjaga kerahasiaan identitas pelapor sesuai kebijakan yang berlaku”; jangan menjanjikan anonimitas atau perlindungan absolut tanpa dasar kebijakan yang disebutkan.
- Status: perjelas pembahasan; kunci A tetap.

#### SKD26-SET07-TWK-024 — diskon dari pemohon izin
- Kunci A (menolak) dapat menjadi jawaban tepat bila diskon merupakan pemberian khusus karena jabatan atau sebagai imbalan/ucapan terima kasih atas penerbitan izin.
- Stem belum menyatakan bahwa diskon itu khusus, tidak tersedia bagi masyarakat umum, atau terkait keputusan jabatan. Diskon reguler yang berlaku umum tidak otomatis merupakan gratifikasi.
- Rekomendasi: tambahkan konteks “pemohon menawarkan diskon khusus yang tidak berlaku bagi pelanggan umum sebagai ucapan terima kasih atas penerbitan izin”. Pembahasan perlu membedakan pemberian terkait jabatan dari potongan harga publik yang berlaku umum; bila pemberian tidak dapat ditolak, jelaskan kewajiban pelaporan sesuai aturan.
- Status: revisi stem dan pembahasan; kunci A tetap.

### Penyempurnaan ringan

#### SKD26-SET07-TWK-027 — dukungan fasilitas logistik saat bencana
- Kunci D paling seimbang.
- Rekomendasi: pertahankan frasa “sesuai mekanisme dan kapasitas perusahaan”, dan tambahkan bahwa dukungan harus memperhatikan keselamatan, pencatatan, koordinasi dengan otoritas penanggulangan bencana, serta keberlanjutan operasional. Ini mencegah kesan bahwa kontribusi bela negara berarti menyerahkan aset tanpa tata kelola.
- Status: penyempurnaan pembahasan; kunci D tetap.

## Pemeriksaan butir lain
Butir SKD26-SET07-TWK-001 s.d. 014, 016, 018, 019, 021 s.d. 026, dan 028 s.d. 030 tidak menunjukkan masalah substantif yang jelas pada screening awal. Catatan khusus:
- Butir konstitusi 001–006: kunci dan rujukan pasal tampak selaras; tetap cocokkan dengan naskah UUD 1945.
- Butir bahasa 007–012: lakukan final proof dengan KBBI dan EYD V, terutama singkatan dan unsur terikat.
- Butir sejarah 013–014 dan 018: pertahankan redaksi faktual yang tidak mengklaim lebih dari sumber sejarah yang dapat diverifikasi.
- Butir hukum integritas/bela negara 019, 025–026: cek nomenklatur dan status peraturan pada naskah resmi saat final sign-off.

## Tindak lanjut
1. Perbaiki stem kosmopolitanisme (015).
2. Tegaskan hak beribadah dan peran dialog pada 017.
3. Batasi klaim perlindungan pelapor pada WBS (020).
4. Tambahkan konteks diskon khusus terkait jabatan pada 024.
5. Perkuat tata kelola dukungan logistik pada 027.
6. Jalankan converter, audit bank, audit runtime alignment, dan seluruh test setelah perubahan.
7. Minta SME TWK menilai ulang butir yang menyangkut hukum, hak konstitusional, dan integritas.

**Kesimpulan:** Set 07 telah melewati screening substantif awal 30/30. Temuan di atas belum diterapkan pada bank; tidak ada kunci yang diubah. Seluruh item tetap menunggu review SME dan kalibrasi.

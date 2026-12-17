# Audit Substantif TWK — Set 10
Tanggal: 15 Desember 2026
Branch: `qa/twk-substantive-set06-20261215`
Sumber bank: `data/BelajarSKD_QuestionBank_v3_draft.json` pada branch `qa/tiu-audit-pass-01`

## Cakupan dan batasan
- 30/30 butir TWK Set 10 diperiksa untuk akurasi konsep, kunci, opsi, pembahasan, redaksi, dan kecukupan konteks.
- Ini adalah screening editorial berbantuan AI, bukan sign-off SME independen, pendapat hukum, atau validasi resmi BKN/PANRB.
- Tidak ada perubahan kunci, stem, opsi, atau runtime.
- Semua item tetap `perlu_tinjauan_SME`; difficulty tetap `Belum dikalibrasi`.

## Ringkasan
- 30 butir diperiksa.
- 2 temuan prioritas sedang terkait ketepatan cakupan materi dan kecukupan penjelasan.
- 28 butir lain tidak menunjukkan masalah substantif yang jelas pada screening awal.

## Temuan

### Prioritas sedang

#### SKD26-SET10-TWK-026 — komponen pendukung pertahanan
- Kunci B (komponen pendukung) sesuai dengan kategori sumber daya alam, sumber daya buatan, serta sarana dan prasarana nasional yang dapat mendukung kekuatan pertahanan.
- Pembahasan menyebut warga negara, sumber daya alam, sumber daya buatan, dan sarana/prasarana, tetapi tidak menjelaskan perbedaan komponen utama, cadangan, dan pendukung.
- Rekomendasi: tambahkan pembeda singkat bahwa komponen pendukung tidak identik dengan komponen utama atau komponen cadangan; sumber daya yang disebut dalam soal masuk kategori komponen pendukung sesuai kerangka pertahanan negara. Cocokkan terminologi dengan UU 3/2002 dan UU 23/2019 sebelum sign-off.
- Status: perlu memperkuat pembahasan; kunci B tetap.

#### SKD26-SET10-TWK-029 — hak dan kewajiban anggota komponen cadangan
- Kunci A adalah pilihan paling aman karena mendorong calon peserta memeriksa ketentuan resmi sebelum mengambil keputusan sukarela.
- Namun, pembahasan “keputusan sukarela sebaiknya didasarkan pada informasi resmi” belum menjawab kekhawatiran spesifik mengenai pekerjaan, status kepegawaian, waktu pelatihan, hak, dan kewajiban.
- Rekomendasi: tambahkan penjelasan yang merujuk langsung pada ketentuan UU 23/2019 dan peraturan pelaksana yang berlaku tentang status pekerjaan, hak, kewajiban, dan masa pelatihan. Hindari klaim bahwa pendaftaran otomatis menjadikan seseorang anggota TNI atau otomatis menyebabkan pemutusan kerja. Bila sumber resmi tidak dicantumkan, ubah pembahasan menjadi arahan untuk memeriksa informasi resmi Kemhan dan pemberi kerja.
- Status: lengkapi pembahasan dan legal check; kunci A tetap.

## Pemeriksaan butir lain
Butir SKD26-SET10-TWK-001 s.d. 025, 027, 028, dan 030 tidak menunjukkan masalah substantif yang jelas pada screening awal.
- SKD26-SET10-TWK-001–006: ketentuan konstitusi dan sejarah perumusan dasar negara tampak sejalan dengan kunci.
- SKD26-SET10-TWK-007–012: bentuk kata baku dan tanda baca tampak konsisten; lakukan final proof dengan KBBI dan EYD V.
- SKD26-SET10-TWK-013–018: fakta sejarah, nasionalisme, dan penghormatan terhadap keberagaman tampak wajar; hindari generalisasi pada final editorial.
- SKD26-SET10-TWK-019–024: tanggal peringatan, pemerasan dalam jabatan, kerahasiaan, dan konflik kepentingan tampak sesuai dengan konsep yang diuji.
- SKD26-SET10-TWK-025, 027, 028, dan 030: HUT TNI, kesiapsiagaan bela negara, ancaman terhadap pemilih, dan simulasi evakuasi tampak sejalan dengan kunci.

## Tindak lanjut
1. Perkuat pembahasan SKD26-SET10-TWK-026 dengan membedakan komponen utama, cadangan, dan pendukung.
2. Lengkapi pembahasan SKD26-SET10-TWK-029 berdasarkan peraturan resmi mengenai hak dan kewajiban komponen cadangan serta implikasi terhadap pekerjaan.
3. Setelah revisi, jalankan converter, audit bank, audit runtime alignment, dan seluruh test.
4. Minta SME memeriksa kembali butir hukum dan konstitusi sebelum status review diperbarui.

**Kesimpulan:** Set 10 telah melewati screening substantif awal 30/30. Tidak ada kunci yang diubah. Temuan belum diterapkan pada bank; seluruh item tetap menunggu review SME dan kalibrasi.

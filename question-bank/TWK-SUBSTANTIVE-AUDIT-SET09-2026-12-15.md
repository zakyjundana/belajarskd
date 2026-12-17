# Audit Substantif TWK — Set 09
Tanggal: 15 Desember 2026
Branch: `qa/twk-substantive-set06-20261215`
Sumber bank: `data/BelajarSKD_QuestionBank_v3_draft.json` pada branch `qa/tiu-audit-pass-01`

## Cakupan dan batasan
- 30/30 butir TWK Set 09 diperiksa pada akurasi konsep, ketunggalan jawaban, kunci, penjelasan, redaksi, dan kemutakhiran rujukan.
- Ini adalah screening editorial berbantuan AI, bukan sign-off SME independen, pendapat hukum, atau validasi resmi BKN/PANRB.
- Tidak ada perubahan pada kunci, opsi, stem, atau runtime.
- Semua item tetap `perlu_tinjauan_SME`; difficulty tetap `Belum dikalibrasi`.

## Ringkasan
- 30 butir diperiksa.
- 1 temuan prioritas sedang terkait ketepatan tenggat pelaporan gratifikasi.
- 29 butir lain tidak menunjukkan masalah substantif yang jelas dalam screening awal.

## Temuan

### Prioritas sedang

#### SKD26-SET09-TWK-024 — pelaporan parsel/gratifikasi yang tidak dapat ditolak
- Kunci E tepat: pemberian dari mitra kerja yang tidak dapat ditolak harus dilaporkan melalui UPG atau langsung ke KPK sesuai ketentuan.
- Pembahasan sekarang hanya menyatakan “dalam batas waktu yang ditentukan”, sehingga tidak mengajarkan perbedaan tenggat menurut jalur pelaporan.
- Rekomendasi: uraikan dengan presisi berdasarkan PerKPK 2/2019 Pasal 3: laporan melalui UPG disampaikan dalam 10 hari kerja sejak gratifikasi diterima; laporan langsung kepada KPK disampaikan dalam 30 hari kerja; UPG meneruskan laporan kepada KPK dalam 10 hari kerja. Jangan mencampur tenggat pelapor dengan tenggat UPG.
- Catatan perubahan: PerKPK 1/2026 tidak mengubah Pasal 3 tersebut. Tetap lakukan pemeriksaan akhir terhadap naskah resmi sebelum sign-off.
- Status: lengkapi pembahasan dan lakukan legal check; kunci E tetap.

## Pemeriksaan butir lain
Butir SKD26-SET09-TWK-001 s.d. 023 dan 025 s.d. 030 tidak menunjukkan masalah substantif yang jelas pada screening awal.
- SKD26-SET09-TWK-001–006: ketentuan konstitusi, sejarah amandemen, DPR, pembagian wilayah, dan sejarah Pancasila tampak selaras dengan kunci.
- SKD26-SET09-TWK-007–012: jawaban bahasa tampak konsisten; lakukan final proof dengan KBBI dan EYD V.
- SKD26-SET09-TWK-013–018: fakta sejarah dan sikap nasionalisme tampak masuk akal; hindari klaim berlebihan di pembahasan.
- SKD26-SET09-TWK-019–023: konsep Ombudsman, suap, akuntabilitas, kerahasiaan hasil seleksi, dan tanggung jawab tampak sesuai.
- SKD26-SET09-TWK-025–030: tanggal Hari Bela Negara, susunan TNI, keselamatan saat kerusuhan, respons insiden siber, bantuan saat banjir, dan pelestarian bahasa daerah tampak sejalan dengan konsep yang ditanyakan.

## Tindak lanjut
1. Lengkapi pembahasan SKD26-SET09-TWK-024 dengan tenggat yang dibedakan menurut jalur pelaporan.
2. Pastikan redaksi membedakan 10 hari kerja untuk pelapor melalui UPG, 30 hari kerja untuk pelaporan langsung ke KPK, dan 10 hari kerja bagi UPG untuk meneruskan laporan.
3. Setelah revisi, jalankan converter, audit bank, audit runtime alignment, dan seluruh test.
4. Minta SME/ahli hukum memverifikasi kembali peraturan gratifikasi dan seluruh butir hukum sebelum status review diperbarui.

**Kesimpulan:** Set 09 telah melewati screening substantif awal 30/30. Tidak ada kunci yang diubah. Temuan belum diterapkan pada bank dan seluruh item tetap menunggu review SME serta kalibrasi.

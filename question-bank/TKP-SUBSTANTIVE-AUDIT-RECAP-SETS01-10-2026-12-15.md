# Rekap Audit Substantif TKP — Set 01–10
Tanggal: 15 Desember 2026
Branch: `qa/tkp-substantive-audit-20261215`
Sumber: `data/BelajarSKD_QuestionBank_v3_draft.json` pada `qa/tiu-audit-pass-01`

## Ringkasan
- 10 set × 45 soal = **450/450 butir TKP** diperiksa.
- Seluruh 450 butir memiliki lima opsi, pemetaan skor untuk A–E, rentang skor 1–5 tanpa seri, dan kunci yang sesuai dengan satu-satunya opsi berskor 5.
- Tidak ditemukan stem duplikat secara persis.
- Seluruh 450 butir tetap berstatus `perlu_tinjauan_SME`.
- Tidak ada data respons peserta yang digunakan; kalibrasi psikometrik belum dilakukan.
- Tidak ada perubahan bank soal, kunci, skor, penjelasan, atau runtime.

## Temuan lintas-set
1. **Set 01:** 12/45 penjelasan belum memetakan alasan untuk setiap opsi/skor secara eksplisit: 004, 007, 008, 009, 013, 024, 025, 028, 029, 034, 037, 043. Perlu dilengkapi untuk meningkatkan transparansi dan auditabilitas.
2. **Set 02–10:** seluruh 405 butir memiliki pemetaan penjelasan skor 1–5 yang konsisten dengan field scoring pada pemeriksaan otomatis.
3. Distribusi kunci agregat 450 butir: A=89, B=90, C=82, D=90, E=99. Tidak ada satu posisi kunci yang mendominasi secara ekstrem pada agregat; variasi per set tetap perlu dipantau.
4. Cakupan Set 02–10 mengikuti enam domain besar dengan jumlah relatif seimbang (sekitar 7–8 butir/domain/set). Set 01 memakai topik mikro yang lebih beragam sehingga normalisasi taksonomi diperlukan saat konsolidasi.
5. Pemeriksaan otomatis tidak dapat memutuskan apakah rubrik normatif benar secara substantif. Penilaian apakah opsi terbaik sesuai konteks, kewenangan, prinsip pelayanan, integritas, netralitas, inklusi, dan proporsionalitas harus dilakukan reviewer SME.

## Batasan penting
- Ini adalah screening struktural dan editorial berbantuan AI, bukan penilaian independen oleh ahli.
- Kesesuaian kunci dengan skor maksimum hanya membuktikan konsistensi internal data, bukan bahwa opsi tersebut benar-benar paling baik secara profesional.
- Status `perlu_tinjauan_SME` tidak boleh diubah menjadi tervalidasi hanya berdasarkan laporan ini.
- Difficulty pada 405 butir Set 02–10 berstatus `Belum dikalibrasi`; Set 01 memiliki label Sedang/Sulit yang juga belum tervalidasi empiris.
- Tidak ada pengubahan atau penghapusan butir.

## Tindak lanjut
1. SME review 450 butir dengan fokus pada kewenangan, fairness, konflik nilai, opsi yang sama-sama defensible, dan kualitas gradasi skor 1–5.
2. Lengkapi rasionalisasi per opsi untuk 12 butir Set 01.
3. Seragamkan taksonomi topik dan petakan ke blueprint TKP yang disepakati.
4. Lakukan pilot test, analisis distribusi skor, korelasi butir-total, daya pembeda, dan fungsi distraktor sebelum kalibrasi kesulitan.
5. Jalankan review editorial final serta regression test setelah perubahan disetujui.

**Kesimpulan:** 450/450 butir TKP telah melewati screening struktural dan editorial awal. Tidak ditemukan inkonsistensi pemetaan skor/kunci. Ini bukan sign-off SME dan bukan validasi psikometrik; seluruh butir tetap memerlukan review independen.

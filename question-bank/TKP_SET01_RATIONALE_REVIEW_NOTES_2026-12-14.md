# TKP Canonical v3 — Batch Pertama Rationale & Score Review

**Tanggal:** 14 Desember 2026  
**Basis:** `data/BelajarSKD_QuestionBank_v3_draft.json` pada PR #37  
**Status:** draft editorial internal; bukan hasil reviewer independen dan bukan kunci resmi BKN/PANRB.

## Cakupan batch

Enam item Set 01 yang sebelumnya hanya memiliki pembahasan umum kini memperoleh lima uraian skor yang spesifik pada konteks dan teks opsi. Uraian disimpan pada field `explanation` dengan format yang dikenali converter, lalu dipetakan ke `score_rationales` pada runtime bank.

- Item dengan alasan skor A–E lengkap: **33 → 39 dari 450**.
- Item baru dalam batch ini: `008`, `013`, `024`, `025`, `028`, dan `043`.
- Jumlah uraian baru: **30** (enam item × lima opsi).
- Peta skor kanonis: **tidak diubah**.
- Status sumber: tetap `draft_requires_SME_review`.

## Temuan kalibrasi yang harus dibuka pada blind review

### SKD26-SET01-TKP-008 — Pengambilan keputusan
Pilihan B (skor kanonis 4) memilih alternatif yang disukai pimpinan tanpa analisis, sedangkan A (skor 3) menunda tanpa batas. Perbandingan ini perlu diuji karena preferensi pimpinan tidak menggantikan analisis bukti dan dampak.

### SKD26-SET01-TKP-013 — Empati
Tiga opsi yang sama persis lintas bank memiliki bobot berbeda: B (kanonis 1; alternatif 3), C (kanonis 3; alternatif 2), dan D (kanonis 2; alternatif 1). Reviewer perlu menilai apakah pengalihan tanpa penjelasan, permintaan pendamping tanpa asesmen, dan percepatan percakapan memang berurutan seperti peta kanonis.

### SKD26-SET01-TKP-024 — Pelayanan inklusif
Pilihan C (skor 4) mewajibkan pengguna tunanetra membawa pendamping setiap kali. Ini berisiko membebankan hambatan kepada pengguna dan mengurangi kemandirian. Bandingkan dengan penggunaan perangkat pribadi tanpa izin/prosedur (B, skor 3) dan menunggu pembaruan tanpa alternatif (D, skor 2).

### SKD26-SET01-TKP-025 — Pengelolaan risiko
Pilihan C (skor 4) menerapkan perubahan sepenuhnya meski risiko kesalahan data telah diketahui. Ini perlu dikaji terhadap opsi menolak perubahan tanpa menilai mitigasi (D, skor 3) dan membiarkan setiap petugas mengelola risiko sendiri (E, skor 2).

### SKD26-SET01-TKP-028 — Orientasi masyarakat
Pilihan C (skor 4) memaksakan program karena telah disetujui pimpinan, padahal kebutuhan warga belum dipahami. Mandat internal tidak otomatis membuktikan kesesuaian program dengan kebutuhan penerima manfaat.

### SKD26-SET01-TKP-043 — Orientasi keberlanjutan
Pilihan B (skor 4) menghabiskan anggaran berjalan untuk ekspansi tanpa rencana pendanaan/kapasitas lanjutan. Pada skenario risiko program berhenti setelah pendanaan proyek berakhir, bobot tersebut perlu ditelaah.

## Batas penggunaan

1. Uraian batch ini merupakan **draft yang menjelaskan peta skor saat ini**, bukan validasi terhadap ketepatan peta tersebut.
2. Reviewer independen tetap harus menilai paket blind 450 item sebelum membaca dokumen prioritas atau skor internal.
3. Jangan mengubah skor karena bank alternatif memiliki bobot berbeda. Perubahan hanya setelah penilaian mandiri terkunci dan rekonsiliasi tertulis.
4. Jangan mengiklankan uraian ini sebagai skor resmi atau pembahasan yang disahkan BKN/PANRB.

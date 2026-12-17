# Protokol Blind Review SME — TKP

**Tanggal:** 15 Desember 2026  
**Sumber kanonis:** `data/BelajarSKD_QuestionBank_v3_draft.json`  
**Cakupan:** 450 soal TKP, 10 paket  
**Status:** prosedur persiapan; belum ada review SME yang dilakukan.

## Tujuan

Mendapatkan penilaian independen atas kualitas perilaku pada setiap opsi TKP tanpa bias dari skor, kunci, penjelasan, temuan audit, atau bank pembanding yang sudah ada.

## Syarat reviewer

- Minimal dua reviewer independen untuk setiap butir.
- Reviewer memiliki kompetensi yang relevan dengan asesmen kompetensi/perilaku kerja sektor publik, pelayanan publik, tata kelola, atau bidang substansi kasus.
- Reviewer mengungkap konflik kepentingan dan tidak berdiskusi tentang butir sebelum penilaian individual dikunci.
- Koordinator tidak boleh mengarahkan reviewer pada opsi tertentu.

## Materi yang boleh dan tidak boleh dilihat

**Reviewer menerima:** kode anonim butir, domain/topik bila diperlukan untuk memahami konteks, teks kasus, lima opsi dalam urutan acak, formulir skor kosong, dan kolom alasan.

**Reviewer tidak menerima:** ID kanonis, huruf opsi asli, skor kanonis, kunci, penjelasan, status review, temuan audit, prioritas, skor bank pembanding, atau memo kalibrasi.

Urutan opsi diacak secara terpisah untuk Reviewer A dan Reviewer B. Kode anonim dan pemetaan huruf asli disimpan hanya oleh koordinator. Jangan mengirim file pemetaan kepada reviewer.

## Instruksi penilaian

1. Baca kasus dan semua opsi sebelum memberi skor.
2. Nilai setiap opsi secara independen pada skala 1–5 berdasarkan mutu tindakan dalam konteks kasus.
3. Gunakan setiap nilai 1, 2, 3, 4, dan 5 tepat satu kali untuk satu butir. Jika tidak ada urutan yang dapat dipertanggungjawabkan, tandai butir untuk revisi; jangan memaksakan ranking.
4. Beri alasan perilaku yang spesifik untuk setiap opsi. Jelaskan risiko, dampak, proporsionalitas, kepatuhan, integritas, orientasi pelayanan, dan/atau kolaborasi sesuai konteks.
5. Jangan mengasumsikan kewenangan, urgensi, data, mitigasi, atau niat yang tidak disebutkan dalam kasus/opsi.
6. Tandai bila informasi kasus tidak cukup, dua opsi setara, atau ada lebih dari satu respons yang sama-sama paling tepat.
7. Jangan mencari jawaban di internet atau berdiskusi dengan reviewer lain selama blind review.

## Penguncian dan rekonsiliasi

- Reviewer mengembalikan lembar masing-masing secara terpisah kepada koordinator.
- Koordinator mencatat waktu penerimaan dan mengunci salinan asli; jangan mengedit respons reviewer.
- Setelah kedua lembar terkunci, koordinator membuka pemetaan opsi dan membandingkan skor berdasarkan teks opsi kanonis.
- Semua perbedaan skor dan alasan substantif dibahas. Perbedaan satu poin tetap dicatat; perbedaan dua poin atau lebih wajib dibahas secara eksplisit.
- Bila dua reviewer tidak mencapai keputusan yang dapat dipertanggungjawabkan, minta reviewer ketiga yang juga bekerja secara blind.
- Keputusan akhir harus menyimpan skor masing-masing reviewer, hasil rekonsiliasi, alasan, versi butir, nama/otorisasi penanggung jawab, dan tanggal.
- Jika akar masalahnya adalah redaksi ambigu atau konteks kurang, revisi butir lalu ulangi blind review. Jangan menyelesaikannya dengan mengubah skor saja.

## Perlindungan integritas data

- Generator hanya mengekspor soal TKP dan tidak pernah mengekspor skor, kunci, penjelasan, atau flag audit.
- File pemetaan koordinator berisi ID kanonis dan huruf opsi asli; simpan di lokasi privat dengan akses terbatas.
- File hasil reviewer dan pemetaan **tidak boleh di-commit ke repository**, issue, atau pull request publik.
- Jangan mengunggah hasil reviewer ke layanan AI atau membagikannya kepada reviewer lain sebelum semua penilaian terkunci.
- Simpan sumber kanonis sebagai read-only selama proses review.

## Kriteria selesai

Satu butir baru dapat berstatus selesai ditinjau setelah:
- dua penilaian blind lengkap diterima (atau tiga jika perlu eskalasi);
- setiap skor memiliki alasan yang memadai;
- perbedaan telah direkonsiliasi;
- keputusan akhir disetujui penanggung jawab SME;
- perubahan skor/teks dicatat dalam decision log dan lolos QA.

**Penting:** audit struktural dan triase AI sebelumnya bukan pengganti validasi SME. Seluruh 450 TKP tetap berstatus perlu tinjauan SME sampai proses ini benar-benar selesai.

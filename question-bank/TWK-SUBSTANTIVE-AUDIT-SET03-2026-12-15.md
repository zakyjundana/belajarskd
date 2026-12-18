# Audit Substantif TWK — Set 03
Tanggal: 15 Desember 2026
Branch: `qa/twk-substantive-set06-20261215`
Sumber bank: `data/BelajarSKD_QuestionBank_v3_draft.json` pada branch `qa/tiu-audit-pass-01`

## Cakupan dan batasan
- 30/30 butir TWK Set 03 diperiksa pada substansi, kunci, ketunggalan jawaban, kecukupan penjelasan, dan presisi istilah.
- Ini merupakan screening editorial berbantuan AI, bukan sign-off SME independen, pendapat hukum, atau validasi resmi BKN/PANRB.
- Tidak ada kunci, stem, opsi, atau runtime yang diubah.
- Semua item tetap `perlu_tinjauan_SME`; difficulty tetap `Belum dikalibrasi`.

## Ringkasan
- 30 butir diperiksa.
- 3 temuan prioritas sedang terkait presisi hukum, klasifikasi ancaman siber, dan keamanan informasi.
- 27 butir lain tidak menunjukkan masalah substantif yang jelas pada screening awal.

## Temuan

### Prioritas sedang

#### SKD26-SET03-TWK-024 — laporan kegiatan fiktif
- Kunci B tepat: menolak laporan fiktif dan menyarankan penyelesaian anggaran melalui mekanisme yang sah.
- Pembahasan menyatakan secara kategoris “kegiatan fiktif adalah tindak pidana korupsi”. Penentuan tindak pidana tetap bergantung pada unsur perbuatan, niat, kerugian/keuntungan yang relevan, dan pembuktian berdasarkan ketentuan yang berlaku.
- Rekomendasi: ubah menjadi “membuat laporan kegiatan fiktif untuk mempertanggungjawabkan penggunaan anggaran dapat menjadi bagian dari tindak pidana korupsi atau pelanggaran hukum lain, bergantung pada unsur dan fakta kasus.” Pertahankan penekanan bahwa pegawai tidak boleh membuat bukti atau laporan palsu.
- Status: presisi pembahasan; kunci B tetap.

#### SKD26-SET03-TWK-026 — klasifikasi serangan siber
- Kunci E dapat diterima untuk serangan siber nonmiliter pada bidang teknologi informasi.
- Stem tidak menyebut karakter pelaku, bentuk operasi, atau konteks sehingga klasifikasi ancaman siber dapat bergantung pada apakah serangan merupakan ancaman nonmiliter, operasi militer, atau ancaman hibrida.
- Rekomendasi: batasi konteks menjadi “serangan siber oleh kelompok kriminal nonnegara yang melumpuhkan layanan perbankan nasional tanpa menggunakan kekuatan bersenjata” agar kategori nonmiliter di bidang teknologi informasi menjadi tunggal. Pembahasan dapat menambahkan bahwa klasifikasi ancaman siber ditentukan oleh konteks dan karakter ancamannya.
- Status: perjelas stem; kunci E tetap setelah konteks dipertegas.

#### SKD26-SET03-TWK-030 — aplikasi pelacak pada perangkat kantor
- Kunci A tepat sebagai respons aman terhadap tawaran pemasangan aplikasi tidak resmi pada perangkat kantor dengan imbalan uang.
- Stem belum menyebut apakah aplikasi mengirim data, memantau aktivitas, atau mengakses informasi tanpa izin; kata “pelacak” saja masih dapat merujuk pada fungsi sah.
- Rekomendasi: perjelas bahwa aplikasi meminta akses untuk memantau aktivitas/perangkat dan mengirim data internal kepada pihak luar tanpa persetujuan instansi. Pembahasan perlu menyarankan tidak memasang, tidak menguji sendiri, dan segera melaporkan melalui pengelola keamanan informasi.
- Status: perjelas stem dan pembahasan; kunci A tetap.

## Pemeriksaan butir lain
Butir SKD26-SET03-TWK-001–023, 025, dan 027–029 tidak menunjukkan masalah substantif yang jelas pada screening awal.
- Butir konstitusi 001–006 dan sejarah 013–015 tampak selaras dengan kunci.
- Butir bahasa 007–012 perlu final proof KBBI/EYD V.
- Butir nasionalisme 016–018, integritas 019–023, dan bela negara 025, 027–029 tampak konsisten dengan konsep yang diuji.
- Butir gratifikasi 019 perlu mempertahankan pembedaan bahwa pelaporan membuat ketentuan Pasal 12B ayat (1) tidak berlaku menurut Pasal 12C ayat (1), sedangkan penetapan status kepemilikan tetap menjadi kewenangan KPK.

## Tindak lanjut
1. Lunakkan klaim kategoris pada pembahasan SKD26-SET03-TWK-024.
2. Perjelas konteks ancaman siber pada SKD26-SET03-TWK-026.
3. Perjelas fungsi aplikasi pelacak dan risiko eksfiltrasi data pada SKD26-SET03-TWK-030.
4. Jalankan converter, audit bank, audit runtime alignment, dan seluruh test setelah revisi.
5. Minta SME hukum/keamanan informasi memeriksa ulang butir terkait sebelum status review diperbarui.

**Kesimpulan:** Set 03 telah melewati screening substantif awal 30/30. Temuan belum diterapkan pada bank; tidak ada kunci yang diubah. Semua item tetap menunggu review SME dan kalibrasi.

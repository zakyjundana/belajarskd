# Audit Substantif TWK — Set 02
Tanggal: 15 Desember 2026
Branch: `qa/twk-substantive-set06-20261215`
Sumber bank yang diperiksa: `data/BelajarSKD_QuestionBank_v3_draft.json` pada branch `qa/tiu-audit-pass-01`

## Cakupan dan batasan
- 30/30 butir TWK Set 02 diperiksa untuk akurasi substansi, ketunggalan jawaban, kunci, pembahasan, presisi hukum, dan konsistensi versi.
- Ini merupakan screening editorial berbantuan AI, bukan pendapat hukum atau sign-off SME independen.
- Tidak ada perubahan kunci, stem, opsi, pembahasan, atau runtime.
- Semua item tetap `perlu_tinjauan_SME`; difficulty tetap `Belum dikalibrasi`.

## Ringkasan
- 30 butir diperiksa.
- 1 temuan prioritas tinggi pada penjelasan batas masa jabatan Presiden/Wakil Presiden.
- 2 temuan prioritas sedang pada konteks transaksi mata uang dan respons pelanggaran berulang.
- 1 temuan sinkronisasi versi untuk butir anti-kekerasan.
- 26 butir lain tidak menunjukkan masalah substantif yang jelas dalam screening awal.

## Temuan

### Prioritas tinggi

#### SKD26-SET02-TWK-002 — batas masa jabatan Presiden/Wakil Presiden
- Kunci C tepat: Presiden dan Wakil Presiden dapat dipilih kembali dalam jabatan yang sama hanya untuk satu kali masa jabatan.
- Pembahasan saat ini menyebut “paling lama dua periode berturut-turut”. Frasa “berturut-turut” tidak terdapat dalam Pasal 7 UUD 1945 dan dapat memberi kesan bahwa masa jabatan kedua harus langsung menyusul masa jabatan pertama.
- Rekomendasi: ubah pembahasan menjadi “Pasal 7 UUD 1945 membatasi seseorang untuk dipilih kembali dalam jabatan yang sama hanya satu kali masa jabatan. Dengan demikian, maksimum dua kali masa jabatan dalam jabatan yang sama; pasal ini tidak mensyaratkan kedua masa jabatan harus berturut-turut.”
- Status: koreksi pembahasan wajib; kunci C tetap.

### Prioritas sedang

#### SKD26-SET02-TWK-017 — penggunaan rupiah di wilayah perbatasan
- Kunci C merupakan pendekatan paling proporsional: sosialisasi dan peningkatan akses terhadap rupiah, bukan tindakan represif.
- Stem menyatakan warga di daerah perbatasan memakai mata uang negara tetangga untuk berdagang, tetapi tidak membedakan transaksi domestik di wilayah Indonesia dari transaksi lintas batas atau pengecualian yang diatur UU 7/2011.
- Rekomendasi: batasi konteks menjadi transaksi pembayaran antarpihak di wilayah NKRI yang wajib menggunakan rupiah dan tidak termasuk pengecualian undang-undang. Pembahasan perlu menyebut bahwa kewajiban penggunaan rupiah tidak boleh digeneralisasi ke semua transaksi internasional.
- Status: perjelas stem/pembahasan; kunci C tetap.

#### SKD26-SET02-TWK-024 — dugaan lembur fiktif yang berulang
- Kunci A memberi respons awal berupa teguran pribadi dan eskalasi bila tidak berubah.
- Karena stem menyebut praktik tersebut “sering” terjadi, pendekatan teguran pribadi saja berisiko menunda pelaporan atas dugaan penyalahgunaan berulang dan dapat memberi kesempatan menghilangkan bukti.
- Rekomendasi: pertimbangkan opsi yang meminta pegawai menjaga bukti yang relevan secara proporsional dan melaporkan dugaan melalui kanal pengawasan internal yang berwenang, tanpa menyebarkan tuduhan ke publik atau melakukan investigasi sendiri. Bila tetap menguji langkah awal, ubah konteks menjadi dugaan pertama yang belum terverifikasi.
- Status: review ketunggalan dan proporsionalitas opsi; kunci A sementara.

### Sinkronisasi versi

#### SKD26-SET02-TWK-030 — framing anti-kekerasan
- Salinan bank pada branch yang diperiksa masih memakai framing umum tentang konten yang “mempertentangkan Pancasila dengan agama”.
- Catatan PR #37 menyatakan butir ini sudah ditulis ulang menjadi skenario ajakan eksplisit menyerang kelompok warga, dengan kunci B dipertahankan dan opsi serta pembahasan diperbarui.
- Rekomendasi: jangan menyalin ulang versi lama dari branch ini ke sumber terbaru. Rekonsiliasikan item berdasarkan revisi terbaru di PR #37 sebelum sinkronisasi sumber/runtime. Kritik damai, diskusi ideologi, atau perbedaan keyakinan tidak boleh dianggap ancaman dengan sendirinya.
- Status: perlu rekonsiliasi versi; tidak mengusulkan perubahan tambahan pada kunci.

## Pemeriksaan butir lain
Butir SKD26-SET02-TWK-001, 003–016, 018–023, dan 025–029 tidak menunjukkan masalah substantif yang jelas pada screening awal.
- Ketentuan UUD 1945 dan sejarah pada 001, 003–006, 013–015, dan 025–026 tampak selaras dengan kunci.
- Butir bahasa 007–012 perlu final proof KBBI/EYD V.
- Butir gratifikasi 019 menyebut tenggat 30 hari kerja untuk pelaporan kepada KPK; pastikan penjelasan tidak mencampur jalur langsung ke KPK dengan pelaporan melalui UPG yang memiliki alur/tenggat tersendiri.
- UNCAC, integritas, kerahasiaan seleksi, dan respons bencana pada 020–023 dan 027–029 tampak sejalan dengan konsep yang diuji.

## Tindak lanjut
1. Hapus kata “berturut-turut” dari pembahasan SKD26-SET02-TWK-002.
2. Perjelas konteks kewajiban penggunaan rupiah pada SKD26-SET02-TWK-017.
3. Evaluasi ulang opsi respons pada SKD26-SET02-TWK-024.
4. Sinkronkan SKD26-SET02-TWK-030 dengan revisi terbaru PR #37 dan audit kembali source/runtime alignment.
5. Jalankan converter, audit bank, audit runtime alignment, dan seluruh test setelah koreksi.
6. Minta SME memeriksa ulang butir hukum dan konstitusi sebelum status review diperbarui.

**Kesimpulan:** Set 02 telah melewati screening substantif awal 30/30. Temuan belum diterapkan pada bank; tidak ada kunci yang diubah. Semua item tetap menunggu review SME dan kalibrasi.

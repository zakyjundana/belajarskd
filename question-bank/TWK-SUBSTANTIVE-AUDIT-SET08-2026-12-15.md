# Audit Substantif TWK — Set 08
Tanggal: 15 Desember 2026
Branch: `qa/twk-substantive-set06-20261215`
Sumber bank: `data/BelajarSKD_QuestionBank_v3_draft.json` pada branch `qa/tiu-audit-pass-01`

## Cakupan dan batasan
- 30/30 butir TWK Set 08 diperiksa pada aspek konsep, kunci, opsi, penjelasan, presisi istilah, dan konteks penerapan.
- Ini adalah screening editorial berbantuan AI, bukan sign-off SME independen, pendapat hukum, atau validasi resmi BKN/PANRB.
- Tidak ada perubahan kunci, stem, opsi, atau runtime pada pass ini.
- Semua item tetap `perlu_tinjauan_SME`; difficulty tetap `Belum dikalibrasi`.

## Ringkasan
- 30 butir diperiksa.
- 1 temuan prioritas tinggi berupa pembaruan status peraturan.
- 2 temuan prioritas sedang terkait ketepatan cakupan aturan.
- 27 butir lainnya tidak menunjukkan masalah substantif yang jelas dalam screening awal.

## Temuan

### Prioritas tinggi

#### SKD26-SET08-TWK-026 — UU tentang TNI
- Kunci B (UU Nomor 34 Tahun 2004) tetap merupakan undang-undang pokok yang mengatur TNI.
- Pembahasan menyebut “telah diubah” tetapi tidak mencantumkan perubahan yang sudah berlaku.
- UU Nomor 3 Tahun 2025 tentang Perubahan atas UU Nomor 34 Tahun 2004 disahkan dan diundangkan pada 26 Maret 2025 serta berstatus berlaku. Karena itu, menyajikan UU 34/2004 tanpa menyebut perubahan terakhir sudah kurang mutakhir.
- Rekomendasi pembahasan: “Pengaturan pokok TNI terdapat dalam UU Nomor 34 Tahun 2004 tentang TNI sebagaimana telah diubah dengan UU Nomor 3 Tahun 2025.” Kunci B tidak berubah.
- Rujukan resmi:
  - JDIH Kementerian Pertahanan: https://jdih.kemhan.go.id/documents/regulations/149
  - JDIH BPK: https://peraturan.bpk.go.id/Details/319166/uu-no-3-tahun-2025
  - JDIH BPK untuk UU 34/2004 dan status perubahannya: https://peraturan.bpk.go.id/Details/40774/uu-no-34-tahun-2004
- Status: pembahasan wajib diperbarui dan diuji kembali pada legal review.

### Prioritas sedang

#### SKD26-SET08-TWK-017 — investasi dan AMDAL
- Kunci E paling tepat dalam konteks perusahaan mensyaratkan pembebasan dari kewajiban lingkungan yang memang berlaku.
- AMDAL tidak otomatis diwajibkan bagi setiap investasi/usaha; kewajiban dokumen lingkungan bergantung pada jenis dan skala dampak kegiatan. Stem sekarang dapat memberi kesan semua investasi wajib AMDAL.
- Rekomendasi: ubah menjadi “perusahaan meminta dibebaskan dari kewajiban dokumen lingkungan yang diwajibkan berdasarkan jenis dan dampak kegiatannya” atau sebut secara eksplisit bahwa kegiatan tersebut telah diwajibkan memiliki AMDAL. Pembahasan dapat membedakan AMDAL dari bentuk dokumen lingkungan lain.
- Status: perjelas konteks; kunci E tetap.

#### SKD26-SET08-TWK-018 — kewajiban bahasa Indonesia dalam acara kantor
- Kunci A sesuai bila acara yang dimaksud merupakan forum resmi yang diselenggarakan di Indonesia.
- Stem “acara kantor” terlalu luas; tidak semua acara internal/informal otomatis berada dalam kategori forum resmi yang dimaksud ketentuan penggunaan bahasa negara.
- Rekomendasi: spesifikkan “forum resmi instansi pemerintah yang diselenggarakan di Indonesia”. Pembahasan kemudian dapat merujuk UU 24/2009 dan Perpres 63/2019 secara lebih presisi. Penerjemah dapat membantu tamu asing tanpa mengganti bahasa Indonesia sebagai bahasa utama.
- Status: perjelas jenis acara; kunci A tetap.

## Pemeriksaan butir lain
Butir SKD26-SET08-TWK-001 s.d. 016, 019 s.d. 025, dan 027 s.d. 030 tidak menunjukkan masalah substantif yang jelas dalam screening awal. Catatan:
- SKD26-SET08-TWK-001 sudah membedakan larangan perubahan bentuk NKRI dalam Pasal 37 ayat (5) dari kesepakatan politik untuk tidak mengubah Pembukaan UUD 1945; pembedaan ini perlu dipertahankan.
- SKD26-SET08-TWK-003 menjelaskan alur usulan KY, persetujuan DPR, dan pengangkatan oleh Presiden; pastikan urutan ini tidak disederhanakan.
- SKD26-SET08-TWK-019 sejalan dengan definisi nepotisme dalam UU 28/1999.
- SKD26-SET08-TWK-025 sesuai Pasal 7 ayat (3) UU 23/2019 tentang lima nilai dasar Bela Negara. Rujukan teks: https://peraturan.bpk.go.id/Download/114482/UU%20Nomor%2023%20Tahun%202019.pdf
- Butir bahasa tetap perlu final proof dengan KBBI dan EYD V.

## Tindak lanjut
1. Perbarui pembahasan SKD26-SET08-TWK-026 dengan menyebut UU 3/2025 sebagai perubahan atas UU 34/2004.
2. Perjelas cakupan kewajiban AMDAL pada SKD26-SET08-TWK-017.
3. Perjelas bahwa forum pada SKD26-SET08-TWK-018 adalah forum resmi.
4. Setelah revisi sumber, jalankan converter, audit bank, audit runtime alignment, dan seluruh test.
5. Minta SME memeriksa ulang butir konstitusi, hukum, dan sejarah; jangan mengubah status review tanpa bukti independen.

**Kesimpulan:** Set 08 telah melewati screening substantif awal 30/30. Temuan belum diterapkan pada bank; tidak ada kunci yang diubah. Semua item tetap menunggu review SME dan kalibrasi.

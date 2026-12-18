# Kebijakan rilis beta Belajar SKD untuk PR #61

Keputusan pemilik proyek pada 17 Desember 2026 mengizinkan persiapan beta latihan mandiri. Kebijakan ini menggantikan ketentuan dalam laporan lama yang menempatkan validasi manusia dan pilot empiris sebagai prasyarat publikasi beta. Catatan historis, status draf bank, dan protokol validasi penuh tetap berlaku. Perubahan ini tidak memberi izin untuk merge atau deploy.

## Sebelum rilis beta

- Periksa commit PR, perubahan terhadap main terbaru, konflik, komentar yang belum selesai dan diff lengkap. Pertahankan ID, urutan opsi kanonis, kunci serta pemetaan skor. Kesalahan kunci yang diketahui, jawaban ganda, atau ketidakcocokan skor dan alasan harus diselesaikan sebelum rilis. Perubahan bobot TKP tetap memerlukan dasar substantif dan penilaian independen.
- Jalankan konversi dan bandingkan hasil per bita, seluruh tes Node dan Python, empat audit bank, validator V7, benchmark sintetis, uji kalibrasi sintetis, serta validasi paket SME. Periksa laporan, termasuk temuan yang tidak menghentikan proses. Benchmark dengan duplikat yang sengaja ditanam harus tetap mendeteksinya.
- Pastikan kedua build lokal, kedua job GitHub Actions dan kedua build Pages Preview lulus untuk kandidat saat ini. Periksa daftar berkas publik, akses bank, kesetaraan sumber dan runtime, pengacakan, riwayat dan isolasi akun. Halaman QA khusus Preview tidak boleh masuk build produksi.
- Uji kandidat pada Preview terautentikasi dengan akun sintetis terpisah. Periksa login, latihan, tryout biasa, pilot, ekspor sukarela, kesesuaian skor dan pembahasan, sinkronisasi dua arah, muat ulang, pergantian akun dan logout. Bersihkan data uji dan catat commit, URL serta hasil. Build hijau atau hasil pada commit lama tidak membuktikan sesi pada kandidat baru.
- Tampilkan status beta, sifat mandiri soal, rubrik editorial TKP dan batas interpretasi hasil. Jangan menjanjikan kelulusan, kunci resmi, validasi ahli atau kalibrasi empiris. Pisahkan triase AI dari formulir reviewer manusia.
- Hentikan rilis bila ada kegagalan teknis, kebocoran data, kehilangan progres, atau temuan substantif kritis. Minta otorisasi pemilik sebelum merge dan sebelum deploy.

## Setelah peluncuran beta yang diotorisasi

Uji sinkronisasi akun terautentikasi pada dua perangkat fisik di produksi hanya dengan izin dan akun uji yang ditentukan. Catat sebagai tertunda sampai benar-benar dilakukan. Jika progres hilang atau bercampur, hentikan perluasan beta dan minta keputusan pemulihan. Jangan mengubah data peserta.

Peserta dapat memilih Mode Pilot Anonim secara sukarela. CSV berkode acak dibuat lokal setelah peserta memilih unduh. Riwayat skor dan ringkasan per soal tetap mengikuti sinkronisasi akun. Jangan mengambil CSV tanpa persetujuan terpisah. Catat revisi bank, pisahkan respons nyata dari data sintetis dan ikuti [protokol pilot](../audits/PSYCHOMETRIC_PILOT_PROTOCOL.md). Jangan melibatkan peserta untuk butir usulan yang belum lolos protokol khususnya.

## Syarat sebelum mengklaim validasi penuh

Pertahankan review manusia independen, adjudikasi perbedaan dan pengujian empiris dengan peserta nyata. Ikuti [protokol TKP](../question-bank/TKP_SME_BLIND_REVIEW_PROTOCOL_2026-12-15.md) dan [protokol V7](../data/calibration/SME-ANNOTATION-PROTOCOL.md). Tinjau ulang butir yang direvisi. Keputusan AI dan data sintetis tidak dapat menggantikan persetujuan ahli atau mengesahkan ambang. Lacak temuan substantif di [audit integrasi](../audits/integrasi-bank-2026-12-17.md).

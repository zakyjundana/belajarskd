# Matriks Rujukan TWK — Sumber Kanonis v3 Website

**Tanggal pemeriksaan:** 12 Desember 2026  
**Sumber kanonis:** data/BelajarSKD_QuestionBank_v3_draft.json  
**Turunan website:** data/bank.json, dibuat oleh tools/convert_bank.py  
**Versi/status:** v3.0.0-draft / draft_requires_SME_review  
**Cakupan:** 300 butir TWK pada 10 set.

> **Batas penggunaan:** Ini peta rujukan untuk bank v3 yang dipakai website. Bukan sertifikasi hukum, validasi kunci 300 soal, pengesahan pemerintah, atau pengganti pemeriksaan setiap stem, opsi, jawaban, dan versi peraturan oleh reviewer kompeten. Bank tetap berstatus draft_requires_SME_review.

## 1. Identifikasi bank yang benar

Urutan pemeriksaan website adalah:
1. data/BelajarSKD_QuestionBank_v3_draft.json — sumber kanonis 1.100 soal.
2. tools/convert_bank.py — konverter ke format ringkas.
3. data/bank.json — hasil konversi yang dimuat website.

Jangan memindahkan penjelasan atau catatan hukum berdasarkan ID saja dari question-bank/batch-02.js. File itu merupakan bank editorial alternatif. Pemeriksaan per 12 Desember 2026 menunjukkan kedua bank berbagi ID, tetapi isi tidak identik: dari 1.100 pasangan ID, hanya 141 stem dan 195 kumpulan teks opsi yang sama persis. ID yang sama bukan bukti tema, skenario, opsi, atau kunci sama.

## 2. Distribusi 300 soal TWK kanonis

Ada 36 label topik pada sumber. Tiga puluh topik berikut muncul masing-masing sekali di Set 01; enam label terakhir berulang pada Set 02–10.

| Label topik sumber | Jumlah |
|---|---:|
| Pancasila – Ketuhanan | 1 |
| Pancasila – Kemanusiaan | 1 |
| Pancasila – Persatuan Indonesia | 1 |
| Pancasila – Kerakyatan/Musyawarah | 1 |
| Pancasila – Keadilan Sosial | 1 |
| UUD 1945 – Hak dan kewajiban | 1 |
| UUD 1945 – Persamaan di hadapan hukum | 1 |
| NKRI – Otonomi daerah | 1 |
| Bhinneka Tunggal Ika | 1 |
| Nasionalisme – Kepentingan nasional | 1 |
| Bela Negara – Partisipasi warga | 1 |
| Integritas – Konflik kepentingan | 1 |
| Antikorupsi – Gratifikasi | 1 |
| Akuntabilitas – Pelaporan kinerja | 1 |
| Bahasa Indonesia – Bahasa negara | 1 |
| Demokrasi – Partisipasi publik | 1 |
| Hak berpendapat | 1 |
| Ketahanan nasional | 1 |
| Wawasan Nusantara | 1 |
| Etika digital ASN | 1 |
| Pelayanan publik – Non-diskriminasi | 1 |
| Profesionalisme – Kompetensi | 1 |
| Kolaborasi – Kepentingan umum | 1 |
| Anti-radikalisme – Penolakan kekerasan | 1 |
| Keadilan – Kelompok rentan | 1 |
| Konstitusi – Pembatasan hak | 1 |
| Pemerintahan bersih – Transparansi | 1 |
| Lingkungan hidup – Tanggung jawab warga | 1 |
| Kebijakan publik – Berbasis bukti | 1 |
| Etika jabatan – Netralitas | 1 |
| Empat Konsensus Dasar Negara | 54 |
| Bahasa Indonesia – Kata baku | 18 |
| Bahasa Indonesia – Kaidah EYD | 36 |
| Nasionalisme | 54 |
| Integritas | 54 |
| Bela Negara | 54 |
| **Total** | **300** |

Label yang sama tidak berarti seluruh butir menguji satu fakta hukum yang sama. Periksa stem dan opsi per item.

## 3. Rujukan primer untuk 30 tema Set 01

| ID aktif | Tema/konteks pada soal kanonis | Rujukan resmi yang relevan | Batas klaim / arahan editorial |
|---|---|---|---|
| SKD26-SET01-TWK-001 | Pancasila – Ketuhanan; agenda hari besar warga lintas agama | [UUD 1945 Pasal 28E(1) dan 29(2)](https://peraturan.bpk.go.id/Download/92288/UUD45_SatuNaskah.pdf) | Tekankan kebebasan memeluk agama dan beribadat serta larangan pemaksaan. Jangan menyimpulkan seluruh kegiatan bersama harus memiliki bentuk ibadah identik. |
| SKD26-SET01-TWK-002 | Pancasila – Kemanusiaan; pemohon lanjut usia kesulitan memahami formulir digital | [UU 25/2009 Pasal 4 huruf j](https://peraturan.bpk.go.id/Download/28077/UU%20Nomor%2025%20Tahun%202009.pdf) | Mengatur asas fasilitas/perlakuan khusus bagi kelompok rentan. Jangan otomatis menganggap usia lanjut sama dengan status disabilitas. UU 8/2016 hanya relevan bila fakta soal menyebut disabilitas: [JDIH BPK](https://peraturan.bpk.go.id/Details/37251/uu-no-8-tahun-2016). |
| SKD26-SET01-TWK-003 | Persatuan Indonesia; alokasi porsi tampil komunitas pada festival budaya | [Pembukaan dan Pasal 1(1) UUD 1945](https://peraturan.bpk.go.id/Download/92288/UUD45_SatuNaskah.pdf) | Nilai persatuan dan kesetaraan; jangan menyamakan persatuan dengan penyeragaman atau penghapusan identitas daerah. |
| SKD26-SET01-TWK-004 | Kerakyatan/Musyawarah; musyawarah tidak mencapai mufakat | [UUD 1945 Pasal 1(2)](https://peraturan.bpk.go.id/Download/92288/UUD45_SatuNaskah.pdf) | Keputusan mengikuti mekanisme yang berlaku. Voting sesuai tata tertib dapat relevan setelah musyawarah; jangan mengklaim semua keputusan wajib mufakat mutlak. |
| SKD26-SET01-TWK-005 | Keadilan Sosial; anggaran pelatihan terbatas dan kebutuhan pendaftar berbeda | [UUD 1945 Pasal 33 dan 34](https://peraturan.bpk.go.id/Download/92288/UUD45_SatuNaskah.pdf) | Keadilan tidak selalu pembagian sama rata. Kriteria harus terbuka dan relevan dengan kebutuhan dan tujuan program. |
| SKD26-SET01-TWK-006 | Hak/kewajiban; warga menolak mengisi formulir yang menjadi syarat sah layanan | [UUD 1945 Pasal 27(1) dan 28J](https://peraturan.bpk.go.id/Download/92288/UUD45_SatuNaskah.pdf); [UU 25/2009 Pasal 4 huruf d](https://peraturan.bpk.go.id/Download/28077/UU%20Nomor%2025%20Tahun%202009.pdf) | Jelaskan dasar persyaratan dan bantu warga memenuhinya. Prosedur tidak membenarkan penolakan sewenang-wenang atau pengisian data tanpa persetujuan. |
| SKD26-SET01-TWK-007 | Persamaan di hadapan hukum; pejabat meminta kerabat didahulukan | [UUD 1945 Pasal 27(1) dan 28D(1)](https://peraturan.bpk.go.id/Download/92288/UUD45_SatuNaskah.pdf) | Kerabat tidak boleh diistimewakan atau dirugikan dengan pemeriksaan lebih ketat/penolakan tanpa alasan objektif. |
| SKD26-SET01-TWK-008 | Otonomi daerah; inovasi perizinan sesuai kondisi lokal | [UUD 1945 Pasal 18, 18A, 18B](https://peraturan.bpk.go.id/Download/92288/UUD45_SatuNaskah.pdf); [UU 23/2014](https://peraturan.bpk.go.id/Details/38685/uu-no-23-tahun-2014) beserta perubahan | Periksa pembagian kewenangan, norma, standar, prosedur dan kriteria nasional. UU 23/2014 telah berubah; jangan gunakan naskah awal seolah belum diubah. |
| SKD26-SET01-TWK-009 | Bhinneka Tunggal Ika; kelompok kerja dengan bahasa ibu beragam | [UUD 1945 Pasal 28I(2), 36 dan 36A](https://peraturan.bpk.go.id/Download/92288/UUD45_SatuNaskah.pdf); [UU 24/2009 Pasal 33](https://peraturan.bpk.go.id/Details/38661/uu-no-24-tahun-2009) | Hormati identitas dan gunakan Bahasa Indonesia dalam komunikasi resmi yang diwajibkan. Jangan menyatakan bahasa daerah harus ditinggalkan pada semua konteks. |
| SKD26-SET01-TWK-010 | Nasionalisme; pengadaan membandingkan produk domestik dan impor dengan spesifikasi setara | [Perpres 46/2025 Pasal 66–67](https://peraturan.bpk.go.id/Details/318647/perpres-no-46-tahun-2025) | Pasal 66 mewajibkan penggunaan PDN dengan ketentuan TKDN dan ketersediaan; impor dimungkinkan bila PDN tidak tersedia/volumenya kurang. Preferensi harga Pasal 67 hanya berlaku pada metode dan nilai paket tertentu serta ambang TKDN. Jangan menyederhanakan menjadi kewajiban membayar harga berapa pun. |
| SKD26-SET01-TWK-011 | Bela Negara; informasi bencana belum terverifikasi memicu kepanikan | [UUD 1945 Pasal 27(3) dan 30(1)](https://peraturan.bpk.go.id/Download/92288/UUD45_SatuNaskah.pdf); [UU 24/2007](https://peraturan.bpk.go.id/Details/39901/uu-no-24-tahun-2007); [UU 23/2019](https://peraturan.bpk.go.id/Details/123685/uu-no-23-tahun-2019) | Pisahkan kontribusi warga dari fungsi aparat/kewenangan penanggulangan bencana. Tekankan verifikasi, klarifikasi, koordinasi dan keselamatan. |
| SKD26-SET01-TWK-012 | Konflik kepentingan; pegawai menilai proposal hibah kerabat dekat | [UU 30/2014](https://peraturan.bpk.go.id/Details/38695/uu-no-30-tahun-2014); [UU 20/2023](https://peraturan.bpk.go.id/Details/269470/uu-no-20-tahun-2023) | Periksa kewajiban mengungkap dan mengelola konflik sesuai ketentuan. Hubungan keluarga saja bukan bukti tindak pidana atau pelanggaran otomatis. |
| SKD26-SET01-TWK-013 | Gratifikasi; parsel ke rumah petugas setelah izin terbit dan tidak dapat dikembalikan | [UU 31/1999 jo. UU 20/2001 Pasal 12B–12C](https://peraturan.bpk.go.id/Download/33263/UU%20Nomor%2020%20Tahun%202001.pdf); [PerKPK 1/2026](https://cms.kpk.go.id/storage/9222/Peraturan-KPK-Nomor-1-Tahun-2026-tentang-Perubahan-atas-Peraturan-KPK-Nomor-2-Tahun-2019-tentang-Pelaporan-Grat.pdf) | Pemberian terkait jabatan perlu ditangani melalui mekanisme pelaporan. Jangan menyatakan semua hadiah otomatis tindak pidana tanpa menilai konteks, pengecualian dan mekanisme yang berlaku. |
| SKD26-SET01-TWK-014 | Akuntabilitas kinerja; capaian program 70% dari target tahunan | [Perpres 29/2014 tentang SAKIP](https://peraturan.bpk.go.id/Details/41515/perpres-no-29-tahun-2014); [UU 25/2009 Pasal 4 huruf i](https://peraturan.bpk.go.id/Download/28077/UU%20Nomor%2025%20Tahun%202009.pdf) untuk asas akuntabilitas pelayanan publik | Perpres 29/2014 adalah kerangka langsung pelaporan dan pertanggungjawaban kinerja instansi pemerintah. UU 25/2009 Pasal 4 huruf i berlaku pada prinsip pelayanan publik; jangan jadikan satu-satunya dasar sistem pelaporan kinerja. |
| SKD26-SET01-TWK-015 | Bahasa negara; kaidah ejaan pada surat dinas | [UU 24/2009 Pasal 33](https://peraturan.bpk.go.id/Details/38661/uu-no-24-tahun-2009); [Perpres 63/2019 Pasal 28](https://peraturan.bpk.go.id/Details/117572/perpres-no-63-tahun-2019); [EYD V — Badan Bahasa](https://ejaan.kemendikdasmen.go.id/) | UU 24/2009 mewajibkan bahasa Indonesia pada konteks yang ditentukan; Perpres 63/2019 Pasal 28 secara khusus mengatur komunikasi resmi di lingkungan kerja pemerintah dan swasta, termasuk rapat/korespondensi. Ejaan kalimat tetap diperiksa menurut EYD V. |
| SKD26-SET01-TWK-016 | Partisipasi publik; perubahan rute angkutan umum | [UU 25/2009](https://peraturan.bpk.go.id/Download/28077/UU%20Nomor%2025%20Tahun%202009.pdf); [UU 22/2009](https://peraturan.bpk.go.id/Details/38654/uu-no-22-tahun-2009) | Konsultasi perlu informasi dan ruang masukan sebelum keputusan sesuai kewenangan. Konsultasi tidak berarti hak veto bagi satu kelompok. |
| SKD26-SET01-TWK-017 | Hak berpendapat; warga mengkritik antrean layanan di media sosial | [UUD 1945 Pasal 28E(3), 28F dan 28J](https://peraturan.bpk.go.id/Download/92288/UUD45_SatuNaskah.pdf); [UU 9/1998](https://peraturan.bpk.go.id/Details/45359/uu-no-9-tahun-1998) | Kritik damai bukan otomatis ancaman, radikalisme atau pelanggaran. Respons instansi harus faktual dan menjaga privasi. |
| SKD26-SET01-TWK-018 | Ketahanan pangan; gangguan pasokan beras karena jalur distribusi terputus | [UU 18/2012 tentang Pangan](https://peraturan.bpk.go.id/Details/39100/uu-no-18-tahun-2012) | Peraturan pangan mengalami perubahan, termasuk UU 6/2023 dan pencabutan sebagian ketentuan oleh UU 1/2023. Untuk klaim pasal, periksa naskah konsolidasi dan kewenangan sektoral. |
| SKD26-SET01-TWK-019 | Wawasan Nusantara; penduduk pulau kecil sulit menjangkau rumah sakit rujukan | [UUD 1945 Pasal 25A](https://peraturan.bpk.go.id/Download/92288/UUD45_SatuNaskah.pdf); [UU 17/2008 tentang Pelayaran](https://peraturan.bpk.go.id/Details/39060/uu-no-17-tahun-2008) bila soal membahas angkutan laut | Laut menghubungkan wilayah negara kepulauan. UU Pelayaran telah diubah, termasuk UU 66/2024; jangan dipakai bila skenario bukan tentang pelayaran. |
| SKD26-SET01-TWK-020 | Etika digital ASN; dokumen dengan data pribadi warga tersebar di grup publik | [UU 27/2022 tentang PDP](https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022); [UU 20/2023 tentang ASN](https://peraturan.bpk.go.id/Details/269470/uu-no-20-tahun-2023) | Jangan menyebarkan ulang data. Insiden dilaporkan melalui kanal keamanan dan kewenangan pengendali data. |
| SKD26-SET01-TWK-021 | Pelayanan publik non-diskriminatif; dua pemohon dengan syarat identik dan status sosial berbeda | [UU 25/2009 Pasal 4 huruf g](https://peraturan.bpk.go.id/Download/28077/UU%20Nomor%2025%20Tahun%202009.pdf) | Terapkan persamaan perlakuan/tidak diskriminatif. Status sosial bukan dasar keistimewaan atau perlakuan merugikan. |
| SKD26-SET01-TWK-022 | Profesionalisme/kompetensi; pegawai mengoperasikan aplikasi keuangan baru | [UU 20/2023 tentang ASN](https://peraturan.bpk.go.id/Details/269470/uu-no-20-tahun-2023) | Gunakan nilai dasar ASN terkait kompetensi dan pembelajaran. Jangan menerapkan sanksi disiplin PNS otomatis kepada PPPK/non-ASN. |
| SKD26-SET01-TWK-023 | Kolaborasi; dua unit membutuhkan satu kendaraan lapangan | [UU 20/2023 tentang ASN](https://peraturan.bpk.go.id/Details/269470/uu-no-20-tahun-2023) untuk nilai kolaboratif/orientasi pelayanan | Ini terutama soal koordinasi dan prioritas kebutuhan publik. Jangan mengklaim ada formula hukum universal untuk jadwal kendaraan; penggunaan aset mengikuti aturan internal yang sah. |
| SKD26-SET01-TWK-024 | Anti-radikalisme; unggahan ajakan menyerang kelompok tertentu | [UUD 1945 Pasal 28E(3) dan 28J](https://peraturan.bpk.go.id/Download/92288/UUD45_SatuNaskah.pdf); [UU 9/1998](https://peraturan.bpk.go.id/Details/45359/uu-no-9-tahun-1998) untuk pembedaan pendapat damai | Bedakan ancaman/ajakan kekerasan dari kritik dan pendapat damai. Jangan profiling berdasarkan agama, etnis, pakaian, identitas atau kritik politik. Tangani ancaman konkret melalui pihak berwenang, bukan main hakim sendiri. |
| SKD26-SET01-TWK-025 | Kelompok rentan; pendaftaran bantuan hanya melalui aplikasi, sedangkan lansia tidak punya ponsel pintar | [UU 25/2009 Pasal 4 huruf j](https://peraturan.bpk.go.id/Download/28077/UU%20Nomor%2025%20Tahun%202009.pdf); [UUD 1945 Pasal 28H(2)](https://peraturan.bpk.go.id/Download/92288/UUD45_SatuNaskah.pdf) | Sediakan akses layak tanpa menghapus verifikasi. Jangan menyamakan lansia dengan penyandang disabilitas otomatis. |
| SKD26-SET01-TWK-026 | Pembatasan hak; penutupan zona bahaya pasca-erupsi | [UUD 1945 Pasal 28J(2)](https://peraturan.bpk.go.id/Download/92288/UUD45_SatuNaskah.pdf); [UU 24/2007](https://peraturan.bpk.go.id/Details/39901/uu-no-24-tahun-2007); [PP 21/2008](https://peraturan.bpk.go.id/Details/4833/pp-no-21-tahun-2008) | Periksa dasar hukum, tujuan keselamatan, kewenangan, zona, durasi dan evaluasi. “Proporsional” adalah ukuran analisis editorial, bukan kutipan verbatim Pasal 28J. |
| SKD26-SET01-TWK-027 | Transparansi; dokumen realisasi anggaran memuat nama dan NIK penerima | [UU 14/2008 Pasal 2 dan 17](https://peraturan.bpk.go.id/Details/39047/uu-no-14-tahun-2008) | Buka informasi yang dapat dibuka dan lindungi data yang dikecualikan; gunakan uji konsekuensi. Jangan menganggap semua rincian anggaran rahasia atau semua data pribadi terbuka. |
| SKD26-SET01-TWK-028 | Lingkungan; proyek jalan melintasi kawasan lindung/sumber air | [UU 32/2009 Pasal 22 dan 26](https://peraturan.bpk.go.id/Details/38771/uu-no-32-tahun-2009) sebagaimana diubah oleh [UU 6/2023](https://peraturan.bpk.go.id/Details/246523/uu-no-6-tahun-2023) | Pasal 22 mengatur kewajiban AMDAL untuk kegiatan berdampak penting. Pasal 26 pascaperubahan secara khusus menyebut pelibatan masyarakat yang terkena dampak langsung; jangan menyatakan seluruh masyarakat tanpa batas adalah satu-satunya kelompok partisipasi. Periksa status kawasan, persetujuan lingkungan dan kewenangan. |
| SKD26-SET01-TWK-029 | Kebijakan berbasis bukti; dua laporan resmi berbeda jumlah penerima bantuan | [UU 30/2014 tentang Administrasi Pemerintahan](https://peraturan.bpk.go.id/Details/38695/uu-no-30-tahun-2014) | Periksa definisi, periode, metode, cakupan, sumber dan konsistensi. Angka terbesar atau laporan terbaru tidak otomatis benar. |
| SKD26-SET01-TWK-030 | Netralitas ASN; atasan meminta pegawai mengajak warga memilih calon saat pelayanan | [UU 20/2023 Pasal 9(2) dan 24(1)(d)](https://peraturan.bpk.go.id/Details/269470/uu-no-20-tahun-2023); [PP 94/2021](https://peraturan.bpk.go.id/Details/177031/pp-no-94-tahun-2021) untuk disiplin PNS | ASN wajib menjaga netralitas dan tidak menggunakan layanan/jabatan bagi kepentingan politik. PP 94/2021 khusus PNS; detail larangan kampanye dan sanksi harus dicocokkan dengan aturan pemilu/pilkada yang berlaku. |

## 4. Enam kelompok tema berulang Set 02–10

| Label topik | Jumlah | Sumber resmi untuk pengayaan | Batas pemeriksaan |
|---|---:|---|---|
| Empat Konsensus Dasar Negara | 54 | [UUD 1945](https://peraturan.bpk.go.id/Download/92288/UUD45_SatuNaskah.pdf); [Putusan MK 100/PUU-XI/2013 — JDIH MPR](https://jdih.mpr.go.id/dokumen/view?id=411) | Bedakan kedudukan: Pancasila sebagai dasar/ideologi; UUD 1945 sebagai konstitusi; NKRI sebagai bentuk negara; Bhinneka Tunggal Ika sebagai semboyan. Jangan menyetarakan kedudukan hukum keempatnya. Putusan menjelaskan penggunaan “empat pilar” sebagai metode sosialisasi tidak berarti kedudukan hukumnya sama. |
| Bahasa Indonesia – Kata baku | 18 | [KBBI VI Daring — Badan Bahasa](https://kbbi.kemendikdasmen.go.id/Beranda/Index) | Gunakan entri/makna yang berlaku pada saat soal diperiksa. KBBI dimutakhirkan dua kali setahun; jangan mengunci jawaban berdasarkan ingatan atau sumber sekunder. |
| Bahasa Indonesia – Kaidah EYD | 36 | [EYD Edisi V — Badan Bahasa](https://ejaan.kemendikdasmen.go.id/) | Gunakan pedoman resmi tentang ejaan, kapitalisasi, imbuhan/kata depan, tanda baca dan unsur serapan. Pisahkan kaidah dari preferensi gaya. |
| Nasionalisme | 54 | [Pembukaan UUD 1945](https://peraturan.bpk.go.id/Download/92288/UUD45_SatuNaskah.pdf); [UU 24/2009](https://peraturan.bpk.go.id/Details/38661/uu-no-24-tahun-2009) bila terkait simbol/bahasa; [UU 23/2019](https://peraturan.bpk.go.id/Details/123685/uu-no-23-tahun-2019) bila terkait bela negara | Pilih rujukan menurut fakta. Jangan menyamakan nasionalisme dengan penolakan membabi buta terhadap kerja sama luar negeri atau budaya daerah. |
| Integritas | 54 | [UU 20/2023](https://peraturan.bpk.go.id/Details/269470/uu-no-20-tahun-2023); [UU 30/2014](https://peraturan.bpk.go.id/Details/38695/uu-no-30-tahun-2014); [PP 94/2021](https://peraturan.bpk.go.id/Details/177031/pp-no-94-tahun-2021) untuk PNS | Pilih aturan menurut konteks: konflik kepentingan, akuntabilitas, etika atau disiplin. PP 94/2021 tidak boleh digeneralisasi untuk semua pegawai. |
| Bela Negara | 54 | [UUD 1945 Pasal 27(3), 30(1)](https://peraturan.bpk.go.id/Download/92288/UUD45_SatuNaskah.pdf); [UU 23/2019](https://peraturan.bpk.go.id/Details/123685/uu-no-23-tahun-2019); [UU 24/2007](https://peraturan.bpk.go.id/Details/39901/uu-no-24-tahun-2007) untuk kesiapsiagaan | Kontribusi dilakukan sesuai kapasitas, hukum dan keselamatan. Jangan mengarahkan peserta bertindak sebagai aparat, melakukan konfrontasi atau menyebarkan informasi belum terverifikasi. |

## 5. Referensi resmi lintas tema

- [UUD 1945 — satu naskah, JDIH BPK](https://peraturan.bpk.go.id/Download/92288/UUD45_SatuNaskah.pdf)
- [UU 20/2023 tentang ASN — JDIH BPK](https://peraturan.bpk.go.id/Details/269470/uu-no-20-tahun-2023)
- [UU 25/2009 tentang Pelayanan Publik — JDIH BPK](https://peraturan.bpk.go.id/Download/28077/UU%20Nomor%2025%20Tahun%202009.pdf)
- [UU 27/2022 tentang Pelindungan Data Pribadi — JDIH BPK](https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022)
- [UU 14/2008 tentang Keterbukaan Informasi Publik — JDIH BPK](https://peraturan.bpk.go.id/Details/39047/uu-no-14-tahun-2008)
- [UU 30/2014 tentang Administrasi Pemerintahan — JDIH BPK](https://peraturan.bpk.go.id/Details/38695/uu-no-30-tahun-2014)
- [UU 32/2009 tentang PPLH — JDIH BPK](https://peraturan.bpk.go.id/Details/38771/uu-no-32-tahun-2009)
- [UU 24/2009 tentang Bendera, Bahasa, dan Lambang Negara — JDIH BPK](https://peraturan.bpk.go.id/Details/38661/uu-no-24-tahun-2009)
- [KepmenPANRB 674/2026 — JDIH PANRB](https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb674.pdf) untuk kerangka seleksi/SKD, bukan untuk menyebut soal orisinal ini sebagai soal pemerintah.

### Catatan koreksi fakta tanggal pada SKD26-SET01-TWK-015

Opsi A sebelumnya mencantumkan “Senin, 12 Januari 2027”. Hari yang benar untuk tanggal 12 Januari 2027 adalah **Selasa**. Opsi A dan penjelasan terkait telah dikoreksi pada sumber kanonis v3. Pemeriksaan ini merupakan koreksi fakta kalender, bukan perubahan kaidah EYD.

### Pembaruan pemeriksaan 12 Desember 2026

Catatan A–E per opsi telah ditambahkan ke seluruh 300 soal TWK kanonis pada Set 01–10. Ini adalah pembaruan editorial pada sumber v3, bukan validasi ahli independen. Tetap periksa ulang setiap alasan terhadap redaksi dan versi peraturan yang berlaku.

## 6. Batas validasi dan versi

1. Matriks mengikuti sumber kanonis v3 per 12 Desember 2026, bukan bank alternatif question-bank/batch-02.js.
2. Perubahan pada sumber JSON harus memicu pembacaan ulang ID, stem, opsi, jawaban, dan rujukan.
3. Untuk pasal, tanggal, tenggat atau kewenangan, periksa naskah peraturan terkini dan perubahannya pada tanggal penggunaan.
4. Peta sumber bukan audit substansi penuh. Reviewer tetap perlu memastikan satu opsi paling tepat, distraktor tidak ambigu, alasan sesuai setiap variasi, serta tidak ada klaim terlalu absolut.
5. Belajar SKD adalah materi latihan independen; tidak diterbitkan, disahkan atau didukung BKN/PANRB. Ketentuan seleksi peserta harus dirujuk ke pengumuman dan peraturan resmi pemerintah terbaru.


## Catatan koreksi kronologi — Hari Bela Negara (SKD26-SET09-TWK-025)

Pemeriksaan terhadap sumber pemerintah menemukan bahwa 19 Desember 1948 berkaitan dengan dimulainya Agresi Militer Belanda II dan mandat Soekarno-Hatta kepada Syafruddin Prawiranegara untuk membentuk pemerintahan darurat. Arsip ANRI membedakan mandat tersebut dari proses pembentukan/pengumuman PDRI di Sumatera Barat. Sebagian bahan sejarah pemerintah menguraikan tanggal rapat, pembentukan, dan pengumuman PDRI dengan penekanan yang berbeda. Karena soal hanya menanyakan tanggal Hari Bela Negara, penjelasan kanonis sekarang tidak menyamakan 19 Desember dengan tanggal pembentukan atau pengumuman PDRI.

Rujukan pemerintah:
- [Kementerian Pertahanan — Peringatan Hari Bela Negara 2017](https://www.kemhan.go.id/itjen/2017/12/22/kemenhan-ri-peringatan-hari-bela-negara-2017.html): mengaitkan peringatan 19 Desember dengan Agresi Militer Belanda II dan mandat darurat 19 Desember 1948.
- [ANRI — Pameran arsip perpindahan ibu kota](https://pemanfaatan.anri.go.id/pameran/detail/pameran-arsip-pindah-menuju-ibu-kota-nusantara): mencatat mandat 19 Desember 1948 kepada Syafruddin Prawiranegara.
- [ANRI/JDIH — Artikel sejarah mengenai Syafruddin Prawiranegara dan PDRI](https://jdih.anri.go.id/storage/artikel-hukums/February2024/JaDuUNmhOZ8suTzsIh0r.pdf): membedakan mandat 19 Desember dan pengumuman PDRI pada tahap berikutnya.
- [Kementerian Pertahanan — Majalah WIRA, “Kontribusi Syafruddin Prawiranegara dan Momen Hari Bela Negara”](https://www.kemhan.go.id/wp-content/uploads/2020/01/WIRA-MASTER-NOV-DES2019komplit.pdf): menguraikan proses pembentukan dan pengumuman PDRI setelah serangan 19 Desember.

Perubahan dibatasi pada ketepatan kronologi di penjelasan utama dan alasan opsi B. Kunci jawaban tetap B (19 Desember). Butir tetap berstatus draft dan wajib melalui review SME.


### Pemeriksaan fakta sejarah tambahan — PDRI dan Hari Kebangkitan Nasional

Dua redaksi pada sumber kanonis v3 diperjelas:

- `SKD26-SET05-TWK-014`: stem kini menanyakan pemimpin PDRI selama Agresi Militer Belanda II tanpa menyiratkan satu tanggal pembentukan. Penjelasan membedakan mandat Soekarno-Hatta pada 19 Desember 1948, rapat pembentukan di Halaban, dan proklamasi PDRI pada 22 Desember yang dicatat dalam artikel JDIH ANRI. Sebagian bahan pemerintah memakai 19 Desember sebagai tanggal simbolik/awal berdirinya PDRI dalam konteks Hari Bela Negara; untuk menghindari percampuran mandat, proses pembentukan, dan proklamasi, bank tidak menyederhanakan ketiganya menjadi satu peristiwa bertanggal sama.
- `SKD26-SET02-TWK-013`: stem diubah menjadi pertanyaan yang lebih sempit, yaitu organisasi yang tanggal berdirinya diperingati sebagai Hari Kebangkitan Nasional. Kunci tetap Budi Utomo dan tanggal 20 Mei 1908; klaim “organisasi modern pertama” tidak diperlukan untuk menjawab pertanyaan ini dan dihapus agar butir tidak bergantung pada generalisasi sejarah yang lebih luas.

Rujukan pemerintah:
- [ANRI/JDIH — artikel sejarah Syafruddin Prawiranegara dan PDRI](https://jdih.anri.go.id/storage/artikel-hukums/February2024/JaDuUNmhOZ8suTzsIh0r.pdf): menjelaskan mandat 19 Desember dan menyebut PDRI diproklamasikan di Halaban pada 22 Desember 1948.
- [ANRI — Pameran Arsip Pindah Menuju Ibu Kota Nusantara](https://pemanfaatan.anri.go.id/pameran/detail/pameran-arsip-pindah-menuju-ibu-kota-nusantara): mencatat mandat 19 Desember 1948 dan rapat pembentukan PDRI di Halaban.
- [Kemhan — Peringatan Hari Bela Negara 2017](https://www.kemhan.go.id/itjen/2017/12/22/kemenhan-ri-peringatan-hari-bela-negara-2017.html) dan [Kemhan — bahan peringatan 2016](https://www.kemhan.go.id/wp-content/uploads/2016/12/peringatan-bela-negara-2016.pdf): menjelaskan hubungan tanggal 19 Desember dengan mandat/keberadaan PDRI dan Hari Bela Negara.
- [Kemdikbud — Modul Sejarah Indonesia, Tema 7](https://emodul.kemdikbud.go.id/C-Sejarah-7/C-Sejarah-7.pdf): mengaitkan pendirian Budi Utomo pada 20 Mei 1908 dengan peringatan Hari Kebangkitan Nasional.

Perubahan hanya memperjelas fakta dan mempersempit redaksi. Kunci jawaban tetap B pada kedua soal. Keduanya tetap berstatus draft dan memerlukan review SME.


### Audit dasar hukum tambahan — layanan publik, konflik kepentingan, dan AMDAL (13 Desember 2026)

Tiga butir TWK diperjelas setelah pencocokan dengan naskah dan basis data peraturan pemerintah:

- **SKD26-SET01-TWK-006 (keseimbangan hak dan kewajiban layanan):** penjelasan tidak lagi mengaitkan persyaratan formulir secara longgar dengan Pasal 28J UUD 1945. Dasar yang lebih langsung ialah UU 25/2009 Pasal 4 huruf d (keseimbangan hak dan kewajiban), Pasal 19 angka 1 (kewajiban masyarakat memenuhi persyaratan standar pelayanan), dan Pasal 21 angka 2 (persyaratan sebagai komponen standar pelayanan). Rumusan menegaskan bahwa persyaratan harus benar-benar tercantum dalam standar pelayanan yang sah.
- **SKD26-SET01-TWK-012 (konflik kepentingan):** subjek soal diubah dari “pegawai” menjadi **Pejabat Pemerintahan** agar sesuai cakupan UU 30/2014 Pasal 42–43. Opsi kunci tetap D tetapi sekarang meminta hubungan keluarga diungkapkan kepada atasan dan penilaian dialihkan kepada atasan/pejabat lain sesuai mekanisme. Pasal 43 ayat (1) huruf b memasukkan hubungan kerabat/keluarga; ayat (2) mewajibkan pemberitahuan kepada atasan.
- **SKD26-SET01-TWK-028 (AMDAL):** opsi kunci tidak lagi menyiratkan seluruh proyek jalan otomatis wajib AMDAL. Pilihan D menyebut penapisan dampak dan AMDAL **jika diwajibkan**; penjelasan membedakan AMDAL untuk dampak penting dari standar UKL-UPL bagi kegiatan yang tidak berdampak penting. Pelibatan masyarakat yang terkena dampak langsung diatur dalam UU 32/2009 Pasal 26 sebagaimana diubah UU 6/2023.

Rujukan resmi pemerintah:
- [JDIH Kementerian Komunikasi dan Digital — UU 25/2009 tentang Pelayanan Publik](https://jdih.komdigi.go.id/produk_hukum/view/id/147/t/undangundang%20nomor%2025%20tahun%202009%20tanggal%2018%20juli%202009).
- [JDIH Kementerian Keuangan — UU 30/2014 tentang Administrasi Pemerintahan](https://jdih.kemenkeu.go.id/api/download/fulltext/2014/30TAHUN2014UU.htm).
- [JDIH Sekretariat Negara — UU 6/2023, perubahan ketentuan lingkungan hidup](https://jdih.setneg.go.id/api/hukumproduk/pdf?f=Salinan+UU+Nomor+6+Tahun+2023.pdf&fl=P19630&l=uploads).
- [JDIH BPK — UU 32/2009 tentang Perlindungan dan Pengelolaan Lingkungan Hidup; status mencatat perubahan oleh UU 6/2023](https://peraturan.bpk.go.id/Details/38771/uu-no-32-tahun-2009).

Kunci jawaban tetap B, D, dan D. Perubahan hanya mempersempit cakupan hukum dan memperjelas mekanisme. Status seluruh butir tetap **perlu tinjauan SME**; sumber pemerintah menjadi rujukan pemeriksaan, bukan pengganti validasi ahli.


### Audit regulasi terkini — Rupiah, Saber Pungli, TNI, ASN, UNCAC, dan Tipikor (13 Desember 2026)

- **SKD26-SET02-TWK-017 — penggunaan Rupiah:** stem dipersempit menjadi transaksi jual-beli lokal yang seluruhnya berlangsung di dalam wilayah Indonesia. Ini mencegah pengecualian transaksi perdagangan internasional disalahartikan sebagai larangan umum bagi transaksi lintas negara. Bank Indonesia menyatakan kewajiban Rupiah berlaku untuk transaksi tunai dan nontunai di wilayah NKRI, dengan pengecualian antara lain transaksi perdagangan internasional. PBI 17/3/PBI/2015 tercatat berlaku pada JDIH BPK; halaman resmi BI terakhir diperbarui 16 November 2026.
- **SKD26-SET05-TWK-020 — Saber Pungli:** pertanyaan tetap historis: Perpres 87/2016 memang membentuk Satgas Saber Pungli. Penjelasan sudah menyatakan secara eksplisit bahwa Perpres tersebut dicabut dan dinyatakan tidak berlaku oleh Perpres 49/2025 sejak 6 Mei 2025; jangan membaca butir sebagai klaim Satgas berdasarkan Perpres 87/2016 masih aktif.
- **SKD26-SET08-TWK-026 — TNI:** jawaban UU 34/2004 tetap benar sebagai undang-undang pokok TNI, tetapi harus selalu dibaca bersama perubahan melalui UU 3/2025 yang berlaku sejak 26 Maret 2025. Penjelasan dan opsi B telah mencantumkan perubahan ini.
- **SKD26-SET02-TWK-020 — UNCAC:** UU 7/2006 tetap berstatus berlaku pada JDIH BPK dan memang merupakan undang-undang pengesahan UNCAC 2003. Opsi UU 5/2014 kini diberi catatan bahwa undang-undang ASN tersebut telah dicabut dan digantikan UU 20/2023.
- **SKD26-SET01-TWK-030 / SKD26-SET04-TWK-019 — netralitas dan nilai dasar ASN:** UU 20/2023 masih berlaku, mencabut UU 5/2014; Pasal 9 ayat (2) mengatur kebebasan ASN dari pengaruh/intervensi golongan atau partai politik, Pasal 24 ayat (1) huruf d mewajibkan menjaga netralitas, dan Pasal 3 ayat (2) memuat tujuh nilai dasar BerAKHLAK.
- **SKD26-SET10-TWK-020 — pemerasan dalam jabatan:** UU 1/2023 tentang KUHP berlaku sejak 2 Januari 2026. Pada Pasal 622, daftar pencabutan sebagian atas UU Tipikor mencantumkan pasal-pasal tertentu (antara lain Pasal 2 ayat (1), Pasal 3, Pasal 5, Pasal 11, dan Pasal 13); Pasal 12 huruf e yang menjadi rujukan soal ini tidak tercantum dalam daftar pencabutan tersebut. Butir tetap memakai rumusan “dapat memenuhi unsur” dan menegaskan bahwa penetapan bergantung pada fakta serta unsur yang terbukti.

Rujukan resmi pemerintah:
- [Bank Indonesia — PBI 17/3/PBI/2015, ringkasan kewajiban Rupiah dan pengecualian transaksi internasional](https://www.bi.go.id/id/publikasi/peraturan/Pages/pbi_170315.aspx) (halaman terakhir diperbarui 16 November 2026).
- [JDIH BPK — Perpres 49/2025, pencabutan Perpres 87/2016](https://peraturan.bpk.go.id/Details/320204/perpres-no-49-tahun-2025).
- [JDIH BPK — UU 3/2025, perubahan UU 34/2004 tentang TNI](https://peraturan.bpk.go.id/Details/319166/uu-no-3-tahun-2025).
- [JDIH BPK — UU 20/2023 tentang ASN](https://peraturan.bpk.go.id/Details/269470/uu-no-20-tahun-2023).
- [JDIH BPK — UU 7/2006 pengesahan UNCAC](https://peraturan.bpk.go.id/Details/40161/uu-no-7-tahun-2006).
- [JDIH BPK — UU 1/2023 tentang KUHP, tanggal berlaku dan daftar pencabutan sebagian](https://peraturan.bpk.go.id/Details/234935/uu-no-1-tahun-2023).

Setiap pernyataan hukum di atas dibatasi pada ruang lingkup rujukan resmi yang disebutkan. Peraturan dapat berubah; gunakan naskah dan status JDIH pemerintah yang berlaku saat materi dipakai. Semua butir tetap berstatus draf dan memerlukan review SME.


### Pembaruan rujukan gratifikasi — PerKPK 1/2026 dan SE KPK 2/2026

**SKD26-SET02-TWK-019** kini menjelaskan batas pelaporan secara lengkap: Pasal 12C ayat (2) UU 31/1999 sebagaimana diubah UU 20/2001 menetapkan paling lambat 30 hari kerja sejak tanggal penerimaan. Rujukan teknis saat ini mencakup PerKPK 1/2026 (perubahan atas PerKPK 2/2019), sedangkan Surat Edaran KPK 2/2026 kembali menegaskan periode 30 hari kerja dan arahan pencegahan/pengendalian gratifikasi menjelang hari raya. Kunci A tidak berubah.

Rujukan resmi:
- [JDIH KPK — PerKPK 1 Tahun 2026 tentang perubahan aturan pelaporan gratifikasi](https://jdih.kpk.go.id/produk-hukum/80125).
- [KPK — Surat Edaran KPK Nomor 2 Tahun 2026 tentang pencegahan korupsi dan pengendalian gratifikasi terkait hari raya](https://cms.kpk.go.id/storage/9387/Surat-Edaran-KPK-No.-2-Tahun-2026-Pencegahan-Korupsi-dan-Pengendalian-Gratifikasi-terkait-Hari-Raya.pdf).
- [UU 31/1999 jo. UU 20/2001 — dasar hukum Pasal 12B dan 12C](https://peraturan.bpk.go.id/Details/45350/uu-no-31-tahun-1999).

Catatan: SE KPK merupakan pedoman/imbauan administratif; dasar tenggat 30 hari kerja dalam soal tetap berasal dari UU Tipikor Pasal 12C ayat (2). Status regulasi harus dicek kembali melalui JDIH pemerintah saat materi digunakan.


### Audit bahasa negara dan lambang negara — Perpres 63/2019 dan KUHP (13 Desember 2026)

- **SKD26-SET08-TWK-018 — bahasa dalam komunikasi resmi:** stem kini menyebut komunikasi resmi instansi pemerintah dengan perwakilan lembaga pemerintah asing. Perpres 63/2019 Pasal 28 mewajibkan Bahasa Indonesia dalam komunikasi resmi di lingkungan kerja pemerintah/swasta, termasuk antarinstansi; Pasal 29 membolehkan penerjemah untuk komunikasi resmi dengan lembaga internasional atau lembaga negara asing. Kunci A tetap menggunakan Bahasa Indonesia dan menyediakan penerjemah.
- **SKD26-SET05-TWK-018 — penghormatan Lambang Negara:** penjelasan kini menunjuk UU 24/2009 Pasal 57 huruf a secara spesifik dan menegaskan unsur maksud serta konteks; tidak semua kritik atau penggunaan gambar otomatis merupakan pelanggaran. JDIH BPK mencatat Pasal 66–71 UU 24/2009 dicabut sebagian oleh KUHP. Untuk pemetaan ketentuan pidana, Pasal 622 ayat (13) huruf c UU 1/2023 mengalihkan rujukan lama Pasal 68 UU 24/2009 ke Pasal 236 KUHP; jangan memakai angka ancaman pidana lama dari Pasal 68/69 UU 24/2009. KUHP berlaku sejak 2 Januari 2026. Kunci D tetap respons tidak menyebarkan konten yang jelas merendahkan dan mengingatkan dengan proporsional.

Rujukan resmi:
- [Perpres 63/2019 — JDIH BPK, naskah lengkap](https://peraturan.bpk.go.id/Download/112437/Perpres%20Nomor%2063%20Tahun%202019.pdf): Pasal 28–29.
- [UU 24/2009 — JDIH BPK, status dan putusan uji materi](https://peraturan.bpk.go.id/Details/38661/uu-no-24-tahun-2009): status berlaku dengan pencabutan sebagian Pasal 66–71; putusan MK atas Pasal 57 huruf d dan Pasal 69 huruf c.
- [UU 24/2009 — naskah lengkap, Pasal 57 huruf a](https://peraturan.bpk.go.id/Download/27970/UU%20Nomor%2024%20Tahun%202009.pdf).
- [UU 1/2023 — KUHP, Pasal 236 dan Pasal 622 ayat (13) huruf c](https://peraturan.bpk.go.id/Download/287456/UU%20Nomor%201%20Tahun%202023.pdf).

Perubahan ini membatasi klaim pada bunyi pasal dan rujukan yang berlaku; kunci jawaban tidak berubah. Tetap perlu penilaian SME atas kesesuaian konteks soal.

### Klarifikasi tenggat pelaporan UPG — SKD26-SET01-TWK-013, SET06-TWK-020, SET09-TWK-024 (15 Desember 2026)

Pemeriksaan ulang membedakan tiga tenggat yang sering tercampur:

- **Penerima → UPG:** paling lama 10 hari kerja sejak gratifikasi diterima, berdasarkan PerKPK 2/2019 Pasal 3 ayat (1) huruf a.
- **Penerima → KPK langsung:** paling lama 30 hari kerja sejak gratifikasi diterima, berdasarkan PerKPK 2/2019 Pasal 3 ayat (1) huruf b dan UU Tipikor Pasal 12C ayat (2).
- **UPG → KPK:** UPG meneruskan laporan paling lama 10 hari kerja sejak laporan diterima, berdasarkan PerKPK 2/2019 Pasal 3 ayat (2).

PerKPK 1/2026 berlaku sejak diundangkan 20 Januari 2026 dan mengubah sejumlah pasal PerKPK 2/2019, tetapi **tidak mengubah Pasal 3** yang mengatur tenggat di atas. Perubahan 2026 memperbarui, antara lain, tugas UPG pada Pasal 27. Karena itu, penjelasan SET01-TWK-013, SET06-TWK-020, dan SET09-TWK-024 diperbaiki untuk mengutip Pasal 3 secara tepat; jangan menyatakan bahwa batas 10 hari berasal dari PerKPK 1/2026 atau bahwa 10 hari menggantikan tenggat 30 hari dalam UU Tipikor.

Rujukan primer perubahan 2026: [JDIH KPK — PerKPK 1/2026](https://jdih.kpk.go.id/produk-hukum/80125) dan [naskah resmi PDF KPK](https://cms.kpk.go.id/storage/9222/Peraturan-KPK-Nomor-1-Tahun-2026-tentang-Perubahan-atas-Peraturan-KPK-Nomor-2-Tahun-2019-tentang-Pelaporan-Grat.pdf). Naskah dasar 2019: [Peraturan KPK 2/2019 — Peraturan.go.id](https://peraturan.go.id/id/peraturan-kpk-no-2-tahun-2019).

### Koreksi framing anti-kekerasan — SKD26-SET02-TWK-030 (15 Desember 2026)

Stem lama menyebut konten yang “mempertentangkan Pancasila dengan agama”. Frasa itu terlalu luas dan dapat mencakup diskusi teologis, kritik damai, atau perbedaan pendapat yang sah. Butir ini telah ditulis ulang agar secara eksplisit menguji respons terhadap **ajakan menyerang kelompok warga**. Kunci tetap B, tetapi opsi dan penjelasan A–E diperbarui: menolak ajakan kekerasan, menjaga bukti, tidak memperluas penyebaran, dan melapor melalui kanal resmi. Penjelasan juga menyatakan bahwa kritik damai atau diskusi Pancasila-agama tidak otomatis merupakan ancaman. Perubahan diterapkan pada sumber kanonis dan runtime, dengan regression test khusus.

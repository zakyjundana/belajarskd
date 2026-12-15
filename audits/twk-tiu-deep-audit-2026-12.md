# Audit mendalam kunci jawaban TWK & TIU

**Tanggal audit:** 12 Desember 2026  
**Branch:** `content/bank-v3-prompt-diversity`  
**Status bank:** `draft_requires_SME_review` — belum siap dinyatakan final.

> **Catatan rekonsiliasi (14 Des 2026):** dokumen ini ditulis untuk PR #36. Setelah digabung ke PR #37, bank compact berisi 1.100 butir (deret/figural ikut sebagai pool tetap), dan untuk 14 field yang diubah kedua PR dipakai teks #37. Rincian: `question-bank/PR36_PR37_RECONCILIATION.md`.

## Cakupan dan metode

- Membaca ulang seluruh 300 butir TWK dan 350 butir TIU pada sumber bank v3.
- TWK: mencocokkan huruf kunci dengan opsi, substansi pembahasan, rujukan pasal/undang-undang yang disebut, dan perkembangan peraturan resmi yang relevan.
- TIU: menilai konsistensi premis–kesimpulan untuk soal verbal/logika, menelusuri pola deret/figural/matriks, serta menghitung ulang soal numerik.
- Memeriksa hasil turunan website: sumber kanonis dan `data/bank.json` kini sama-sama memuat 1.100 soal; 70 soal deret/figural telah dimasukkan ke pool tetap dan generator dinamis tetap tersedia.

## Hasil TIU

**Tidak ditemukan ketidaksesuaian kunci pada 350 butir yang diperiksa.** Perhitungan ulang otomatis dilakukan terhadap 190 soal numerik:

| Tipe hitung | Soal diperiksa | Selisih kunci vs hasil hitung |
|---|---:|---:|
| Persentase | 60 | 0 |
| Perbandingan | 50 | 0 |
| Kecepatan kerja | 40 | 0 |
| Interpretasi data | 40 | 0 |
| **Total** | **190** | **0** |

Soal verbal/silogisme, kecukupan data, penalaran analitis, pola arah, pergeseran posisi, pertambahan simbol, dan matriks juga ditelaah. Kunci-kunci yang diperiksa konsisten dengan premis dan pola yang dijelaskan. Catatan mutu: beberapa deret numerik sederhana dapat memiliki pola alternatif jika tidak dibatasi; penjelasan sebaiknya selalu menyatakan pola yang dimaksud dan menghindari klaim bahwa hanya satu pola matematika mungkin secara mutlak.

## Hasil TWK dan koreksi yang diterapkan

Tidak ada kunci yang diubah pada butir-butir yang disentuh. Lima belas butir diperbaiki pada fakta, redaksi, atau ketepatan dasar hukum/pembahasan:

| ID | Koreksi |
|---|---|
| `SKD26-SET01-TWK-006` | Dasar kewajiban pengguna layanan diarahkan ke UU 25/2009 Pasal 19, bukan mengandalkan UUD 1945 Pasal 28J(1) untuk kewajiban formulir. |
| `SKD26-SET01-TWK-010`, `SKD26-SET03-TWK-016` | Rujukan pengadaan produk dalam negeri diperbarui dengan Perpres 46/2025, khususnya Pasal 19; tidak menyiratkan harga berapa pun boleh dibayar. |
| `SKD26-SET01-TWK-013` | Pelaporan gratifikasi dibedakan: melalui UPG paling lambat 10 hari kerja; langsung ke KPK paling lambat 30 hari kerja. Ditambahkan PerKPK 1/2026 sebagai perubahan PerKPK 2/2019. |
| `SKD26-SET01-TWK-015` | Hari pada opsi A diselaraskan menjadi Selasa, 12 Januari 2027; tanggal tersebut memang hari Selasa. |
| `SKD26-SET01-TWK-027` | Redaksi keterbukaan informasi dibuat lebih presisi: lakukan uji konsekuensi, buka bagian yang terbuka, samarkan hanya informasi yang benar-benar dikecualikan; nama penerima tidak otomatis selalu rahasia. |
| `SKD26-SET02-TWK-002` | Kata “berturut-turut” dihapus dari penjelasan Pasal 7 UUD 1945 karena tidak tercantum dalam rumusan pasalnya. |
| `SKD26-SET02-TWK-017` | Skenario transaksi rupiah diperjelas sebagai transaksi domestik; UU 7/2011 Pasal 21(2)(c) mengecualikan perdagangan internasional. |
| `SKD26-SET05-TWK-018` | Unsur maksud merendahkan kehormatan lambang negara dimasukkan agar selaras dengan UU 24/2009 Pasal 57(a). |
| `SKD26-SET06-TWK-020` | Nomenklatur Unit Pengendalian Gratifikasi dan aturan terbaru PerKPK 1/2026 dicantumkan. |
| `SKD26-SET06-TWK-025` | Pembahasan diganti: UU 23/2019 memang mengatur Pengelolaan Sumber Daya Nasional untuk Pertahanan Negara, termasuk Komponen Cadangan. |
| `SKD26-SET07-TWK-019` | Rujukan UU KPK diperjelas sebagai UU 30/2002 yang telah diubah, antara lain, dengan UU 19/2019. |
| `SKD26-SET08-TWK-019` | Definisi nepotisme diperbaiki; pembahasan lama justru menjelaskan kolusi. |
| `SKD26-SET08-TWK-026` | Status UU 34/2004 diperbarui dengan perubahan melalui UU 3/2025. |
| `SKD26-SET10-TWK-020` | Pembahasan pemerasan merujuk Pasal 12 huruf e UU Tipikor dan menambahkan catatan KUHP Nasional yang berlaku 2 Januari 2026. |

### Catatan hukum yang perlu diperhatikan

- **Gratifikasi:** PerKPK 1/2026 adalah perubahan atas PerKPK 2/2019. UU Tipikor Pasal 12B/12C tetap menjadi dasar penting untuk substansi gratifikasi dan batas pelaporan. Pasal 622 ayat (1) huruf l UU 1/2023 mencabut Pasal 2 ayat (1), Pasal 3, Pasal 5, Pasal 11, dan Pasal 13 UU Tipikor—bukan Pasal 12B/12C atau Pasal 12 huruf e.
- **Pengadaan:** Perpres 46/2025 adalah perubahan kedua atas Perpres 16/2018 dan mulai berlaku 30 April 2025. Pasal 19 mengarahkan penggunaan Produk Dalam Negeri dengan penyesuaian kemampuan industri dalam negeri.
- **TNI:** UU 34/2004 telah diubah dengan UU 3/2025.
- **Mata uang:** UU 7/2011 Pasal 21 mewajibkan Rupiah untuk transaksi dalam wilayah NKRI, dengan pengecualian termasuk perdagangan internasional.
- **Lambang negara:** UU 24/2009 Pasal 57(a) mensyaratkan maksud menodai, menghina, atau merendahkan kehormatan; larangan ini tidak boleh diperluas secara serampangan ke semua penggunaan kreatif atau kritik.
- **Keterbukaan informasi:** UU 14/2008 Pasal 17 mengatur pengecualian terkait rahasia pribadi; penghitaman bagian dokumen harus mengikuti uji konsekuensi dan dasar pengecualian, bukan asumsi bahwa semua nama penerima selalu tertutup.

## Referensi resmi utama

1. [UU 25/2009 tentang Pelayanan Publik](https://peraturan.bpk.go.id/Download/28077/UU%20Nomor%2025%20Tahun%202009.pdf) — Pasal 19.
2. [PerKPK 1/2026](https://jdih.kpk.go.id/produk-hukum/80125) — perubahan aturan pelaporan gratifikasi.
3. [UU 1/2023 tentang KUHP](https://peraturan.bpk.go.id/Details/234935/uu-no-1-tahun-2023) dan [UU 1/2026 tentang Penyesuaian Pidana](https://peraturan.bpk.go.id/Details/337869/uu-no-1-tahun-2026).
4. [Perpres 46/2025](https://peraturan.bpk.go.id/Details/318647/perpres-no-46-tahun-2025) — perubahan kedua aturan pengadaan.
5. [UU 7/2011 tentang Mata Uang](https://peraturan.bpk.go.id/Download/28597/UU%207%20Tahun%202011.pdf).
6. [UU 24/2009 tentang Bendera, Bahasa, dan Lambang Negara](https://peraturan.bpk.go.id/Details/38661/uu-no-24-tahun-2009).
7. [UU 23/2019 tentang Pengelolaan Sumber Daya Nasional untuk Pertahanan Negara](https://peraturan.bpk.go.id/Details/123685/uu-no-23-tahun-2019) — periksa tautan dokumen resmi melalui JDIH BPK bila URL unduhan berubah.
8. [UU 28/1999 tentang Penyelenggara Negara yang Bersih dan Bebas KKN](https://peraturan.bpk.go.id/Download/33845/UU%20Nomor%2028%20Tahun%201999.pdf).
9. [UU 3/2025 tentang perubahan UU TNI](https://peraturan.bpk.go.id/Details/319166/uu-no-3-tahun-2025).
10. [UU 14/2008 tentang Keterbukaan Informasi Publik](https://peraturan.bpk.go.id/Details/39047/uu-no-14-tahun-2008).

## Status dan batasan

- Data sumber: 1.100 soal; distribusi TWK 300, TIU 350, TKP 450.
- Data compact website: 1.100 soal (TWK 300, TIU 350, TKP 450); 70 soal deret/figural termasuk dalam pool tetap.
- `data/bank.json` sudah diregenerasi dari sumber setelah koreksi TWK agar importer website menerima redaksi dan pembahasan terbaru.
- Status tetap `draft_requires_SME_review`. Audit ini bukan pengganti review akhir oleh ahli hukum tata negara/administrasi/antikorupsi, ahli materi TWK, dan reviewer psikometri. Sebelum rilis luas, reviewer tetap perlu memastikan tiap opsi tidak ambigu, seluruh pengecualian dan perubahan peraturan sudah tertangani, serta kualitas tingkat kesulitan sesuai kisi-kisi resmi.


## Status pemeriksaan penjelasan — 14 Desember 2026

- Penjelasan opsi A–E tersedia untuk seluruh 650 item objektif (TWK 300, TIU 350), tetapi masih membutuhkan editorial review per item atas kecocokan jawaban benar, logika distraktor, fakta/hukum, hitungan, dan ambiguitas.
- Audit terdahulu mencatat 350 TIU ditelaah, termasuk 190 item numerik yang dihitung ulang tanpa selisih kunci pada saat itu. Temuan ini adalah hasil audit sebelumnya, bukan bukti bahwa seluruh redaksi pembahasan terbaru telah melewati review manusia final.
- Urutan kerja editorial berikutnya: TWK (dasar hukum dan ketepatan klaim), TIU numerik (hitung ulang independen), TIU verbal/analitis/figural (premis dan pola), lalu uji satu-kunci dan kualitas setiap distraktor.
- Jangan mengubah kunci hanya untuk membuat penjelasan lebih sederhana. Catat ID, klaim bermasalah, sumber resmi yang mendukung, perubahan, dan tes regresi.
- Status review manusia independen tetap belum selesai. Soal dan pembahasan tetap draf latihan Belajar SKD, bukan materi resmi BKN/PANRB.


## Koreksi status runtime — 15 Desember 2026

Catatan awal audit yang menyebut 1.030 soal di compact bank dan 70 soal deret/figural dilewati converter adalah **snapshot sebelum penyelarasan PR #37** dan sudah tidak berlaku. Pada branch audit terbaru:

- Sumber kanonis: 1.100 soal (TWK 300 / TIU 350 / TKP 450).
- Compact runtime: 1.100 soal dengan distribusi yang sama.
- 70 item deret/figural kini hadir sebagai pool tetap (`der`, `fse`, `fma`); generator dinamis tetap aktif.
- Audit alignment: 1.100/1.100; tidak ada item kanonis yang hilang.
- TWK: 300 item dengan lima penjelasan opsi A–E pada sumber dan runtime (1.500 catatan). Statusnya tetap draft editorial dan perlu review manusia.
- TIU: 350 item dengan lima penjelasan opsi A–E pada sumber dan runtime (1.750 catatan). Statusnya tetap draft editorial dan perlu review manusia.
- CI terbaru: 203 tes lulus, 0 gagal. Ini memverifikasi struktur, konsistensi, dan konversi, bukan sertifikasi kebenaran hukum atau kualitas psikometrik.

Tidak ada kunci TWK/TIU yang diubah oleh koreksi dokumentasi ini. Status bank tetap `draft_requires_SME_review`.

### Klarifikasi tenggat pelaporan UPG — SKD26-SET01-TWK-013, SET06-TWK-020, SET09-TWK-024 (15 Desember 2026)

Pemeriksaan ulang membedakan tiga tenggat yang sering tercampur:

- **Penerima → UPG:** paling lama 10 hari kerja sejak gratifikasi diterima, berdasarkan PerKPK 2/2019 Pasal 3 ayat (1) huruf a.
- **Penerima → KPK langsung:** paling lama 30 hari kerja sejak gratifikasi diterima, berdasarkan PerKPK 2/2019 Pasal 3 ayat (1) huruf b dan UU Tipikor Pasal 12C ayat (2).
- **UPG → KPK:** UPG meneruskan laporan paling lama 10 hari kerja sejak laporan diterima, berdasarkan PerKPK 2/2019 Pasal 3 ayat (2).

PerKPK 1/2026 berlaku sejak diundangkan 20 Januari 2026 dan mengubah sejumlah pasal PerKPK 2/2019, tetapi **tidak mengubah Pasal 3** yang mengatur tenggat di atas. Perubahan 2026 memperbarui, antara lain, tugas UPG pada Pasal 27. Karena itu, penjelasan SET01-TWK-013, SET06-TWK-020, dan SET09-TWK-024 diperbaiki untuk mengutip Pasal 3 secara tepat; jangan menyatakan bahwa batas 10 hari berasal dari PerKPK 1/2026 atau bahwa 10 hari menggantikan tenggat 30 hari dalam UU Tipikor.

Rujukan primer perubahan 2026: [JDIH KPK — PerKPK 1/2026](https://jdih.kpk.go.id/produk-hukum/80125) dan [naskah resmi PDF KPK](https://cms.kpk.go.id/storage/9222/Peraturan-KPK-Nomor-1-Tahun-2026-tentang-Perubahan-atas-Peraturan-KPK-Nomor-2-Tahun-2019-tentang-Pelaporan-Grat.pdf). Naskah dasar 2019: [Peraturan KPK 2/2019 — Peraturan.go.id](https://peraturan.go.id/id/peraturan-kpk-no-2-tahun-2019).

### Koreksi framing anti-kekerasan — SKD26-SET02-TWK-030 (15 Desember 2026)

Stem lama menyebut konten yang “mempertentangkan Pancasila dengan agama”. Frasa itu terlalu luas dan dapat mencakup diskusi teologis, kritik damai, atau perbedaan pendapat yang sah. Butir ini telah ditulis ulang agar secara eksplisit menguji respons terhadap **ajakan menyerang kelompok warga**. Kunci tetap B, tetapi opsi dan penjelasan A–E diperbarui: menolak ajakan kekerasan, menjaga bukti, tidak memperluas penyebaran, dan melapor melalui kanal resmi. Penjelasan juga menyatakan bahwa kritik damai atau diskusi Pancasila-agama tidak otomatis merupakan ancaman. Perubahan diterapkan pada sumber kanonis dan runtime, dengan regression test khusus.

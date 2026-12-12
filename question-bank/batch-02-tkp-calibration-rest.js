/* Substantive editorial calibration for the remaining 18 Batch 02 TKP archetypes.
   Option-to-score mapping is keyed by each option's original score, not its displayed order.
   This sidecar follows option shuffling and is not an official BKN key or expert certification. */
(function applyRemainingTkpCalibration18() {
  const definitions = {
  "TKP-001": {
    "topic": "Pelayanan publik",
    "optionsByOldScore": {
      "1": {
        "expected": "Menutup loket sampai sistem pulih tanpa memberi informasi lanjutan.",
        "score": 2,
        "explanation": "Menutup loket tanpa memberi informasi menghentikan layanan dan membuat warga kehilangan kepastian. Jika sistem tidak dapat dipakai, setidaknya perlu penjelasan dan alternatif yang aman."
      },
      "2": {
        "expected": "Mendahulukan pemohon yang dikenal agar keluhan cepat reda.",
        "score": 1,
        "explanation": "Mendahulukan kenalan merupakan favoritisme karena urutan ditentukan hubungan pribadi, bukan urgensi atau kriteria layanan yang sah. Tindakan itu merusak keadilan dan kepercayaan warga."
      },
      "3": {
        "expected": "Menjelaskan gangguan dan meminta pemohon kembali setelah sistem pulih, tetapi belum memeriksa urgensi atau menawarkan kanal alternatif.",
        "score": 3,
        "explanation": "Meminta semua pemohon kembali setelah sistem pulih memberi langkah sederhana, tetapi mengabaikan urgensi dan belum memeriksa pilihan layanan alternatif yang masih mungkin."
      },
      "4": {
        "expected": "Menjelaskan gangguan, menyampaikan perkiraan pemulihan yang sudah diverifikasi, dan memberi pembaruan berkala, tetapi belum membuka pencatatan antrean manual atau jalur prioritas.",
        "score": 4,
        "explanation": "Menyampaikan gangguan, perkiraan pemulihan yang terverifikasi, dan pembaruan berkala membantu warga merencanakan langkah. Namun opsi ini belum menyediakan pencatatan manual atau prioritas untuk kebutuhan mendesak."
      },
      "5": {
        "expected": "Menjelaskan gangguan, membuka antrean manual yang tercatat, memprioritaskan kebutuhan mendesak sesuai aturan, dan memberi pembaruan berkala.",
        "score": 5,
        "explanation": "Menjelaskan gangguan, menjaga catatan antrean, memprioritaskan kebutuhan mendesak berdasarkan aturan, dan memberi pembaruan menjaga layanan tetap adil serta akuntabel."
      }
    }
  },
  "TKP-002": {
    "topic": "Integritas",
    "optionsByOldScore": {
      "1": {
        "expected": "Menghapus data pendukung yang menunjukkan selisih.",
        "score": 2,
        "explanation": "Menghapus data pendukung menyembunyikan bukti selisih dan melemahkan akuntabilitas, meskipun tidak secara langsung memperbaiki angka pada laporan."
      },
      "2": {
        "expected": "Menyampaikan keberatan kepada atasan dan meminta pelaporan memakai data sebenarnya, tetapi belum menyiapkan analisis penyebab atau usulan perbaikan.",
        "score": 4,
        "explanation": "Menolak perubahan dan meminta laporan memakai data sebenarnya menjaga integritas, tetapi belum menambahkan analisis penyebab atau rencana perbaikan untuk menjawab target yang tidak tercapai."
      },
      "3": {
        "expected": "Meminta arahan tentang cara melaporkan selisih target, tetapi belum secara tegas menolak permintaan untuk mengubah angka.",
        "score": 3,
        "explanation": "Meminta arahan tentang cara melaporkan selisih menunjukkan upaya mencari prosedur, tetapi belum tegas menolak manipulasi atau memastikan angka tetap benar."
      },
      "4": {
        "expected": "Mengubah angka sedikit agar tidak terlalu terlihat.",
        "score": 1,
        "explanation": "Mengubah angka dengan sengaja agar selisih tidak terlihat merupakan pemalsuan data dan dapat menyesatkan pengambilan keputusan. Ini merupakan tindakan paling merusak integritas."
      },
      "5": {
        "expected": "Menolak perubahan yang tidak berdasar, menyajikan data sebenarnya, dan menawarkan analisis penyebab serta rencana perbaikan.",
        "score": 5,
        "explanation": "Menolak permintaan yang tidak berdasar, menyajikan angka sebenarnya, serta menyiapkan analisis penyebab dan rencana perbaikan menggabungkan kejujuran dengan penyelesaian masalah."
      }
    }
  },
  "TKP-004": {
    "topic": "Adaptasi teknologi",
    "optionsByOldScore": {
      "1": {
        "expected": "Menyalahkan aplikasi di depan pengguna tanpa mengumpulkan bukti.",
        "score": 1,
        "explanation": "Menyalahkan aplikasi di depan pengguna tanpa bukti tidak menyelesaikan kendala, mengurangi kepercayaan, dan mengabaikan kewajiban mencari penyebab secara profesional."
      },
      "2": {
        "expected": "Meminta rekan mengerjakan semua transaksi digital untuk selamanya.",
        "score": 2,
        "explanation": "Menyerahkan seluruh transaksi digital kepada rekan secara permanen menciptakan ketergantungan dan tidak membangun kompetensi yang diperlukan dalam pekerjaan."
      },
      "3": {
        "expected": "Tetap memakai cara lama tanpa memberi tahu pengelola sistem.",
        "score": 3,
        "explanation": "Tetap memakai cara lama tanpa memberi tahu pengelola sistem menghambat transisi, menyembunyikan hambatan, dan dapat membuat layanan tidak konsisten."
      },
      "4": {
        "expected": "Mempelajari panduan resmi dan menunggu pelatihan praktik untuk fitur yang belum dipahami, tetapi belum mencoba di lingkungan uji.",
        "score": 4,
        "explanation": "Mempelajari panduan resmi dan menunggu pelatihan praktik untuk fitur yang belum dipahami lebih aman daripada mencoba tanpa arahan, tetapi belum menguji fitur yang sudah dapat dipelajari secara mandiri."
      },
      "5": {
        "expected": "Mempelajari panduan, mencoba pada lingkungan uji, berbagi temuan dengan tim, dan meminta pendampingan untuk kendala yang belum terpecahkan.",
        "score": 5,
        "explanation": "Mempelajari panduan, berlatih di lingkungan uji, berbagi temuan, dan meminta pendampingan untuk kendala yang tersisa menunjukkan adaptasi aktif sekaligus membantu tim bertransisi dengan aman."
      }
    }
  },
  "TKP-005": {
    "topic": "Orientasi hasil",
    "optionsByOldScore": {
      "1": {
        "expected": "Meminta target dihapus tanpa menyampaikan analisis kapasitas.",
        "score": 2,
        "explanation": "Meminta target dihapus tanpa analisis kapasitas atau alternatif perbaikan belum menunjukkan tanggung jawab untuk menyusun cara mencapai hasil dengan sumber daya yang tersedia."
      },
      "2": {
        "expected": "Menyusun daftar pekerjaan tertunda dan meminta penyesuaian target, tetapi belum menyertakan analisis kapasitas atau usulan tahapan.",
        "score": 4,
        "explanation": "Menyusun daftar pekerjaan tertunda dan meminta penyesuaian target merupakan langkah awal yang konstruktif, tetapi belum didukung analisis kapasitas, prioritas, atau tahapan kerja yang realistis."
      },
      "3": {
        "expected": "Mengejar jumlah selesai dengan mengurangi pemeriksaan mutu.",
        "score": 1,
        "explanation": "Mengurangi pemeriksaan mutu demi mengejar jumlah selesai mempertaruhkan akurasi dan manfaat layanan. Kecepatan tidak dapat menggantikan hasil kerja yang dapat dipercaya."
      },
      "4": {
        "expected": "Menyusun pembagian tugas untuk mengejar target, tetapi belum memeriksa hambatan proses atau dampaknya pada mutu.",
        "score": 3,
        "explanation": "Membagi tugas dan meminta tim bekerja lebih cepat menunjukkan koordinasi awal, tetapi belum mengidentifikasi hambatan proses atau risiko bahwa mutu ikut turun."
      },
      "5": {
        "expected": "Memetakan prioritas dan hambatan, menyusun tahapan kerja terukur, serta memantau mutu agar kecepatan tidak mengorbankan hasil.",
        "score": 5,
        "explanation": "Memetakan prioritas dan hambatan, menyusun tahapan kerja terukur, serta memantau mutu menjaga target dan kualitas secara seimbang."
      }
    }
  },
  "TKP-007": {
    "topic": "Pengembangan diri",
    "optionsByOldScore": {
      "1": {
        "expected": "Menyalahkan beban kerja sebagai satu-satunya penyebab.",
        "score": 1,
        "explanation": "Menyalahkan beban kerja sebagai satu-satunya penyebab tanpa memeriksa keterampilan atau proses menghalangi perbaikan yang diperlukan."
      },
      "2": {
        "expected": "Menghindari tugas analisis agar kelemahan tidak terlihat.",
        "score": 2,
        "explanation": "Menghindari tugas analisis membuat kelemahan tidak terlihat sementara, tetapi membiarkan kesenjangan keterampilan dan memindahkan beban kepada rekan."
      },
      "3": {
        "expected": "Menunggu atasan mengirim pelatihan tanpa mengambil inisiatif.",
        "score": 3,
        "explanation": "Menunggu atasan mengirim pelatihan mengikuti jalur organisasi, tetapi belum mengambil inisiatif belajar ketika kesenjangan kompetensi sudah diketahui."
      },
      "4": {
        "expected": "Mengikuti pelatihan yang relevan dan memperoleh sertifikat, tetapi belum mempraktikkan kompetensi pada tugas nyata.",
        "score": 4,
        "explanation": "Mengikuti pelatihan yang relevan dan memperoleh sertifikat merupakan langkah pengembangan, tetapi belum mempraktikkan keterampilan pada pekerjaan nyata atau mengukur dampaknya terhadap ketepatan waktu."
      },
      "5": {
        "expected": "Menyusun rencana belajar spesifik, berlatih dengan tugas nyata, meminta umpan balik, dan mengevaluasi peningkatan secara berkala.",
        "score": 5,
        "explanation": "Menyusun rencana belajar, berlatih pada tugas nyata, meminta umpan balik, dan mengevaluasi peningkatan langsung menangani penyebab keterlambatan serta membangun kompetensi berkelanjutan."
      }
    }
  },
  "TKP-009": {
    "topic": "Manajemen konflik",
    "optionsByOldScore": {
      "1": {
        "expected": "Menyebarkan cerita konflik agar tim lain memberi tekanan.",
        "score": 1,
        "explanation": "Menyebarkan cerita konflik untuk menekan rekan memperluas masalah, merusak kepercayaan, dan tidak menyelesaikan gangguan pekerjaan."
      },
      "2": {
        "expected": "Membiarkan konflik karena dianggap urusan pribadi.",
        "score": 2,
        "explanation": "Membiarkan konflik karena dianggap urusan pribadi mengabaikan dampaknya terhadap pelayanan dan tidak membantu tim menyelesaikan hambatan."
      },
      "3": {
        "expected": "Mendukung rekan yang lebih senior agar konflik cepat selesai.",
        "score": 3,
        "explanation": "Mendukung rekan yang lebih senior tanpa memeriksa fakta menunjukkan loyalitas personal, tetapi berisiko memihak dan tidak menengahi penyebab konflik."
      },
      "4": {
        "expected": "Meminta kedua pihak menghentikan perdebatan sementara dan kembali bekerja, tetapi belum memfasilitasi pembahasan akar masalah atau pembagian tugas.",
        "score": 4,
        "explanation": "Menghentikan perdebatan sementara dapat meredakan situasi, tetapi tanpa dialog lanjutan akar konflik dan pembagian kerja yang terganggu tetap belum ditangani."
      },
      "5": {
        "expected": "Memfasilitasi pembicaraan berbasis fakta, mendengar kepentingan kedua pihak, dan menyepakati pembagian kerja serta tindak lanjut.",
        "score": 5,
        "explanation": "Memfasilitasi dialog berbasis fakta, mendengar kepentingan kedua pihak, dan menyepakati pembagian kerja serta tindak lanjut menyelesaikan akar masalah sambil menjaga pelayanan."
      }
    }
  },
  "TKP-011": {
    "topic": "Inisiatif",
    "optionsByOldScore": {
      "1": {
        "expected": "Membiarkan karena proses tersebut sudah lama digunakan.",
        "score": 1,
        "explanation": "Membiarkan proses berulang hanya karena sudah lama digunakan mempertahankan beban yang sebenarnya dapat dikurangi dan mengabaikan peluang perbaikan."
      },
      "2": {
        "expected": "Menghapus kolom yang dianggap tidak perlu tanpa memeriksa dasar hukum.",
        "score": 2,
        "explanation": "Menghapus kolom formulir tanpa memeriksa dasar hukum dapat menghilangkan informasi wajib dan mengganggu validitas layanan."
      },
      "3": {
        "expected": "Mengeluh kepada rekan tetapi tidak mengumpulkan bukti.",
        "score": 3,
        "explanation": "Mengeluh kepada rekan tanpa mengumpulkan bukti dapat menunjukkan adanya masalah, tetapi tidak memberi dasar yang cukup untuk menilai atau memperbaiki proses."
      },
      "4": {
        "expected": "Mendokumentasikan kendala dan mengusulkan perbaikan formulir kepada pemilik proses, tetapi belum menyiapkan uji dampak atau memeriksa seluruh persyaratan.",
        "score": 4,
        "explanation": "Mendokumentasikan kendala dan mengusulkan perbaikan kepada pemilik proses merupakan inisiatif konstruktif, tetapi belum menyiapkan uji dampak atau memeriksa seluruh persyaratan yang berlaku."
      },
      "5": {
        "expected": "Mendokumentasikan titik duplikasi, mengusulkan perbaikan berbasis kebutuhan dan aturan, lalu menguji solusi bersama pemilik proses.",
        "score": 5,
        "explanation": "Mendokumentasikan duplikasi, mengusulkan perbaikan berbasis kebutuhan dan aturan, lalu menguji solusi bersama pemilik proses merupakan tindakan yang terukur dan dapat dipertanggungjawabkan."
      }
    }
  },
  "TKP-012": {
    "topic": "Profesionalisme",
    "optionsByOldScore": {
      "1": {
        "expected": "Mengerjakan dengan cara sendiri tanpa memeriksa standar.",
        "score": 1,
        "explanation": "Mengerjakan dengan cara sendiri tanpa memeriksa standar berisiko menghasilkan pekerjaan yang tidak sesuai ketentuan dan sulit dipertanggungjawabkan."
      },
      "2": {
        "expected": "Menyerahkan seluruh tugas kepada rekan yang lebih berpengalaman.",
        "score": 2,
        "explanation": "Menyerahkan seluruh tugas kepada rekan berpengalaman dapat mengurangi risiko kesalahan sesaat, tetapi menghindari tanggung jawab dan tidak membangun kompetensi sendiri."
      },
      "3": {
        "expected": "Menolak tugas tanpa memeriksa apakah dukungan tersedia.",
        "score": 3,
        "explanation": "Menolak tugas sebelum memeriksa standar, dukungan, atau ruang konsultasi membuat pekerjaan terhenti dan belum menunjukkan upaya profesional untuk belajar."
      },
      "4": {
        "expected": "Mencoba menjalankan tugas mengikuti arahan awal, tetapi belum memeriksa pedoman atau meminta klarifikasi pada bagian yang berisiko.",
        "score": 4,
        "explanation": "Mengikuti arahan awal menunjukkan kemauan mencoba, tetapi tanpa memeriksa pedoman atau meminta klarifikasi pada bagian berisiko, hasil kerja masih dapat keliru."
      },
      "5": {
        "expected": "Memastikan tujuan dan standar, mempelajari pedoman, meminta arahan pada bagian kritis, dan menyampaikan progres serta risiko sejak awal.",
        "score": 5,
        "explanation": "Memastikan tujuan dan standar, mempelajari pedoman, meminta arahan pada bagian kritis, serta menyampaikan progres dan risiko sejak awal menunjukkan profesionalisme dan akuntabilitas."
      }
    }
  },
  "TKP-016": {
    "topic": "Berorientasi pelayanan",
    "optionsByOldScore": {
      "1": {
        "expected": "Menganggap keluhan berulang sebagai tanda pengguna kurang teliti.",
        "score": 1,
        "explanation": "Menganggap keluhan sebagai tanda pengguna kurang teliti menyalahkan pengguna dan mengabaikan tanggung jawab instansi untuk menyediakan informasi yang mudah dipahami."
      },
      "2": {
        "expected": "Menghapus kanal keluhan agar jumlah aduan turun.",
        "score": 2,
        "explanation": "Menghapus kanal keluhan menurunkan keterlihatan masalah, bukan memperbaiki pengalaman pengguna, dan menghilangkan masukan yang diperlukan untuk evaluasi layanan."
      },
      "3": {
        "expected": "Meminta pengguna membaca ulang panduan yang sama.",
        "score": 3,
        "explanation": "Meminta pengguna membaca panduan yang sama dapat memberi rujukan, tetapi belum memeriksa bagian yang membingungkan atau memperbaiki petunjuk yang tidak jelas."
      },
      "4": {
        "expected": "Menjawab setiap keluhan secara individual tanpa memperbaiki sumber masalah.",
        "score": 4,
        "explanation": "Menjawab setiap keluhan secara individual membantu kasus tertentu, tetapi belum mengurangi kebingungan yang berulang pada seluruh pengguna."
      },
      "5": {
        "expected": "Menelusuri titik kebingungan, memperbaiki petunjuk bersama pemilik proses, dan menguji apakah perubahan dipahami pengguna.",
        "score": 5,
        "explanation": "Menelusuri titik kebingungan, memperbaiki petunjuk bersama pemilik proses, dan menguji pemahaman pengguna menangani akar masalah sekaligus mengevaluasi hasilnya."
      }
    }
  },
  "TKP-017": {
    "topic": "Kerja lintas unit",
    "optionsByOldScore": {
      "1": {
        "expected": "Menunda seluruh permohonan sampai unit lain menghubungi.",
        "score": 1,
        "explanation": "Menunda seluruh permohonan sampai unit lain menghubungi membuat layanan mandek dan tidak melakukan upaya koordinasi yang diperlukan."
      },
      "2": {
        "expected": "Membuat data pengganti sendiri tanpa validasi.",
        "score": 2,
        "explanation": "Membuat data pengganti tanpa validasi berisiko memasukkan informasi yang salah ke proses layanan dan tidak dapat dipertanggungjawabkan."
      },
      "3": {
        "expected": "Menyalahkan unit lain ketika data belum diterima.",
        "score": 3,
        "explanation": "Menyalahkan unit lain tanpa klarifikasi belum menghasilkan data dan kesepakatan kerja, serta dapat memperburuk koordinasi antarunit."
      },
      "4": {
        "expected": "Mengirim permintaan data dengan format yang jelas, tetapi belum menyepakati tenggat, penanggung jawab, atau mekanisme eskalasi bersama.",
        "score": 4,
        "explanation": "Mengirim permintaan dengan format data yang jelas membantu mengurangi salah paham, tetapi belum menyepakati tenggat, penanggung jawab, atau jalur eskalasi."
      },
      "5": {
        "expected": "Menyepakati format data, penanggung jawab, tenggat, dan mekanisme eskalasi bersama kedua unit.",
        "score": 5,
        "explanation": "Menyepakati format, penanggung jawab, tenggat, serta mekanisme eskalasi bersama kedua unit menciptakan koordinasi yang jelas dan dapat dipantau."
      }
    }
  },
  "TKP-019": {
    "topic": "Ketahanan kerja",
    "optionsByOldScore": {
      "1": {
        "expected": "Mengambil seluruh pekerjaan sendiri tanpa koordinasi.",
        "score": 1,
        "explanation": "Mengambil seluruh pekerjaan sendiri tanpa koordinasi membuat beban tidak realistis, menghambat kolaborasi, dan meningkatkan risiko kesalahan."
      },
      "2": {
        "expected": "Menyembunyikan keterlambatan sampai tenggat lewat.",
        "score": 2,
        "explanation": "Menyembunyikan keterlambatan menghalangi tim mengambil tindakan korektif dan dapat membuat risiko tenggat semakin besar."
      },
      "3": {
        "expected": "Mengurangi pemeriksaan kualitas agar semua cepat selesai.",
        "score": 3,
        "explanation": "Mengurangi pemeriksaan kualitas demi kecepatan dapat menghasilkan pekerjaan yang salah dan menambah beban perbaikan di kemudian hari."
      },
      "4": {
        "expected": "Membuat daftar tugas dan mengumpulkan informasi tenggat, tetapi belum mengurutkannya berdasarkan urgensi dan dampak atau membagi pekerjaan.",
        "score": 4,
        "explanation": "Menyusun daftar tugas dan mengumpulkan informasi tenggat merupakan langkah awal yang berguna, tetapi belum mengurutkan pekerjaan menurut urgensi serta dampak atau membagi kapasitas secara realistis."
      },
      "5": {
        "expected": "Menyusun prioritas berdasarkan urgensi dan dampak, membagi pekerjaan secara realistis, serta mengomunikasikan risiko kapasitas.",
        "score": 5,
        "explanation": "Menyusun prioritas berdasarkan urgensi dan dampak, membagi pekerjaan secara realistis, serta mengomunikasikan risiko kapasitas membantu tim memenuhi tenggat dengan mutu terjaga."
      }
    }
  },
  "TKP-021": {
    "topic": "Orientasi mutu",
    "optionsByOldScore": {
      "1": {
        "expected": "Menghentikan seluruh layanan tanpa rencana pemulihan.",
        "score": 1,
        "explanation": "Menghentikan seluruh layanan tanpa rencana pemulihan membuat pengguna kehilangan akses dan tidak menangani sumber kesalahan secara terarah."
      },
      "2": {
        "expected": "Menambah pemeriksaan tanpa melihat penyebab dan kapasitas.",
        "score": 3,
        "explanation": "Menambah pemeriksaan dapat menjadi kontrol awal, tetapi tanpa analisis penyebab dan kapasitas, pemeriksaan tambahan mungkin tidak menyasar sumber kesalahan."
      },
      "3": {
        "expected": "Menyembunyikan kesalahan agar indikator mutu tidak turun.",
        "score": 2,
        "explanation": "Menyembunyikan kesalahan untuk menjaga indikator melanggar akuntabilitas dan menghilangkan kesempatan memperbaiki mutu layanan."
      },
      "4": {
        "expected": "Mencatat jenis kesalahan dan menyampaikan temuan sementara sambil menjaga proses tetap berjalan, tetapi belum memperbaiki kontrol mutu.",
        "score": 4,
        "explanation": "Mencatat jenis kesalahan dan menyampaikan temuan sementara membantu visibilitas masalah, tetapi belum mengubah kontrol mutu atau memantau efek perbaikan."
      },
      "5": {
        "expected": "Menganalisis sumber kesalahan, memperbaiki langkah kontrol, dan memantau mutu setelah perubahan diterapkan.",
        "score": 5,
        "explanation": "Menganalisis sumber kesalahan, memperbaiki kontrol, dan memantau mutu setelah perubahan diterapkan mengatasi akar masalah serta memastikan hasil perbaikan."
      }
    }
  },
  "TKP-023": {
    "topic": "Kepemimpinan",
    "optionsByOldScore": {
      "1": {
        "expected": "Mengambil semua keputusan tanpa mendengar informasi lapangan.",
        "score": 1,
        "explanation": "Mengambil semua keputusan tanpa mendengar informasi lapangan menghilangkan masukan penting dan berisiko membuat tim menjalankan prioritas yang tidak realistis."
      },
      "2": {
        "expected": "Menyalahkan tim karena target lama tidak tercapai.",
        "score": 2,
        "explanation": "Menyalahkan tim karena target lama tidak tercapai tidak membantu memahami perubahan kondisi atau menetapkan cara kerja baru."
      },
      "3": {
        "expected": "Membiarkan tiap anggota menentukan arah sendiri.",
        "score": 3,
        "explanation": "Membiarkan setiap anggota menentukan arah sendiri memberi ruang inisiatif, tetapi tanpa tujuan bersama dapat membuat pekerjaan saling bertentangan."
      },
      "4": {
        "expected": "Menyampaikan prioritas baru dan tugas awal secara jelas, tetapi belum menjelaskan alasan perubahan atau membuka ruang masukan tim.",
        "score": 4,
        "explanation": "Menyampaikan prioritas baru dan tugas awal dengan jelas membantu tim mulai bergerak, tetapi belum menjelaskan alasan perubahan atau membuka ruang masukan."
      },
      "5": {
        "expected": "Menjelaskan alasan perubahan, menyusun ulang tujuan dan peran bersama tim, lalu menetapkan pemantauan berkala.",
        "score": 5,
        "explanation": "Menjelaskan alasan perubahan, menyusun ulang tujuan dan peran bersama, lalu memantau pelaksanaan memberi arah, keterlibatan, dan akuntabilitas yang seimbang."
      }
    }
  },
  "TKP-026": {
    "topic": "Pengelolaan waktu",
    "optionsByOldScore": {
      "1": {
        "expected": "Membagi waktu sama rata tanpa melihat tenggat dan dampak.",
        "score": 1,
        "explanation": "Membagi waktu sama rata tanpa melihat tenggat dan dampak berisiko membuat tugas paling penting terlambat atau tidak selesai."
      },
      "2": {
        "expected": "Menunda semua tugas sampai pimpinan menentukan urutan.",
        "score": 2,
        "explanation": "Menunda semua tugas sampai pimpinan menentukan urutan dapat menghabiskan waktu dan belum menunjukkan analisis prioritas awal."
      },
      "3": {
        "expected": "Mengerjakan tugas yang paling disukai terlebih dahulu.",
        "score": 3,
        "explanation": "Mengerjakan tugas yang disukai lebih dahulu memakai preferensi pribadi, bukan urgensi, dampak, atau kebutuhan pengguna."
      },
      "4": {
        "expected": "Mengurutkan tugas berdasarkan tenggat terdekat, tetapi belum mempertimbangkan dampak atau ketergantungan antarpekerjaan.",
        "score": 4,
        "explanation": "Mengurutkan berdasarkan tenggat terdekat memberi struktur awal, tetapi belum mempertimbangkan dampak dan ketergantungan pekerjaan yang dapat mengubah urutan prioritas."
      },
      "5": {
        "expected": "Mengurutkan tugas berdasarkan urgensi, dampak, dan ketergantungan, lalu mengomunikasikan penyesuaian bila kapasitas tidak cukup.",
        "score": 5,
        "explanation": "Mengurutkan tugas berdasarkan urgensi, dampak, dan ketergantungan serta mengomunikasikan keterbatasan kapasitas menghasilkan rencana kerja yang realistis."
      }
    }
  },
  "TKP-027": {
    "topic": "Pembelajaran dari kesalahan",
    "optionsByOldScore": {
      "1": {
        "expected": "Memindahkan pegawai tanpa memperbaiki proses.",
        "score": 1,
        "explanation": "Memindahkan pegawai tanpa memperbaiki proses hanya memindahkan masalah dan tidak mengurangi kemungkinan kesalahan yang sama terulang."
      },
      "2": {
        "expected": "Menghapus catatan kesalahan agar reputasi unit terjaga.",
        "score": 2,
        "explanation": "Menghapus catatan kesalahan demi reputasi unit menghilangkan jejak pembelajaran dan menghambat akuntabilitas."
      },
      "3": {
        "expected": "Menganggap kesalahan sebagai kelalaian individu semata.",
        "score": 3,
        "explanation": "Menganggap kesalahan sebagai kelalaian individu semata mengabaikan kemungkinan kelemahan proses, alat, beban, atau kontrol kerja."
      },
      "4": {
        "expected": "Melakukan pembinaan kepada pelaksana dan mengingatkan SOP, tetapi belum menelaah faktor proses atau kontrol yang membuat kesalahan berulang.",
        "score": 4,
        "explanation": "Melakukan pembinaan dan mengingatkan SOP memberi tindak lanjut kepada pelaksana, tetapi belum menelaah faktor proses atau kontrol yang menyebabkan kesalahan berulang."
      },
      "5": {
        "expected": "Meninjau penyebab sistemik, melibatkan pelaksana, memperbarui kontrol kerja, dan memeriksa efektivitas perbaikan.",
        "score": 5,
        "explanation": "Meninjau penyebab sistemik, melibatkan pelaksana, memperbarui kontrol, dan memeriksa efektivitas perbaikan mencegah pengulangan melalui perubahan proses yang terukur."
      }
    }
  },
  "TKP-029": {
    "topic": "Pengelolaan perubahan",
    "optionsByOldScore": {
      "1": {
        "expected": "Mengganti seluruh anggota yang menyampaikan keberatan.",
        "score": 1,
        "explanation": "Mengganti pegawai yang menyampaikan keberatan menekan partisipasi, menghilangkan informasi lapangan, dan tidak menyelesaikan akar masalah."
      },
      "2": {
        "expected": "Menunda perubahan tanpa batas untuk menghindari penolakan.",
        "score": 2,
        "explanation": "Menunda perubahan tanpa batas untuk menghindari penolakan menghilangkan kepastian dan tidak menyiapkan solusi atas kekhawatiran pegawai."
      },
      "3": {
        "expected": "Mengabaikan kekhawatiran karena perubahan wajib dilakukan.",
        "score": 3,
        "explanation": "Mengabaikan kekhawatiran karena perubahan wajib dapat mendorong pelaksanaan, tetapi tidak memahami hambatan yang dapat menggagalkan transisi."
      },
      "4": {
        "expected": "Mengumumkan tujuan, jadwal, dan dampak perubahan secara jelas, tetapi belum membuka dialog atau menyediakan dukungan transisi.",
        "score": 4,
        "explanation": "Mengumumkan tujuan, jadwal, dan dampak perubahan secara jelas memberi kepastian, tetapi belum membuka dialog atau menyediakan dukungan bagi pegawai yang terdampak."
      },
      "5": {
        "expected": "Menjelaskan tujuan dan dampak, mendengar hambatan, melibatkan perwakilan dalam uji coba, dan memberi dukungan transisi.",
        "score": 5,
        "explanation": "Menjelaskan tujuan dan dampak, mendengar hambatan, melibatkan perwakilan dalam uji coba, serta memberi dukungan transisi meningkatkan penerimaan dan kesiapan."
      }
    }
  },
  "TKP-034": {
    "topic": "Pelayanan pada situasi darurat",
    "optionsByOldScore": {
      "1": {
        "expected": "Meminta petugas lain mengambil keputusan tanpa memberi informasi.",
        "score": 1,
        "explanation": "Mendelegasikan keputusan tanpa memberi informasi konteks dan kebutuhan membuat petugas lain tidak dapat menilai permohonan dengan benar."
      },
      "2": {
        "expected": "Meminta orang tersebut kembali setelah seluruh dokumen pulih.",
        "score": 2,
        "explanation": "Meminta pemohon kembali setelah dokumen pulih dapat menunda hak layanan ketika situasi bencana masih berlangsung dan belum memeriksa alternatif resmi."
      },
      "3": {
        "expected": "Meloloskan tanpa verifikasi atau pencatatan apa pun.",
        "score": 3,
        "explanation": "Meloloskan permohonan tanpa verifikasi atau pencatatan mengabaikan kontrol identitas dan meninggalkan risiko penyalahgunaan."
      },
      "4": {
        "expected": "Memeriksa persyaratan yang belum lengkap dan menjelaskan kekurangannya, tetapi belum memastikan apakah ada prosedur darurat yang sah.",
        "score": 4,
        "explanation": "Memeriksa dokumen yang belum lengkap dan menjelaskan kekurangannya membantu pemohon, tetapi belum menilai apakah aturan menyediakan prosedur darurat yang sah."
      },
      "5": {
        "expected": "Memeriksa ketentuan penanganan darurat, memastikan identitas melalui cara yang diperbolehkan, dan mendokumentasikan tindak lanjut.",
        "score": 5,
        "explanation": "Memeriksa ketentuan darurat, memastikan identitas melalui cara yang diperbolehkan, dan mendokumentasikan tindak lanjut menjaga akses layanan sekaligus kepatuhan."
      }
    }
  },
  "TKP-037": {
    "topic": "Pengelolaan pengetahuan",
    "optionsByOldScore": {
      "1": {
        "expected": "Meminta pegawai lama tetap dihubungi tanpa batas waktu.",
        "score": 1,
        "explanation": "Meminta pegawai lama selalu dihubungi tanpa batas waktu menciptakan ketergantungan dan tidak membangun pengetahuan organisasi."
      },
      "2": {
        "expected": "Menyimpan catatan hanya di perangkat pribadi pegawai lama.",
        "score": 2,
        "explanation": "Menyimpan catatan pada perangkat pribadi membuat pengetahuan tidak tersedia secara andal bagi organisasi dan dapat hilang saat pegawai pindah."
      },
      "3": {
        "expected": "Menunggu penerus belajar sendiri setelah pegawai pindah.",
        "score": 3,
        "explanation": "Menunggu penerus belajar sendiri memberi ruang belajar, tetapi tanpa pengenalan terstruktur proses kritis berisiko terlewat atau salah dilakukan."
      },
      "4": {
        "expected": "Menjadwalkan sesi tanya jawab dan pendampingan dengan pegawai lama, tetapi belum mengubah pengetahuan tersebut menjadi dokumentasi dan praktik serah terima.",
        "score": 4,
        "explanation": "Menjadwalkan tanya jawab dan pendampingan membantu memindahkan pengetahuan, tetapi belum menjadikannya dokumentasi dan praktik serah terima yang dapat digunakan kembali."
      },
      "5": {
        "expected": "Mengatur serah terima terstruktur, mendokumentasikan proses kritis, dan memastikan penerus dapat mempraktikkan tugas.",
        "score": 5,
        "explanation": "Serah terima terstruktur, dokumentasi proses kritis, dan praktik langsung memastikan penerus mampu menjalankan pekerjaan setelah pegawai berpengalaman pindah."
      }
    }
  }
};
  const questions = window.SKD_BATCH_02?.questions;
  if (!Array.isArray(questions)) throw new Error("Batch 02 must load before remaining TKP calibration.");
  const normalize = value => String(value ?? "").trim().replace(/\s+/g," ").toLocaleLowerCase("id-ID");
  let appliedQuestions=0;
  for (const [archetype,definition] of Object.entries(definitions)) {
    const matches=questions.filter(q=>q.id.endsWith("-"+archetype));
    if(matches.length!==10)throw new Error(archetype+" must have ten contextual variants; found "+matches.length);
    for(const q of matches){
      if(!Array.isArray(q.o)||q.o.length!==5||!Array.isArray(q.scores)||q.scores.length!==5) {
        throw new Error("Invalid options or scores: "+q.id);
      }
      if(q.score_rationales) {
        for(let index=0;index<5;index++) {
          const oldNote=q.score_rationales["ABCDE"[index]];
          if(typeof oldNote!=="string"||!oldNote.startsWith("Skor "+q.scores[index]+" —")) {
            throw new Error("Existing rationale does not match its original score: "+q.id+" / option "+"ABCDE"[index]);
          }
        }
      }
      const scores=[],notes={};
      q.o.forEach((option,index)=>{
        const oldScore=String(q.scores[index]);
        const rule=definition.optionsByOldScore[oldScore];
        if(!rule||normalize(option)!==normalize(rule.expected)) {
          throw new Error("Option-to-score mapping changed unexpectedly: "+q.id+" / score "+oldScore);
        }
        scores.push(rule.score);
        notes["ABCDE"[index]]="Skor "+rule.score+" — "+rule.explanation;
      });
      if(scores.slice().sort((a,b)=>a-b).join(",")!=="1,2,3,4,5") {
        throw new Error("Each calibrated TKP item must retain scores 1–5 exactly once: "+q.id);
      }
      q.scores=scores;
      q.score_rationales=notes;
      appliedQuestions++;
    }
  }
  window.SKD_BATCH_02_TKP_CALIBRATION_REST={
    patternCount:Object.keys(definitions).length,
    questionCount:appliedQuestions,
    rationaleCount:appliedQuestions*5
  };
})();

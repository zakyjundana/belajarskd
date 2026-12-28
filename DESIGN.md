# DESIGN.md — Belajar SKD CPNS 2026

Disusun mengikuti format semantic design system dari google-labs-code/stitch-skills (design-md),
dengan aturan dari impeccable (mode Operate), unslop (@heydamir, CC BY 4.0), emilkowalski/skill, dan taste-skill.

## Atmosphere
Lembar ujian CAT di atas kertas hangat. Tenang, lugas, padat secukupnya (density 5), simetris yang bisa
diprediksi (variance 3), motion fungsional saja (motion 3). Alat belajar yang dibuka berkali-kali sehari,
jadi kerapian dan keterbacaan menang atas ekspresi.

## Color
- Kertas Hangat (#faf9f7 / malam #161513): latar halaman
- Putih Lembar (#ffffff / #1c1a18): kartu soal dan panel
- Abu Pasir (#f2f0ec / #262421): permukaan naik, hover, baris aktif
- Tinta (#1c1917 / #efe9de), Tinta Sekunder (#57534e / #aaa398), Tinta Redup (#736c66 / #8f897f): tiga peran teks
- Merah Putih (#c8102e / #ff6b7a): satu-satunya aksen. Tombol utama, pilihan terpilih, timer < 5 menit, penanda ambang
- Hijau Kisi-kisi (#15803d / #4cc38a): hanya untuk penanda "baru 2026", mengikuti legenda kisi-kisi resmi (hijau = materi baru)
- Semantik: benar #15803d, salah #b91c1c, dengan latar tint lembut
- Garis rambut: tinta 10% (struktur) dan 18% (kontrol)

Dilarang: gradien antarwarna, teks gradien, glow, bayangan berwarna, ungu.

## Typography
Plus Jakarta Sans 400 / 500 / 600 (dinamai dari kota Jakarta) untuk isi dan kontrol, dipasangkan dengan serif editorial sistem (Iowan Old Style / Palatino / Georgia) untuk judul halaman dan blok rencana. Tanpa 700–900 pada sans.
- Judul editorial 32–56px, line-height 1.02–1.15; H2 24–34px, H3 18px, body 16–17px, meta 12–14px
- Angka selalu tabular-nums (timer, skor, nomor soal)
- Label kecil memakai sentence case atau uppercase ringkas dengan tracking sedang; tidak ada titik di akhir label/tombol. Kicker hanya pada pembuka blok rencana atau hasil, bukan di setiap kartu.

## Geometry & depth
Grid 4px. Radius: kontrol 8–10, opsi jawaban 12, kartu/panel 16, nomor soal 4–6.
Kedalaman dari langkah permukaan + garis rambut. Bayangan hanya 0 1px 2px pada segmen aktif.

## Components
- Tombol: tinggi min 44px, hover = langkah permukaan, active = scale(.97) 120ms
- Opsi jawaban: baris 52px, huruf pilihan dalam kotak 28px; benar/salah memakai warna + ikon centang/silang
- Penanda baru: titik hijau 6px + teks "baru 2026"
- Papan nomor soal (momen visual satu-satunya): 110 kotak; sebelum tryout diwarnai per subtes, sesudahnya per hasil (benar, salah, skor TKP, kosong)
- Dialog konfirmasi: <dialog> native, muncul scale .96 → 1 dalam 200ms

## Motion
Satu kurva: cubic-bezier(.23,1,.32,1). Hover 150ms, press 120ms, pergantian soal fade + naik 8px 220ms,
dialog 200ms. Tidak ada animasi berulang, tidak ada animasi saat navigasi keyboard. Mati total di prefers-reduced-motion.

## Layout
Konten maks 1280px. Desktop memakai rail vertikal berikon dan label (96px) dengan topbar tipis; beranda berisi blok rencana + agenda di tengah dan panel skor/streak 334px di kanan. Latihan: daftar topik 264px + kartu soal.
Tryout: kartu soal + panel nomor 320px, bar timer menempel di atas; saat mengerjakan, chrome dan promosi disembunyikan. Di bawah 960px tampilan menjadi satu kolom dengan bottom nav berlabel dan safe-area.

## Anti-patterns
Emoji, badge pill "Baru", header berwarna penuh, kartu sama besar berderet tanpa hierarki,
kicker berulang di setiap kartu, angka hero dalam kotak-kotak, transition: all, warna sebagai satu-satunya penanda benar/salah.

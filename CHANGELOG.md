# Changelog

## 1.7 — 16 Desember 2026
- Animasi cuaca diperhalus subtil gaya iPhone (seperti Bus Radar v3.22):
  di dalam kartu hero gradasi kini tembus pandang di atas kartu asli
  (tidak lagi menimpa desain), matahari/bulan kecil redup, awan tipis
  alpha 0,12–0,16, hujan 34 rintik kecil (garis 1px, alpha 0,38),
  salju/bintang lebih sedikit dan halus, lapisan peredup menjaga teks
  terbaca; cuaca latar juga diredupkan (orb 86→54px, partikel separuh)
- Padding atas kartu teratas ditambah (min 40px, mengikuti
  safe-area-inset-top) agar tidak kena punch hole kamera/status bar
- Wajah/desain/index asli tidak diganti: hanya blok animasi cuaca dan
  satu baris padding header yang berubah; cache service worker v7
- Ditandatangani kunci tetap yang sama dengan v1.5/v1.6, bisa ditimpa
  langsung tanpa uninstall

## 1.6 — 15 Desember 2026
- Diperkuat tanpa mengubah wajah/desain index backup pemilik: Tailwind
  Play CDN dan Lucide unpkg diganti aset lokal setara
  (tailwind.min.css + lucide.min.js 0.469.0), satu utility yang kurang
  (bg-slate-950/88) ditambahkan ke CSS lokal; markup lain tidak diubah
- Cache service worker naik ke v6, aset lokal ikut ter-cache (offline)
- WebView APK: hardware acceleration, mixed content dilarang, akses
  file/universal dari file URL dimatikan, safe browsing aktif,
  geolokasi hanya untuk origin file; widget darurat 2x3/2x2 dan
  targetSdk 35 tetap

## 1.5 — 15 Desember 2026
- Kembali ke index backup pemilik apa adanya (desain/markup tidak diubah);
  APK WebView membungkus index tersebut, widget darurat 2x3/2x2 tetap,
  targetSdk 35, cache service worker naik ke v5

## 1.4 — 15 Desember 2026
- Desain lama kembali ke layar native: latar gradasi langit biru dengan
  matahari kuning dan awan (digambar statis, tanpa animasi/blur berat),
  hero biru tua dengan badge kuning 고용·쉼터·모스크 dan judul besar,
  kartu kaca semi-transparan sudut besar, tombol darurat/filter/search
  bergaya lama, navigasi bawah kaca melayang
- Tetap native penuh tanpa WebView dan tetap kencang: tidak ada canvas
  60fps, tidak ada backdrop-blur; semua fitur v1.3 dipertahankan
  (5 tab, data online + cache offline, widget darurat 2x3/2x2)

## 1.3 — 15 Desember 2026
- SATU tampilan native: navigasi bawah Tempat, Gaji, Kamus, Zona,
  Dokumen. Tidak ada lagi dua tampilan / "Mode Web Lengkap"
- Fitur mode web dipindah native: status loket & libur terdekat,
  kalkulator pesangon, gaji/lembur, kurs KRW→IDR online, kamus frasa
  Korea dengan suara (TTS) dan salin, zonasi 5 wilayah, cek kuota
  pindah pabrik, checklist dokumen tersimpan, batas lapor pindah
  alamat 14 hari, nomor bantuan
- WebView pensiun dari aplikasi: WebActivity dihapus, APK hanya
  membawa data/places.json sebagai aset offline
- Situs GitHub Pages tetap ada untuk web (TypeScript/JavaScript modular)

## 1.2 — 15 Desember 2026
- Layar utama aplikasi kini NATIVE (Java): direktori 125 tempat,
  pencarian, filter nodongbu/shelter/masjid, detail, telepon, KakaoMap,
  tombol darurat — tanpa WebView
- Data full online: aplikasi menyinkronkan data/places.json dari
  GitHub Pages dan menyimpannya sebagai cache offline; salinan bawaan
  di assets untuk pemakaian pertama tanpa koneksi
- targetSdk 35 (peringatan "versi lama Android" hilang), edge-to-edge
  dengan insets, hardware acceleration
- JavaScript situs dipisah modular: js/data.js, js/util.js,
  js/filter.js, js/render.js, js/map.js, js/app.js, js/effects.js
- Tailwind kini CSS statis lokal (30 KB) dan Lucide lokal; tidak ada
  lagi CDN Tailwind Play yang mengompilasi di perangkat (penyebab lemot)
- Mode aplikasi: blur berat dimatikan, animasi canvas dibatasi ~15 fps
  dan berhenti saat layar tidak terlihat, geolokasi dilewati
- TypeScript jadi sumber logika web: src/ts/*.ts (types, data, util,
  filter, render, map, app, effects) dikompilasi ke js/*.js
  (npm run build:ts, tsconfig.json); situs GitHub Pages tetap statis
- Mode Web Lengkap tetap ada untuk kalkulator, kamus, zonasi, dll.

## 1.1 — 15 Desember 2026
- Widget layar utama baru: "Kawan E9 — Darurat 2×3" dan 2×2
  (112, 119, 1577-0071 konsultasi pekerja asing, 1345 imigrasi,
  1577-1366 Danuri; ketuk nomor untuk menelepon)
- Workflow GitHub Actions diperbarui di `docs/workflows/`
  (build APK menyalin file web ke assets dan memverifikasinya;
  pindahkan ke `.github/workflows/` untuk mengaktifkan)
- Sisa copy-paste japantravel dibersihkan (User-Agent, dialog berkas,
  nama ekspor, label clipboard, warna latar tema Kawan E9)
- Keamanan WebView diperketat: skema tautan eksternal dibatasi
  (https/http/tel/sms/mailto/geo/kakaomap/nmap), mime ekspor dibatasi
  (json/ics/txt/csv, maks 10 MB), akses konten/file-URL dimatikan

## 1.0 — 14 Desember 2026
- Struktur proyek Android lengkap di repo (Gradle, manifest, MainActivity)
- GitHub Actions build APK dan pemeriksa web (docs/workflows)
- README diperluas, lisensi, template issue

## Sebelumnya
- Perbaikan service worker network-first, filter masjid, pencarian,
  aksesibilitas, SEO/PWA
- Direktori Nodongbu, shelter, masjid, simulasi pesangon dan lembur,
  konverter kurs, kamus Korea praktis, mode PWA layar penuh

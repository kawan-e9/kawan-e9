# Changelog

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

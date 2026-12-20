# Keamanan Kawan E9 🔒

Kawan E9 dipakai teman-teman perantau untuk urusan penting:
alamat kantor, nomor darurat, dan panduan kerja. Keamanan dan
kebenaran data adalah amanah.

## Versi yang didukung

| Versi | Didukung |
|---|---|
| 1.7 (terbaru) | ✅ |
| < 1.7 | ❌ Perbarui ke versi terbaru |

Situs web di https://wonfarming.github.io/kawan-e9/ selalu versi
terbaru.

## Melaporkan celah keamanan

**Jangan membuka celah keamanan di issue publik.**

Gunakan fitur GitHub **Security → Report a vulnerability**
(Private vulnerability reporting) di repo ini, atau hubungi
pemilik lewat kanal yang tertera di profil
[@wonfarming](https://github.com/wonfarming).

Sertakan:

- Bagian yang terdampak (web, APK, widget, data)
- Langkah membuktikan masalahnya
- Dampak yang mungkin terjadi
- Saran perbaikan bila ada

Laporan yang masuk akan dibaca dan ditanggapi secepat yang
pemilik bisa — proyek ini dirawat satu orang di sela jam kerja
pabrik, terima kasih atas kesabarannya. 🙏

## Yang dijaga di repo ini

- **Secret scanning dan push protection** GitHub aktif di repo
  publik ini untuk mencegah kunci/password ter-commit.
- **Tidak ada keystore, token, atau password** di dalam repo.
  APK rilis ditandatangani di luar repo.
- **Data publik saja** — alamat dan nomor layanan publik.
  Data pribadi pengguna (checklist dokumen, dsb.) tersimpan di
  perangkat masing-masing, tidak dikirim ke server.
- Dependensi dipantau **Dependabot** (`.github/dependabot.yml`).

## Data yang salah juga masalah keamanan

Nomor darurat atau alamat yang keliru bisa membahayakan teman
yang sedang panik. Koreksi data sampaikan lewat template
[Koreksi Data](https://github.com/wonfarming/kawan-e9/issues/new?template=koreksi-data.yml)
— itu bukan celah keamanan, boleh publik, dan sangat dihargai.

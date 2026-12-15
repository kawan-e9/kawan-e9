# kawan-e9

**Kawan E9 : Solusi di Setiap Situasi** — Direktori mandiri dan panduan praktis untuk pekerja migran Indonesia (E-9) di Korea Selatan.

🌐 **Buka aplikasi:** https://kawan-e9.github.io/kawan-e9/

## Fitur Utama
- **62 Alamat Nodongbu (고용복지+센터)** lengkap dengan alamat jalan Korea, lokasi loket, nomor telepon, dan tautan KakaoMap / Naver Map.
- **18 Alamat Shelter & Pusat Bantuan Pekerja Asing** di seluruh Korea Selatan.
- **45 Alamat Masjid & Komunitas Muslim** lengkap dengan filter provinsi & kota.
- **Simulasi Pesangon (퇴직금), Lembur & Konverter Kurs KRW → IDR**.
- **Kamus Bahasa Korea Praktis** untuk keperluan Nodongbu, pabrik, rumah sakit/Sanjae, dan sehari-hari.
- **Mode Aplikasi Standalone (PWA)** dengan tombol khusus **Full Screen**.

## Struktur
| Bagian | Isi |
|---|---|
| `index.html` | Aplikasi web utama |
| `manifest.json`, `sw.js` | PWA dan cache offline |
| `app/` | Proyek Android (WebView), paket `id.kawane9.app` |
| `docs/workflows/` | GitHub Actions build APK dan pemeriksa web (pindahkan ke `.github/workflows/` untuk mengaktifkan) |

## Android
Salin file web ke `app/src/main/assets/`, lalu `gradle assembleDebug`
(JDK 17, Android SDK 34). Workflow di `docs/workflows/android.yml` membangun APK otomatis
tiap push ke main dan menyalin file web ke assets sebelum build,
setelah dipindahkan ke `.github/workflows/` lewat halaman GitHub
(izin aplikasi Muse tidak mencakup file workflow). Aplikasi punya widget layar utama
"Kawan E9 — Darurat 2×3" dan 2×2 (112, 119, 1577-0071, 1345,
1577-1366; ketuk nomor untuk menelepon).

*Catatan: Portal referensi mandiri non-resmi · 100% gratis & non-komersial.*
Lihat [LICENSE](LICENSE) dan [CHANGELOG.md](CHANGELOG.md).

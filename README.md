<div align="center">

<img src="logo-kawan-e9.png" alt="Logo Kawan E9" width="180">

# Kawan E9

### Solusi di Setiap Situasi

**Direktori dan panduan praktis untuk pekerja migran Indonesia (E-9)
di Korea Selatan — dibuat oleh perantau, untuk perantau.**

[![Buka Aplikasi](https://img.shields.io/badge/🌐_Buka_Aplikasi-wonfarming.github.io-2563eb?style=for-the-badge)](https://wonfarming.github.io/kawan-e9/)
[![Versi](https://img.shields.io/badge/Versi-1.7-f59e0b?style=for-the-badge)](CHANGELOG.md)
[![Platform](https://img.shields.io/badge/Platform-Web_PWA_%2B_Android-16a34a?style=for-the-badge)](#-cara-memakai)
[![Gratis](https://img.shields.io/badge/100%25-Gratis_%26_Non--Komersial-ec4899?style=for-the-badge)](#-tentang-proyek-ini)

</div>

---

> Merantau jauh dari rumah itu tidak selalu mudah. Kadang yang kita
> butuhkan bukan hal besar — cukup tahu harus pergi ke mana, menelepon
> siapa, dan bertanya dengan kalimat apa. Kawan E9 mengumpulkan semua
> itu di satu tempat, dalam Bahasa Indonesia, supaya teman-teman E-9
> tidak perlu bingung sendirian. 🤝

## 📱 Buka Sekarang

| Cara | Tautan | Keterangan |
|---|---|---|
| 🌐 **Web / PWA** | **https://wonfarming.github.io/kawan-e9/** | Langsung buka dari browser HP, tanpa instal. Bisa ditambahkan ke layar utama sebagai aplikasi (PWA) dan dipakai layar penuh. |
| 🤖 **Android** | Lihat [Releases](https://github.com/wonfarming/kawan-e9/releases) | APK `id.kawane9.app` (Android 8.0 ke atas) lengkap dengan widget darurat di layar utama. |
| 🐛 **Lapor masalah** | [Issues](https://github.com/wonfarming/kawan-e9/issues/new/choose) | Alamat berubah, nomor tidak aktif, atau tampilan error? Kabari kami di sini. |

## ✨ Fitur Utama

### 🗂️ Direktori Tempat (125 alamat)
- **62 Kantor Nodongbu (고용복지+센터 외국인력팀)** — alamat jalan
  Korea lengkap, lokasi loket, nomor telepon, dan tautan
  KakaoMap / Naver Map. Termasuk pengingat penting: pelaporan pindah
  tempat kerja dilakukan di Nodongbu sesuai **alamat tempat kerja
  terakhir**.
- **18 Shelter & Pusat Bantuan Pekerja Asing** di seluruh Korea Selatan.
- **45 Masjid & Komunitas Muslim** dengan filter provinsi dan kota.
- Pencarian, filter per kategori, dan pencocokan wilayah otomatis
  berdasarkan kota / kawasan pabrik.

### 🚨 Bantuan & Nomor Darurat
- **112** Polisi · **119** Pemadam & Ambulans · **1339** Bantuan Medis
- **1577-0071** Pusat Konsultasi Tenaga Kerja Asing (365 hari,
  09.00–18.00 KST, 17 bahasa — Bahasa Indonesia tekan **#7**)
- **1345** Pusat Informasi Terpadu Warga Asing / Imigrasi
  (hari kerja 09.00–22.00 KST, 20 bahasa)
- **1577-1366** Danuri Call Center (365 hari, 24 jam, 13 bahasa)
- **1588-5644** bbb Korea — interpretasi sukarelawan 24 jam,
  20 bahasa (Bahasa Indonesia tekan **#16**)
- Ketuk nomor untuk menelepon, atau salin untuk dibagikan ke teman.

### 🧮 Kalkulator & Panduan Kerja
- **Simulasi pesangon (퇴직금)** dan **perhitungan lembur**.
- **Konverter kurs KRW → IDR** untuk memperkirakan kiriman ke rumah.
- Panduan **zonasi 5 wilayah** dan **kuota pindah pabrik**.
- **Checklist dokumen** tersimpan di perangkat dan pengingat batas
  lapor pindah alamat **14 hari**.

### 🗣️ Kamus Bahasa Korea Praktis
- Frasa siap pakai untuk keperluan **Nodongbu, pabrik, rumah sakit /
  Sanjae (산재), dan sehari-hari**.
- Tombol **Salin** untuk mengirim lewat KakaoTalk dan tombol
  **Suara** untuk mendengarkan pelafalan.

### 📲 Aplikasi Android & Widget
- Membungkus tampilan web asli Kawan E9 apa adanya — wajah yang sama,
  diperkuat di balik layar (aset lokal, cache offline, WebView aman).
- **Widget darurat 2×3 dan 2×2** di layar utama: 112, 119,
  1577-0071, 1345, 1577-1366 — ketuk nomor untuk langsung menelepon,
  tanpa membuka aplikasi. Berguna di saat panik.
- Animasi cuaca halus gaya iPhone di kartu hero dan padding aman dari
  punch hole kamera (sejak v1.7).

## 🚀 Cara Memakai

1. Buka **https://wonfarming.github.io/kawan-e9/** dari HP.
2. Untuk rasa aplikasi: menu browser → **“Tambahkan ke Layar Utama”**
   (PWA), lalu buka dari ikon Kawan E9 dan pakai tombol **Full Screen**.
3. Pengguna Android bisa memasang APK dari halaman
   [Releases](https://github.com/wonfarming/kawan-e9/releases) dan
   menambahkan **widget darurat** ke layar utama.
4. Simpan tautannya dan bagikan ke teman satu pabrik atau satu
   asrama — siapa tahu suatu hari ia yang membutuhkannya.

## 🛠️ Untuk yang Ingin Melihat Dapur-nya

| Bagian | Isi |
|---|---|
| `index.html` | Aplikasi web utama — wajah asli Kawan E9 |
| `manifest.json`, `sw.js` | PWA dan cache offline (service worker) |
| `data/places.json` | Data 125 tempat (nodongbu, shelter, masjid) |
| `src/ts/*.ts` → `js/*.js` | Logika web TypeScript modular, dikompilasi dengan `npm run build:ts` |
| `app/` | Proyek Android (Java), paket `id.kawane9.app`, minSdk 26, targetSdk 35 |
| `docs/workflows/` | GitHub Actions: build APK dan pemeriksa web |
| `.github/ISSUE_TEMPLATE/` | Template laporan bug, usulan fitur, koreksi data |

Build Android lokal (JDK 17, Android SDK 35):

```bash
cp data/places.json app/src/main/assets/places.json
gradle assembleDebug
```

Riwayat perubahan lengkap ada di [CHANGELOG.md](CHANGELOG.md).
Catatan rilis tiap versi ada di [`docs/releases/`](docs/releases/).

## 🤲 Ikut Membantu

Kawan E9 hidup dari kabar teman-teman di lapangan. Bantuan paling
berharga bukan kode, melainkan **data yang benar**:

- 📍 Alamat atau nomor telepon berubah → [Koreksi data](https://github.com/wonfarming/kawan-e9/issues/new?template=koreksi-data.yml)
- 🐛 Tampilan error atau tombol tidak jalan → [Laporan bug](https://github.com/wonfarming/kawan-e9/issues/new?template=bug.yml)
- 💡 Usulan fitur → [Usulan fitur](https://github.com/wonfarming/kawan-e9/issues/new?template=usulan-fitur.yml)
- ❓ Pertanyaan pemakaian → [Pertanyaan](https://github.com/wonfarming/kawan-e9/issues/new?template=pertanyaan.yml)

Panduan lengkapnya di [CONTRIBUTING.md](CONTRIBUTING.md).
Menemukan celah keamanan? Baca [SECURITY.md](SECURITY.md) —
jangan dibuka di issue publik.

## ⚠️ Catatan Penting

- Kawan E9 adalah **portal referensi mandiri non-resmi**, 100% gratis
  dan non-komersial. Bukan situs pemerintah Korea maupun Indonesia.
- Alamat, jam layanan, dan nomor telepon dapat berubah. Untuk urusan
  resmi dan mendesak, selalu konfirmasi ke kantor atau call center
  terkait.
- Data checklist dokumen tersimpan **di perangkatmu sendiri**, tidak
  dikirim ke server kami.

## 🌱 Tentang Proyek Ini

Dibangun dan dirawat oleh **Wahyu Rizki**, pekerja migran Indonesia di
Korea Selatan, dari pengalaman sendiri mengurus administrasi,
mencari masjid, dan membantu teman-teman seperantauan. Kalau aplikasi
ini membantumu, cara berterima kasih yang paling berarti sederhana:
**bagikan ke satu teman yang mungkin membutuhkannya.** 🇮🇩🇰🇷

Seluruh hak dilindungi — lihat [LICENSE](LICENSE). Kode dan data
tidak dilisensikan untuk dipakai ulang tanpa izin tertulis pemilik.

---

<div align="center">

**Kawan E9 — Solusi di Setiap Situasi**
<br>
Semoga sehat selalu, lancar kerjanya, dan selamat sampai pulang. 🙏

</div>

# Etalase GitHub Kawan E9 — Panduan Pemilik 🏪

Dokumen ini daftar periksa memaksimalkan fungsi GitHub repo
**wonfarming/kawan-e9**. Bagian yang bisa dikerjakan lewat file sudah
dikerjakan di repo; bagian yang hanya bisa diklik pemilik di
halaman GitHub ditulis persis nilai isinya, tinggal salin-tempel.

## ✅ Sudah aktif / sudah di repo

| Fungsi | Keadaan |
|---|---|
| GitHub Pages | Hidup di https://wonfarming.github.io/kawan-e9/ |
| Homepage repo | Sudah mengarah ke Pages |
| Issues | Aktif, template bug / koreksi data / usulan / pertanyaan (`.github/ISSUE_TEMPLATE/`) |
| Label bawaan | bug, enhancement, documentation, question, dll. |
| README etalase | Detail, hangat, badge, tabel fitur (`README.md`) — juga tampil di profil karena nama repo = nama pengguna |
| CONTRIBUTING / SECURITY | Ada, aturan wajah asli + laporan celah privat |
| Template Pull Request | `.github/PULL_REQUEST_TEMPLATE.md` |
| Dependabot | `.github/dependabot.yml` (Actions, npm, Gradle — Senin 09.00 KST) |
| Catatan rilis otomatis | `.github/release.yml` + draf `docs/releases/v1.7.md` |
| Secret scanning + push protection | Aktif (repo publik) |
| Projects | Fitur menyala di repo, papan belum dibuat (lihat manual) |
| Wiki | Menyala (opsional, boleh dimatikan agar fokus) |

## 👆 Perlu diklik pemilik sekali (tidak bisa lewat API Muse)

### 1. Deskripsi repo (sekarang kosong)
Repo → ikon ⚙️ di kanan "About" → **Description**, tempel:

```text
Kawan E9 — Solusi di Setiap Situasi. Direktori nodongbu, shelter, masjid, kalkulator pesangon, dan kamus Korea untuk pekerja migran Indonesia (E-9) di Korea Selatan. Gratis, oleh perantau untuk perantau.
```

**Website:** `https://wonfarming.github.io/kawan-e9/` (sudah terpasang)

### 2. Topics (sekarang kosong)
Masih di ⚙️ About → **Topics**, tambahkan satu-satu:

```text
eps-topik, e-9, pekerja-migran, indonesia, korea-selatan, nodongbu,
pwa, android, direktori, masjid, shelter, kamus-korea, perantau
```

### 3. Discussions (sekarang mati)
Repo → **Settings → General → Features** → centang **Discussions**.
Sesudah menyala, buat kategori sambutan:

- 📣 Pengumuman · 🙋 Tanya Jawab · 📍 Kabar Data Lapangan ·
  💡 Ide Fitur · 🤝 Perkenalan Perantau

Tulisan pembuka yang disarankan:

```text
Selamat datang di ruang ngobrol Kawan E9 🤝
Di sini kita saling bantu sesama perantau Indonesia di Korea:
tanya alamat nodongbu, shelter, masjid, urusan pindah pabrik,
sampai sekadar perkenalan kota. Untuk urusan mendesak telepon
1577-0071 (Indonesia #7) atau 1345 — jangan menunggu balasan di sini.
Salam sehat, lancar kerjanya, selamat sampai pulang. 🙏
```

### 4. Release pertama v1.7 (sekarang belum ada Release/tag)
Repo → **Releases → Draft a new release**:

- **Tag:** `v1.7` (buat baru dari `main`)
- **Title:** `Kawan E9 v1.7 — Cuaca Halus, Tampilan Aman dari Punch Hole 🌤️`
- **Isi:** salin seluruh `docs/releases/v1.7.md`
- **Lampiran:** unggah APK rilis resmi v1.7 yang ditandatangani
  kunci tetap pemilik (yang bisa menimpa v1.5/v1.6).
  Jangan unggah keystore/password.
- Centang **Set as the latest release**, lalu **Publish release**.

Sesudah workflow Actions aktif, tag `v*` berikutnya otomatis
membangun APK dan melampirkannya — tapi APK Actions bertanda
tangan debug, jadi rilis resmi tetap unggah APK bertanda tangan
pemilik agar bisa menimpa instalasi lama.

### 5. Actions workflow (bila belum aktif)
Workflow siap di `.github/workflows/android.yml` dan
`.github/workflows/check.yml`, salinannya di `docs/workflows/`.
Bila tab **Actions** belum menunjukkan workflow berjalan, pindahkan
kedua file itu ke `.github/workflows/` lewat halaman GitHub
(**Add file → Create new file**, nama persis
`.github/workflows/android.yml`), lalu tab Actions →
**Run workflow** untuk uji pertama.

### 6. Projects (papan tugas)
Repo → **Projects → New project → Board**, nama:
`Peta Jalan Kawan E9`. Kolom: `💡 Ide` · `📍 Data Lapangan` ·
`🛠️ Sedang Dikerjakan` · `✅ Selesai`. Kartu awal yang disarankan:

- Verifikasi berkala 62 alamat nodongbu
- Tambah shelter/masjid dari kabar lapangan
- Release v1.8 + catatan rilis
- Aktifkan Discussions dan sambut anggota pertama

### 7. Profil GitHub @wonfarming
Profil → **Edit profile**:

- **Name:** `Wahyu Rizki · Kawan E9`
- **Bio:**

```text
Perantau Indonesia di Korea Selatan 🇮🇩🇰🇷 Membangun aplikasi untuk sesama perantau: Kawan E9, Teman Saenghwal, Sailfish Live Wallpaper. Kerja keras itu penting, tapi kerja yang dimanusiakan itu lebih penting.
```

- **URL:** `https://wonfarming.github.io/kawan-e9/`
- **Pin repo:** kawan-e9, teman-saenghwal, sailfishlivewallpaper
  (Customize your pins di profil).
- Catatan: repo profil khusus `wonfarming/kawan-e9` adalah repo ini
  sendiri, jadi README etalase di sini otomatis jadi etalase profil.

### 8. Label tambahan (opsional)
Issues → **Labels → New label**, yang berguna untuk Kawan E9:

| Label | Warna | Keterangan |
|---|---|---|
| `data-lapangan` | `0e8a16` | Koreksi alamat/nomor dari lapangan |
| `nodongbu` | `1d76db` | Kantor 고용복지+센터 |
| `shelter` | `5319e7` | Shelter & pusat bantuan |
| `masjid` | `006b75` | Masjid & komunitas Muslim |
| `android` | `3ddc84` | Aplikasi & widget Android |
| `web-pwa` | `f59e0b` | Situs & PWA |

### 9. Keamanan akun (prioritas pemilik)
- **2FA GitHub** wajib aktif paling lambat **31 Januari 2027
  09.00 KST** atau akses GitHub.com dibatasi.
- Ganti email commit ke email **noreply** GitHub
  (Settings → Emails) agar email pribadi tidak tampil di commit publik.
- Settings → **Code security**: pastikan *Secret scanning*,
  *Push protection*, dan *Dependabot alerts* menyala;
  aktifkan *Private vulnerability reporting* agar SECURITY.md bekerja.

### 10. Gist & Stars (opsional, secukupnya)
- **Gist** ringkasan yang pantas: satu gist publik
  `kawan-e9-nomor-darurat.md` berisi nomor 112, 119, 1577-0071,
  1345, 1577-1366, 1588-5644 + tautan aplikasi — mudah dibagikan
  ke grup perantau.
- **Stars/Following:** beri star hanya ke repo yang benar-benar
  dipakai/dipelajari (mis. dokumentasi EPS, PWA, Android), dan
  ikuti pembuatnya secukupnya. Etalase yang jujur lebih dipercaya
  daripada angka besar.

### 11. Codespaces
Tidak perlu dinyalakan khusus: tombol **Code → Codespaces →
Create codespace** sudah tersedia untuk edit source dari browser/HP
bila suatu saat dibutuhkan.

---

*Dokumen ini bagian dari repo agar pemilik tidak perlu mengingat
semuanya. Perbarui centangnya tiap satu langkah manual selesai.*

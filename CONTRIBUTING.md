# Ikut Membantu Kawan E9 🤝

Terima kasih sudah mampir. Kawan E9 adalah direktori dan panduan
praktis untuk pekerja migran Indonesia (E-9) di Korea Selatan,
dibuat oleh perantau untuk perantau. Bantuanmu — sekecil apa pun —
bisa meringankan hari teman yang sedang bingung jauh dari rumah.

## Cara paling berharga: data yang benar 📍

Kamu tidak perlu bisa ngoding. Bantuan terpenting adalah kabar dari
lapangan:

- Alamat nodongbu / shelter / masjid berubah
- Nomor telepon tidak aktif atau berganti
- Jam layanan berbeda dari yang tampil
- Ada masjid atau pusat bantuan baru di kotamu

Sampaikan lewat template
[**Koreksi Data**](https://github.com/wonfarming/kawan-e9/issues/new?template=koreksi-data.yml)
dengan data lama, data baru, dan sumbernya (baru berkunjung, papan
pengumuman, situs resmi, tautan KakaoMap/Naver Map).

## Melaporkan bug 🐛

Pakai template
[**Laporan Bug**](https://github.com/wonfarming/kawan-e9/issues/new?template=bug.yml).
Sertakan perangkat, browser, versi, langkah sampai masalah muncul,
dan screenshot bila bisa. **Jangan** sertakan data pribadi: nomor
ARC, alamat asrama, nomor telepon pribadi, atau foto dokumen.

## Mengusulkan fitur 💡

Pakai template
[**Usulan Fitur**](https://github.com/wonfarming/kawan-e9/issues/new?template=usulan-fitur.yml).
Ceritakan dulu kesulitan nyatanya, baru idenya. Fitur yang lahir dari
masalah lapangan selalu didahulukan.

## Aturan main yang dijaga bersama

1. **Wajah asli Kawan E9 tidak diganti.** Desain `index.html` adalah
   identitas aplikasi ini. Perbaikan dilakukan di balik layar
   (kecepatan, cache, keamanan, data) tanpa mengubah tampilan,
   kecuali pemilik menyetujui secara eksplisit.
2. **Bahasa Indonesia yang hangat dan sederhana.** Pengguna kita
   pekerja pabrik, bukan programmer. Istilah Korea ditulis apa adanya
   (고용복지+센터) disertai penjelasan Indonesianya.
3. **Data publik saja.** Hanya alamat dan nomor layanan publik.
   Alamat rumah, asrama, atau nomor pribadi seseorang tidak boleh
   masuk repo maupun issue.
4. **Jujur soal batas.** Kawan E9 portal non-resmi. Jangan menulis
   klaim yang belum terverifikasi; tandai yang belum pasti.
5. **Tidak ada kunci dan password di repo.** Keystore, token, dan
   kredensial tidak pernah di-commit. Menemukan celah keamanan?
   Ikuti [SECURITY.md](SECURITY.md), jangan buka di issue publik.

## Untuk yang ingin menyentuh kode 🛠️

| Bagian | Isi |
|---|---|
| `index.html` | Aplikasi web utama |
| `data/places.json` | Data 125 tempat |
| `src/ts/*.ts` | Logika web TypeScript (`npm run build:ts` → `js/*.js`) |
| `app/` | Android Java, paket `id.kawane9.app` |
| `manifest.json`, `sw.js` | PWA + cache offline |

- Web: ubah `src/ts/*.ts`, jalankan `npm run build:ts`, dan naikkan
  versi cache di `sw.js` bila aset berubah.
- Android: JDK 17 + Android SDK 35, salin `data/places.json` ke
  `app/src/main/assets/places.json`, lalu `gradle assembleDebug`.
- Widget hanya boleh memakai view yang didukung RemoteViews.
- Setiap perubahan versi dicatat di [CHANGELOG.md](CHANGELOG.md).

Pull request diterima untuk koreksi data dan perbaikan kecil.
Untuk perubahan besar atau yang menyentuh tampilan, buka issue
dulu supaya arahnya disepakati sebelum jauh melangkah.

## Lisensi

Seluruh hak dilindungi pemilik — lihat [LICENSE](LICENSE).
Kontribusi data koreksi yang kamu kirim akan dipakai untuk
memperbarui direktori Kawan E9 demi kepentingan perantau.

---

Semoga sehat selalu, lancar kerjanya, dan selamat sampai pulang. 🙏

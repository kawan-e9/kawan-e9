# GitHub Actions Kawan E9 🤖

Dua workflow siap pakai, salinan persis dari `.github/workflows/`:

| Workflow | Guna | Pemicu |
|---|---|---|
| `android.yml` | Build APK Android, unggah artifact, lampirkan ke Release saat tag `v*` | Push `main`, PR, manual, tag versi |
| `check.yml` | Periksa file inti, manifest PWA, data tempat, sisa copy-paste, layout widget RemoteViews, simulasi lebar teks widget | Push `main`, PR, manual |

## Mengaktifkan

Workflow hanya berjalan dari folder `.github/workflows/`.
Bila tab **Actions** repo belum menunjukkannya, buat kedua file itu
di `.github/workflows/` lewat halaman GitHub
(**Add file → Create new file**), salin isi dari folder ini, lalu
tab **Actions → Run workflow** untuk uji pertama.

## Catatan tanda tangan APK

APK hasil Actions ditandatangani kunci **debug** bawaan Android,
bukan kunci rilis pemilik. APK itu cocok untuk uji coba. Rilis
resmi yang bisa menimpa instalasi lama tetap ditandatangani pemilik
di luar repo — keystore dan password tidak pernah masuk repo.

Panduan etalase GitHub selengkapnya: [`../GITHUB-ETALASE.md`](../GITHUB-ETALASE.md).

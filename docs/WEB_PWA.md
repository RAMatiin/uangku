# Uangku di iPhone (Web / PWA)

Tidak semua orang punya Android. Uangku juga bisa dijalankan sebagai **PWA** (Progressive Web
App): satu basis kode yang sama dibuka lewat browser, lalu dipasang ke layar utama iPhone atau
Android seperti aplikasi biasa. Tidak perlu akun Apple Developer dan tidak perlu build IPA.

- **iOS**: buka di **Safari** → **Bagikan** → **Tambah ke Layar Utama**.
- **Android**: buka di **Chrome** → menu **⋮** → **Instal aplikasi** (atau **Tambahkan ke layar
  utama**).

Setelah dipasang, Uangku terbuka layar penuh tanpa address bar, punya ikon sendiri, dan tetap
tersimpan di layar utama. Data tetap memakai project Supabase yang sama dengan APK, jadi akun dan
dompet yang sudah ada langsung terpakai.

## Alamat aplikasi

Build web di-deploy otomatis oleh workflow
[`.github/workflows/deploy-web.yml`](../.github/workflows/deploy-web.yml) ke GitHub Pages:

```
https://ramatiin.github.io/uangku/
```

Alamat ini ditentukan oleh:

- nama repository (`uangku`), dan
- `experiments.baseUrl` di [`app.json`](../app.json), yang saat ini bernilai `"/uangku"`.

Jika repository diganti nama, ubah juga `experiments.baseUrl` agar cocok. Kalau tidak, aset
(aplikasi) akan gagal dimuat.

## Aktifkan GitHub Pages (sekali saja)

1. Buka **Settings → Pages** pada repository.
2. Di **Build and deployment → Source**, pilih **GitHub Actions**.
3. Simpan.

Workflow `Deploy Web PWA` berjalan otomatis setiap push ke `main`, dan juga bisa dijalankan manual
dari tab **Actions → Deploy Web PWA → Run workflow**.

Workflow memakai environment `env` (sama seperti build APK), jadi secret berikut harus sudah ada:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (atau `EXPO_PUBLIC_SUPABASE_ANON_KEY`)

## Pengaturan Supabase untuk web

Buka **Authentication → URL Configuration** di dashboard Supabase:

- **Site URL**: `https://ramatiin.github.io/uangku/`
- **Redirect URLs**: tambahkan `https://ramatiin.github.io/uangku/**`

Ini dibutuhkan agar tautan konfirmasi email kembali ke aplikasi web, bukan ke `localhost`.
Aplikasi sudah mengirim `emailRedirectTo` saat pendaftaran di web.

Jika **Confirm email** dimatikan (disarankan untuk uji coba), pengguna langsung masuk setelah
mendaftar dan pengaturan di atas tidak terlalu penting.

## Build dan cek lokal

```bash
npm run web:export        # npx expo export --platform web
npx expo serve            # pratinjau hasil build di http://localhost:8081
```

Saat `npx expo start --web` (mode development), aplikasi berjalan di root (`/`), bukan di
`/uangku`. Perbedaan ini normal: `baseUrl` hanya dipakai untuk build produksi.

Untuk menguji build produksi persis seperti GitHub Pages, sajikan folder `dist/` pada sub-path
`/uangku/` (misalnya lewat server statis sederhana), lalu buka `http://localhost:8081/uangku/`.

## Ikon dan manifest

- `public/manifest.json` — nama, warna, ikon, dan mode tampilan PWA.
- `public/index.html` — template HTML: meta iOS, manifest, dan registrasi service worker.
- `public/sw.js` — service worker untuk membuka kerangka aplikasi saat offline.
- `public/icons/` — ikon 192/512, maskable, dan apple-touch-icon.

Ikon dibuat dari `assets/images/icon.png`:

```bash
npm run assets:pwa
```

## Cara memperbarui aplikasi

Push perubahan ke `main`. Workflow akan membangun ulang dan men-deploy. Pengguna yang sudah
memasang PWA akan mendapat versi baru saat membuka aplikasi dengan koneksi internet.

Jika tampilan terasa “nyangkut” di versi lama:

1. Tutup PWA, buka lagi lewat Safari/Chrome.
2. Atau hapus data situs: **Safari → Pengaturan → Safari → Lanjutan → Data Situs Web**, cari
   `ramatiin.github.io`, lalu hapus. Di Chrome: **Setelan → Privasi → Hapus data penjelajahan**.

Service worker sengaja memakai strategi network-first untuk halaman, sehingga pembaruan tetap
masuk selama perangkat online.

## Batasan PWA dibanding APK

- **Butuh internet** untuk membaca/menulis data Supabase (offline hanya membuka kerangka
  aplikasi).
- **Tanpa notifikasi push** — belum diimplementasikan.
- **Tanpa haptics** dan sebagian gestur native terasa berbeda.
- **Penyimpanan sesi** memakai `localStorage` browser. Menghapus data situs berarti harus login
  ulang.
- Di iOS, PWA harus dibuka lewat **Safari** untuk bisa dipasang; tombol “Add to Home Screen” di
  browser lain belum didukung.

## Troubleshooting

| Gejala | Penyebab | Solusi |
| --- | --- | --- |
| Halaman kosong / aset 404 | `experiments.baseUrl` tidak sama dengan nama repo | Samakan dengan nama repository, lalu deploy ulang |
| Layar “Siapkan backend dulu” | Secret Supabase kosong saat build | Isi secret di environment `env`, jalankan ulang workflow |
| Deep link 404 saat refresh | `404.html` tidak ikut ter-upload | Pastikan langkah **Prepare static site** di workflow berhasil |
| Tidak muncul tombol Instal | Belum ada service worker / dibuka lewat HTTP | Pastikan situs diakses lewat HTTPS (GitHub Pages sudah HTTPS) |
| Konfirmasi email membuka `localhost` | Site URL Supabase masih default | Set Site URL dan Redirect URLs ke alamat GitHub Pages |

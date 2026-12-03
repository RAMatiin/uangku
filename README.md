# Uangku

Aplikasi pencatatan keuangan bersama berbahasa Indonesia. Satu dompet bisa dipakai berdua
(pasangan), keluarga, atau tim kecil dengan kode undangan 6 karakter.

Dibuat dengan **Expo SDK 58**, **React Native**, **TypeScript**, **Supabase**, dan
**TanStack Query**.

## Fitur

- **Dompet bersama** — buat dompet, bagikan kode undangan, kelola anggota.
- **Transaksi** — pemasukan/pengeluaran, kategori, catatan, tanggal, pencarian, filter bulan.
- **Anggaran bulanan** — batas pengeluaran per kategori dengan progres dan peringatan.
- **Target tabungan** — target, tenggat, tambah/tarik dana, progres.
- **Utang & piutang** — catat lawan transaksi, jatuh tempo, dan pembayaran bertahap.
- **Laporan** — ringkasan bulanan, tren 6/12 bulan, komposisi pengeluaran per kategori.
- **Multi dompet** — ganti dompet aktif dari beranda, transaksi, atau profil.
- **Realtime** — perubahan dari anggota lain langsung menyegarkan data.
- **UI Indonesia** — format Rupiah, tema hijau gelap dengan aksen lime.

## Struktur

```text
src/
  app/                 # Expo Router (auth + (app)/(tabs) + layar modal)
  components/          # komponen UI reusable
  hooks/               # query & mutation Supabase
  lib/                 # Supabase client, format, tanggal, storage
  providers/           # AuthProvider, WalletProvider
  theme/               # warna, font, spacing
supabase/migrations/   # skema + RLS + RPC
plugins/               # config plugin signing Android
.github/workflows/     # build APK di GitHub Actions
```

## Setup lokal

### 1. Prasyarat

- Node.js 20+ dan npm
- Akun [Supabase](https://supabase.com)
- Untuk build native: Android Studio / Android SDK (opsional; APK bisa dibangun di GitHub)

### 2. Buat project Supabase

1. Buat project baru di Supabase.
2. Buka **SQL Editor**, tempel seluruh isi
   [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql), lalu **Run**.
   File ini membuat tabel, RLS, trigger, fungsi RPC, dan mengaktifkan realtime.
3. Buka **Authentication → Providers → Email**. Aktifkan Email.
   - Untuk uji cepat, matikan **Confirm email** supaya bisa langsung masuk setelah daftar.
   - Untuk produksi, biarkan aktif dan atur template email.
4. Buka **Project Settings → API**, salin **Project URL** dan **publishable key**
   (`sb_publishable_...`). Project lama mungkin masih memakai **anon key**; aplikasi mendukung
   keduanya.

### 3. Isi environment

```bash
cp .env.example .env
```

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxxxxxxxxxxxxxx
```

Jika memakai anon key lama, isi `EXPO_PUBLIC_SUPABASE_ANON_KEY` sebagai gantinya.

### 4. Jalankan aplikasi

```bash
npm install
npx expo start
```

Scan QR dengan **Expo Go** (semua dependensi yang dipakai tersedia di Expo Go), atau tekan
`a` untuk Android emulator.

Perintah lain:

```bash
npx tsc --noEmit     # typecheck
npx expo lint        # lint
npx expo export --platform android   # cek bundling JS
```

## Build APK lewat GitHub Actions

Workflow ada di [`.github/workflows/build-apk.yml`](.github/workflows/build-apk.yml).

1. Push project ini ke repository GitHub.
2. Buka **Settings → Secrets and variables → Actions**, tambahkan:
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (atau `EXPO_PUBLIC_SUPABASE_ANON_KEY`)
   - Opsional untuk signing release: `ANDROID_KEYSTORE_BASE64`,
     `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`
3. Buka tab **Actions → Build Android APK → Run workflow**.
4. Setelah selesai, unduh artifact **uangku-apk** dan pasang `uangku.apk` di Android.

Tanpa keystore, APK tetap dibuat memakai debug signing supaya bisa langsung diuji. Untuk
distribusi serius atau Play Store, siapkan keystore release — langkah lengkapnya ada di
[`docs/BUILD_APK.md`](docs/BUILD_APK.md).

## Catatan keamanan

- RLS aktif di semua tabel. Anggota hanya bisa membaca data dompet tempat ia bergabung.
- Kode undangan hanya ditampilkan ke pemilik dompet (fungsi `list_wallets` menyembunyikannya
  untuk anggota biasa).
- Operasi sensitif memakai fungsi `SECURITY DEFINER` yang tetap memeriksa keanggotaan/ownership:
  `create_wallet`, `join_wallet`, `regenerate_invite_code`, `remove_wallet_member`,
  `leave_wallet`, `delete_wallet`, `contribute_to_goal`, `withdraw_from_goal`, `pay_debt`.
- Jangan pernah memakai service-role key di aplikasi mobile. Cukup publishable/anon key.

## Lisensi

Lihat [LICENSE](LICENSE).

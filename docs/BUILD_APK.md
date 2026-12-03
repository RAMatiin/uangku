# Build APK di GitHub Actions

Workflow: [`.github/workflows/build-apk.yml`](../.github/workflows/build-apk.yml)

Workflow ini menjalankan:

1. `npm ci`
2. `npx tsc --noEmit` dan `npx expo lint`
3. `npx expo prebuild --platform android --no-install`
4. `./gradlew assembleRelease`
5. Upload `uangku.apk` sebagai artifact

Tidak perlu Android Studio atau Java di komputer lokal.

## 1. Siapkan repository

```bash
git init
git add .
git commit -m "Initial Uangku app"
git branch -M main
git remote add origin https://github.com/USERNAME/uangku.git
git push -u origin main
```

Ganti `USERNAME` dengan akun GitHub kamu.

## 2. Isi secrets

Buka **Settings → Secrets and variables → Actions → New repository secret**.

Wajib:

| Secret | Nilai |
| --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | `https://xxxx.supabase.co` |
| `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...` (atau anon key) |

Jika memakai anon key lama, nama secret tetap bisa
`EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; aplikasi juga membaca
`EXPO_PUBLIC_SUPABASE_ANON_KEY` bila diisi.

Opsional untuk signing release:

| Secret | Nilai |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | isi file keystore yang di-encode base64 |
| `ANDROID_KEYSTORE_PASSWORD` | password keystore |
| `ANDROID_KEY_ALIAS` | alias key, misalnya `uangku` |
| `ANDROID_KEY_PASSWORD` | password key (sering sama dengan keystore) |

Tanpa empat secret keystore, APK tetap dibangun dengan **debug signing**. APK bisa dipasang
untuk pengujian, tetapi jangan dipakai untuk Play Store.

## 3. Jalankan build

1. Buka tab **Actions**.
2. Pilih **Build Android APK**.
3. Klik **Run workflow** → **Run workflow**.
4. Tunggu sampai job hijau (biasanya 10–20 menit pada build pertama).
5. Buka hasil run, unduh artifact **uangku-apk**.
6. Ekstrak `uangku.apk`, pindahkan ke Android, lalu pasang (izinkan "Install unknown apps"
   untuk file manager/browser yang dipakai).

## 4. Membuat keystore release

Lakukan sekali, simpan file dan password di tempat aman. Keystore yang hilang tidak bisa
digunakan untuk memperbarui aplikasi yang sudah terpasang di Play Store.

### Windows (PowerShell)

```powershell
keytool -genkeypair -v -storetype PKCS12 -keystore uangku-release.keystore -alias uangku -keyalg RSA -keysize 2048 -validity 10000
[Convert]::ToBase64String([IO.File]::ReadAllBytes("uangku-release.keystore")) | Set-Clipboard
```

Tempel isi clipboard ke secret `ANDROID_KEYSTORE_BASE64`.

### macOS / Linux

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore uangku-release.keystore -alias uangku -keyalg RSA -keysize 2048 -validity 10000
base64 -i uangku-release.keystore | tr -d '\n'
```

`keytool` tersedia bersama JDK. Jika belum ada, install JDK 17+.

Jangan commit file `.keystore` — sudah masuk `.gitignore`.

## 5. Naikkan versi

Sebelum build rilis baru, ubah di `app.json`:

```json
{
  "expo": {
    "version": "1.1.0",
    "android": {
      "versionCode": 2
    }
  }
}
```

`versionCode` harus selalu naik untuk update di Play Store. Untuk build APK manual, cukup
pastikan berbeda agar tidak bentrok saat instalasi.

## 6. Build lokal (opsional)

Jika punya Android SDK dan JDK 17+:

```bash
npm ci
npx expo prebuild --platform android --no-install
cd android
./gradlew assembleRelease
```

APK ada di `android/app/build/outputs/apk/release/app-release.apk`.

Pada Windows PowerShell, gunakan `.\gradlew.bat assembleRelease`.

## Troubleshooting

**`SDK location not found`**
Di CI, `android-actions/setup-android` mengatur SDK. Di lokal, buat `android/local.properties`
berisi `sdk.dir=...` atau set `ANDROID_HOME`.

**`Execution failed for task ':app:createBundleReleaseJsAndAssets'`**
Biasanya environment Supabase belum masuk. Pastikan kedua secret wajib sudah diisi dan
workflow dijalankan ulang. Cek juga log task untuk pesan Metro.

**`Keystore was tampered with, or password was incorrect`**
Password/alias salah, atau file keystore rusak. Pastikan base64 di-decode tanpa karakter
baris tambahan dan keempat secret keystore cocok.

**`INSTALL_FAILED_UPDATE_INCOMPATIBLE`**
APK baru ditandatangani dengan kunci berbeda dari yang terpasang. Uninstall aplikasi lama
terlebih dahulu (data lokal akan hilang), atau gunakan keystore yang sama.

**Build lambat / Gradle download ulang**
Workflow memakai cache Gradle. Build pertama memang lebih lama. Jangan hapus cache kecuali
sedang mendiagnosis masalah.

**APK terpasang tapi hanya menampilkan layar "Siapkan backend dulu"**
Environment Supabase tidak ter-inline saat build. Periksa secrets dan jalankan ulang workflow
dari commit terbaru.

## Checklist rilis

- [ ] Migrasi SQL sudah dijalankan di project Supabase produksi.
- [ ] Email confirmation dan template email sudah diatur.
- [ ] Secrets Supabase dan keystore sudah diisi.
- [ ] `version` dan `android.versionCode` sudah dinaikkan.
- [ ] `npx tsc --noEmit`, `npx expo lint`, dan `npx expo export --platform android` lulus.
- [ ] APK diuji di perangkat: daftar, masuk, buat dompet, transaksi, anggaran, target, utang.
- [ ] Uji undang anggota dengan kode dari akun kedua.

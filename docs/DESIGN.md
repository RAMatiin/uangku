# Desain Uangku

## Prinsip

- **Tenang, bukan ramai.** Banyak ruang kosong, satu aksen kuat per layar.
- **Mobile-first.** Semua aksi utama bisa dijangkau satu tangan; FAB transaksi di tengah.
- **Bahasa manusia.** Label Indonesia, nominal Rupiah, pesan error yang menjelaskan langkah
  berikutnya.
- **Data bersama terasa aman.** Kode undangan jelas, status pemilik/anggota terlihat, aksi
  destruktif selalu dikonfirmasi.

## Palet

| Token | Hex | Pemakaian |
| --- | --- | --- |
| `hero1` | `#0B3D2E` | kartu saldo, tombol utama, teks di atas lime |
| `hero2` | `#05251B` | gradien hero |
| `primary` | `#0E9F6E` | progres, tautan, aksen |
| `primaryDark` | `#067A53` | tombol primer, ikon aktif |
| `primarySoft` | `#E2F7ED` | latar ikon/aksi sekunder |
| `lime` | `#C8F169` | aksen utama, FAB, badge |
| `bg` | `#F4F7F3` | latar layar |
| `surface` | `#FFFFFF` | kartu, input, sheet |
| `ink` | `#0B1F17` | teks utama |
| `inkSoft` | `#3E5448` | teks sekunder |
| `muted` | `#73857A` | caption, placeholder |
| `line` | `#E3EBE5` | border halus |
| `income` | `#0E9F6E` | pemasukan |
| `expense` | `#E5484D` | pengeluaran |
| `warning` | `#F5A524` | anggaran mendekati batas |
| `danger` | `#D92D20` | aksi hapus |

## Tipografi

Plus Jakarta Sans, dimuat lewat `@expo-google-fonts/plus-jakarta-sans`.

| Varian | Ukuran | Bobot | Pemakaian |
| --- | --- | --- | --- |
| `display` | 32 | ExtraBold | headline welcome |
| `h1` | 26 | ExtraBold | judul layar |
| `h2` | 21 | Bold | judul kartu besar |
| `h3` | 17 | Bold | judul section |
| `body` | 14 | Regular | isi |
| `bodySemibold` | 14 | SemiBold | nilai penting |
| `caption` | 12 | Regular | keterangan |
| `label` | 13 | SemiBold | label input/tab |
| `hero` | 34 | ExtraBold | saldo utama |
| `heroSmall` | 28 | ExtraBold | nominal hero detail |

## Bentuk & jarak

- Radius: `12` (sm), `16` (md), `20` (lg), `24` (xl), `28` (xxl), pill `999`.
- Padding layar: `20` horizontal.
- Jarak antar section: `24–26`.
- Kartu memakai border `1px` warna `line` + shadow lembut.
- Hero card selalu gradien hijau gelap dengan glow lime transparan.

## Navigasi

```text
welcome → login / register
(app)
  (tabs)
    Beranda
    Transaksi
    Rencana (Anggaran / Target / Utang)
    Profil
  transaction/new        (modal)
  transaction/[id]       (modal)
  budget-form            (modal)
  goal-form              (modal)
  debt-form              (modal)
  category-form          (modal)
  profile-edit           (modal)
  reports
  wallets
  wallets/create
  wallets/join
  wallets/[id]
  categories
  goal/[id]
  debt/[id]
```

Tab bar kustom: dua tab kiri, FAB lime di tengah, dua tab kanan. Konten tab memberi ruang
bawah `TAB_BAR_SPACE` agar tidak tertutup.

## Pola layar

- **Beranda**: sapaan + avatar, hero saldo dengan toggle sembunyikan, ringkasan masuk/keluar,
  4 aksi cepat, anggaran, target horizontal, transaksi terbaru.
- **Transaksi**: ringkasan bulan, pencarian, pemilih bulan, filter tipe, daftar per tanggal
  dengan subtotal harian.
- **Rencana**: segmented control; kartu ringkasan di atas daftar; FAB transaksi tetap terlihat.
- **Form**: header modal dengan tombol tutup, field vertikal, tombol simpan penuh, aksi hapus
  berwarna merah di bawah.
- **Detail**: hero gradien, aksi utama, kartu ringkasan, catatan, zona hapus.

## Aksesibilitas

- Semua elemen tekan punya `accessibilityRole`, label, dan state (`selected`, `disabled`).
- Kontras teks utama di atas `surface`/`bg` memenuhi WCAG AA.
- Target sentuh minimal 40–44 px; ikon kecil diberi `hitSlop`.
- Angka penting tidak hanya dibedakan lewat warna: ada tanda `+`/`−` dan label.

# Generator Logo Bergaya Blue Archive

[English](../README.md) | [简体中文](README_ZH_HANS.md) | [梗体中文](README_ZH_MEME.md) | [繁體中文](README_ZH_HANT.md) | [粵語](README_YUE.md) | [日本語](README_JA.md) | [한국어](README_KO.md) | [Русский](README_RU.md) | **Bahasa Indonesia** | [Deutsch](README_DE.md)

**Demo online**: <https://www.mcneko.com/tools/balogo/>

Generator logo judul bergaya Blue Archive yang dibuat dengan Canvas dan JavaScript murni. Masukkan teks kiri dan kanan untuk membuat gambar logo, dengan dukungan latar transparan, penyesuaian posisi halo, simpan/salin PNG, dan 12 bahasa antarmuka.

## Fitur

- **Teks kiri dan kanan** — Sesuaikan kedua bagian judul; lebar kanvas otomatis bertambah saat teks makin panjang.
- **Komposisi bergaya Blue Archive** — Menggambar teks kiri biru, halo, teks kanan gelap dengan garis tepi putih, dan lambang salib dalam satu kanvas; mode transparan juga membuat efek rongga.
- **Latar transparan** — Aktifkan tombol untuk mengekspor PNG berlatar transparan.
- **Offset halo dan salib** — Atur posisi horizontal dan vertikal secara halus di Pengaturan lanjutan.
- **Simpan dan salin** — Unduh hasil sebagai PNG atau salin gambar langsung ke papan klip.
- **12 bahasa antarmuka** — Mandarin Sederhana, Mandarin Meme, Mandarin Tradisional, Kanton, Tionghoa Klasik, Tionghoa Klasik Sederhana, Jepang, Korea, Inggris, Rusia, Indonesia, dan Jerman; mendukung parameter `?lang=` dan berbagi preferensi bahasa dengan alat mcneko lainnya.
- **Tanpa build** — Root repositori sudah berupa halaman statis lengkap tanpa dependensi npm lokal.

## Cara Penggunaan

1. Buka <https://www.mcneko.com/tools/balogo/> di peramban.
2. Masukkan teks kiri dan kanan; pratinjau akan diperbarui otomatis.
3. Jika perlu, aktifkan "Latar transparan" atau buka "Pengaturan lanjutan" untuk mengatur posisi halo.
4. Klik "Simpan" untuk mengunduh PNG, atau "Salin" untuk menyalin gambar ke papan klip.

## Pengembangan Lokal

```powershell
node server.js   # Menjalankan https://localhost:9611 (HTTP http://localhost:9612 mengalihkan berdasarkan nama host; perlu sertifikat SSL lokal)
```

Pengujian lokal memerlukan sertifikat `D:\mkcert\localhost.pem` dan `D:\mkcert\localhost-key.pem`. Root repositori disajikan langsung sebagai situs statis dan tidak memerlukan build; `npm run dev` menjalankan server yang sama.

## Teknologi

- HTML5 Canvas 2D + JavaScript ES Module murni, tanpa alat build
- [MDUI 2](https://www.mdui.org/) (via CDN) — pustaka komponen Material Design 3
- Aset PNG halo dan salib di `static/js/assets/image/`
- Kamus antarmuka di `static/js/i18n/`

## Font yang Digunakan

- Font utama: [RoG2サンセリフStd B](https://www.morisawa.co.jp/fonts/specimen/1646) (versi irisan yang dimodifikasi, disajikan via CDN)
- Font cadangan: [Wêlai Glow Sans Heavy](https://github.com/welai/glow-sans) (Wêlai Glow Sans, via CDN)
- Cadangan Hangul: [Source Han Sans K Bold](https://github.com/adobe-fonts/source-han-sans) (dimuat sesuai kebutuhan lewat `unicode-range`)
- Font antarmuka: Fusion Pixel (via CDN)

## Tautan Terkait

- Repositori asli: Bluearchive-logo (oleh nulla) <https://github.com/nulla2011/Bluearchive-logo>

## Lisensi

Proyek ini dilisensikan di bawah [MIT License](../LICENSE). Berawal dari [nulla2011/Bluearchive-logo](https://github.com/nulla2011/Bluearchive-logo) oleh nulla, proyek ini dirombak menjadi frontend statis tanpa build, antarmuka MDUI 2, dan dukungan multibahasa.

# viry.coaching

Website personal brand & coaching **VIRY.COACHING** — Batam Personal Trainer (APKI Certified), kolaborasi **ATLAS PRO**.

- **Repo:** https://github.com/jhontitor123/viry.coaching
- **Hosting utama:** Firebase Hosting — https://virycoaching.web.app (site `virycoaching` di project `core-keeper-save`, target `viry`, terpisah dari site corekeeper)
- **Mirror:** GitHub Pages — https://jhontitor123.github.io/viry.coaching/
- **Instagram:** https://www.instagram.com/viry.coaching/

## Teknologi

React + Vite + TypeScript + Tailwind CSS (build statis ke `dist/`).

```powershell
npm.cmd install
npm.cmd run dev        # pengembangan lokal
npm.cmd run build      # build GitHub Pages (base /viry.coaching/)
npm.cmd run preview    # pratinjau hasil build
```

> Di Windows, bila `npm` diblokir execution policy PowerShell, gunakan `npm.cmd`.

## Deploy

GitHub Pages: otomatis lewat `.github/workflows/deploy.yml` setiap push ke `main`
(build lalu deploy artifact `dist`). Pastikan Settings → Pages → Source = **GitHub Actions**.

Firebase Hosting (manual, dari root repo). Firebase disajikan dari root domain,
jadi build khusus Firebase memakai base `/`:

```powershell
npm.cmd run build:firebase
firebase deploy --only hosting:viry --project core-keeper-save
```

Jangan pernah deploy ke site default `core-keeper-save`.

## Data (single source of truth)

- `src/data/profile.json` — brand, kolaborasi, role, Instagram, paket & harga,
  benefit, tujuan program, serta placeholder terpusat.
- `src/data/reels.json` — 11 reel asli @viry.coaching; video & poster lokal
  di `public/reels/` (total ±19,6 MB, H.264 540px), diunduh sekali dari reel
  publik tanpa login atas permintaan owner (2026-12-31). Runtime tidak scrape.

### Sudah terisi owner

- **WhatsApp:** `whatsappNumber` + `whatsappConfigured: true` di
  `src/data/profile.json` sudah terisi nomor owner (format internasional
  `628...`, tanpa `+`/spasi). Semua CTA (`Book via WhatsApp` di pricing,
  `Kirim via WhatsApp` di booking drawer, dan kontak) membaca nomor dari
  data ini dan membuka `https://wa.me/<nomor>?text=...` dengan pesan
  dinamis (paket, estimasi durasi, tujuan, level/frekuensi). Untuk
  mengganti nomor, cukup ubah `whatsappNumber` di `profile.json` — jangan
  hardcode nomor di komponen.
- **Poster hero:** sudah memakai poster dari owner di
  `public/images/hero-poster.webp` (653×881), dirujuk lewat
  `assets.heroPoster` di `profile.json` dan ditampilkan utuh
  (`object-contain`, rasio 653/881, caption di bawah poster). Untuk
  mengganti, timpa file tersebut atau letakkan file baru di
  `public/images/` lalu ubah `assets.heroPoster` ke path barunya.
- **Lokasi gym:** `gymLocation` + `gymLocationConfigured: true` di
  `src/data/profile.json` sudah terisi dari owner: **Mega Gym in
  Batam — HU Foodcourt, Batam Centre**. Lokasi tampil dari data di
  caption hero dan bagian Kontak; jangan hardcode alamat di komponen.
  Untuk mengganti, cukup ubah `gymLocation` di `profile.json`.
  Tautan/koordinat Google Maps tidak ditambahkan karena belum
  diverifikasi owner.

### Placeholder yang masih perlu diisi owner

1. Foto asli menggantikan `public/images/coach-placeholder.svg` dan
   `public/images/reel-placeholder.svg` (atau ubah path di data).

## Struktur

```
index.html                  Entry Vite
src/App.tsx                 UI & fitur interaktif
src/data/profile.json       Data profil/paket/tujuan
src/data/reels.json         Data konten hub
public/images/              Poster/placeholder lokal
public/reels/               Video & poster reel asli (lokal)
.github/workflows/deploy.yml  Auto-deploy GitHub Pages
firebase.json               Firebase Hosting target viry, public dist
.nojekyll                   Mencegah pemrosesan Jekyll di GitHub Pages
```

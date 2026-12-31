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

### Placeholder yang perlu diisi owner

1. `whatsappNumber` di `profile.json` (format `628...`), lalu set
   `whatsappConfigured: true`. Selama belum, CTA WhatsApp menyalin template
   pesan dan tidak membuka tautan wa.me.
2. `gymLocation` di `profile.json`, lalu set `gymLocationConfigured: true`.
3. Foto/poster asli menggantikan `public/images/hero-poster.svg`,
   `public/images/coach-placeholder.svg`, `public/images/reel-placeholder.svg`
   (atau ubah path di data).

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
